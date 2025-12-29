const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    enum: ['blog', 'social', 'email', 'landing-page', 'ad-copy'],
    required: true
  },
  subcategory: {
    type: String,
    trim: true
  },
  structure: {
    type: String,
    required: true
  },
  variables: [{
    name: { type: String, required: true },
    type: { type: String, enum: ['text', 'textarea', 'select', 'number'], default: 'text' },
    required: { type: Boolean, default: true },
    placeholder: String,
    options: [String], // for select type
    validation: {
      minLength: Number,
      maxLength: Number,
      pattern: String
    }
  }],
  tags: [{
    type: String,
    trim: true
  }],
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  estimatedTime: {
    type: Number, // in minutes
    default: 5
  },
  usage: {
    count: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    reviews: [{
      rating: { type: Number, min: 1, max: 5 },
      comment: String,
      userId: String,
      createdAt: { type: Date, default: Date.now }
    }]
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: String,
    default: 'system'
  },
  version: {
    type: String,
    default: '1.0.0'
  }
}, {
  timestamps: true
});

// Indexes
templateSchema.index({ category: 1, subcategory: 1 });
templateSchema.index({ tags: 1 });
templateSchema.index({ 'usage.rating': -1, 'usage.count': -1 });

// Static methods
templateSchema.statics.getPopularTemplates = function(category, limit = 10) {
  const query = category ? { category, isPublic: true } : { isPublic: true };
  return this.find(query)
    .sort({ 'usage.count': -1, 'usage.rating': -1 })
    .limit(limit);
};

templateSchema.statics.searchTemplates = function(searchTerm) {
  return this.find({
    $and: [
      { isPublic: true },
      {
        $or: [
          { name: { $regex: searchTerm, $options: 'i' } },
          { description: { $regex: searchTerm, $options: 'i' } },
          { tags: { $in: [new RegExp(searchTerm, 'i')] } }
        ]
      }
    ]
  });
};

// Instance methods
templateSchema.methods.incrementUsage = function() {
  this.usage.count += 1;
  return this.save();
};

templateSchema.methods.addReview = function(rating, comment, userId) {
  this.usage.reviews.push({ rating, comment, userId });
  
  // Recalculate average rating
  const totalRating = this.usage.reviews.reduce((sum, review) => sum + review.rating, 0);
  this.usage.rating = totalRating / this.usage.reviews.length;
  
  return this.save();
};

module.exports = mongoose.model('Template', templateSchema);
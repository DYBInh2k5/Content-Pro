const mongoose = require('mongoose');

const ideaSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  topic: {
    type: String,
    required: true,
    trim: true
  },
  contentType: {
    type: String,
    enum: ['blog', 'social', 'email'],
    required: true
  },
  keywords: [{
    type: String,
    trim: true
  }],
  seoScore: {
    type: Number,
    min: 0,
    max: 100
  },
  expandedContent: {
    type: String
  },
  wordCount: {
    type: Number,
    default: 0
  },
  templateUsed: {
    type: String
  },
  tags: [{
    type: String,
    trim: true
  }],
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  userId: {
    type: String, // For future user management
    default: 'anonymous'
  },
  analytics: {
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    shares: { type: Number, default: 0 }
  },
  metadata: {
    language: { type: String, default: 'vi' },
    readingTime: { type: Number }, // in minutes
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'] }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
ideaSchema.index({ topic: 'text', title: 'text', content: 'text' });
ideaSchema.index({ contentType: 1, createdAt: -1 });
ideaSchema.index({ userId: 1, status: 1 });
ideaSchema.index({ keywords: 1 });

// Virtual for reading time calculation
ideaSchema.virtual('estimatedReadingTime').get(function() {
  if (this.wordCount) {
    return Math.ceil(this.wordCount / 200); // 200 words per minute
  }
  return 0;
});

// Pre-save middleware to calculate word count
ideaSchema.pre('save', function(next) {
  if (this.content) {
    this.wordCount = this.content.split(/\s+/).length;
  }
  next();
});

// Static methods
ideaSchema.statics.findByTopic = function(topic) {
  return this.find({ 
    $text: { $search: topic },
    status: { $ne: 'archived' }
  }).sort({ score: { $meta: 'textScore' } });
};

ideaSchema.statics.getPopularIdeas = function(limit = 10) {
  return this.find({ status: 'published' })
    .sort({ 'analytics.views': -1, 'analytics.likes': -1 })
    .limit(limit);
};

ideaSchema.statics.getAnalytics = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: '$contentType',
        count: { $sum: 1 },
        avgSeoScore: { $avg: '$seoScore' },
        totalViews: { $sum: '$analytics.views' }
      }
    }
  ]);
  return stats;
};

module.exports = mongoose.model('Idea', ideaSchema);
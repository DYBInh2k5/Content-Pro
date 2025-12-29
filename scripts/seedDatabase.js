const mongoose = require('mongoose');
const Template = require('../src/models/Template');
const Idea = require('../src/models/Idea');
require('dotenv').config();

const templates = [
  {
    name: "Blog Post How-to",
    description: "Template cho bài viết hướng dẫn chi tiết",
    category: "blog",
    subcategory: "how-to",
    structure: `# {title}

## Giới thiệu
{introduction}

## Tại sao {topic} quan trọng?
{importance}

## Các bước thực hiện {topic}

### Bước 1: {step1_title}
{step1_content}

### Bước 2: {step2_title}
{step2_content}

### Bước 3: {step3_title}
{step3_content}

## Tips và lưu ý quan trọng
{tips}

## Kết luận
{conclusion}

## Call-to-Action
{cta}`,
    variables: [
      { name: "title", type: "text", required: true, placeholder: "Tiêu đề bài viết" },
      { name: "topic", type: "text", required: true, placeholder: "Chủ đề chính" },
      { name: "introduction", type: "textarea", required: true, placeholder: "Mở bài giới thiệu" },
      { name: "importance", type: "textarea", required: true, placeholder: "Tại sao quan trọng" },
      { name: "step1_title", type: "text", required: true, placeholder: "Tiêu đề bước 1" },
      { name: "step1_content", type: "textarea", required: true, placeholder: "Nội dung bước 1" },
      { name: "step2_title", type: "text", required: true, placeholder: "Tiêu đề bước 2" },
      { name: "step2_content", type: "textarea", required: true, placeholder: "Nội dung bước 2" },
      { name: "step3_title", type: "text", required: true, placeholder: "Tiêu đề bước 3" },
      { name: "step3_content", type: "textarea", required: true, placeholder: "Nội dung bước 3" },
      { name: "tips", type: "textarea", required: true, placeholder: "Tips và lưu ý" },
      { name: "conclusion", type: "textarea", required: true, placeholder: "Kết luận" },
      { name: "cta", type: "textarea", required: true, placeholder: "Call-to-action" }
    ],
    tags: ["blog", "how-to", "tutorial", "guide"],
    difficulty: "beginner",
    estimatedTime: 15
  },
  {
    name: "Social Media Engagement Post",
    description: "Template cho post mạng xã hội tăng tương tác",
    category: "social",
    subcategory: "engagement",
    structure: `{hook}

{main_content}

{question}

{hashtags}

{cta}`,
    variables: [
      { name: "hook", type: "text", required: true, placeholder: "Câu mở đầu hấp dẫn" },
      { name: "main_content", type: "textarea", required: true, placeholder: "Nội dung chính" },
      { name: "question", type: "text", required: true, placeholder: "Câu hỏi tương tác" },
      { name: "hashtags", type: "text", required: true, placeholder: "Hashtags" },
      { name: "cta", type: "text", required: true, placeholder: "Call-to-action" }
    ],
    tags: ["social", "engagement", "facebook", "instagram"],
    difficulty: "beginner",
    estimatedTime: 5
  },
  {
    name: "Email Newsletter",
    description: "Template cho email newsletter chuyên nghiệp",
    category: "email",
    subcategory: "newsletter",
    structure: `Subject: {subject}

Chào {name},

{opening}

{main_content}

{value_proposition}

{cta_button}

{closing}

{signature}`,
    variables: [
      { name: "subject", type: "text", required: true, placeholder: "Tiêu đề email" },
      { name: "name", type: "text", required: false, placeholder: "Tên người nhận" },
      { name: "opening", type: "textarea", required: true, placeholder: "Lời chào mở đầu" },
      { name: "main_content", type: "textarea", required: true, placeholder: "Nội dung chính" },
      { name: "value_proposition", type: "textarea", required: true, placeholder: "Giá trị mang lại" },
      { name: "cta_button", type: "text", required: true, placeholder: "Nút call-to-action" },
      { name: "closing", type: "textarea", required: true, placeholder: "Lời kết" },
      { name: "signature", type: "text", required: true, placeholder: "Chữ ký" }
    ],
    tags: ["email", "newsletter", "marketing"],
    difficulty: "intermediate",
    estimatedTime: 10
  }
];

const sampleIdeas = [
  {
    title: "10 Chiến lược Marketing Online hiệu quả 2024",
    content: "Khám phá những phương pháp marketing online được chứng minh mang lại kết quả tốt nhất trong năm 2024...",
    topic: "marketing online",
    contentType: "blog",
    keywords: ["marketing online", "digital marketing", "chiến lược marketing"],
    seoScore: 85,
    wordCount: 1200,
    tags: ["marketing", "business", "online"],
    status: "published",
    metadata: {
      language: "vi",
      readingTime: 6,
      difficulty: "intermediate"
    }
  },
  {
    title: "Cách nấu phở bò ngon như hàng quán",
    content: "Hướng dẫn chi tiết cách nấu phở bò thơm ngon, đậm đà như các quán phở nổi tiếng...",
    topic: "nấu ăn",
    contentType: "blog",
    keywords: ["nấu phở", "phở bò", "món việt"],
    seoScore: 78,
    wordCount: 800,
    tags: ["cooking", "vietnamese food", "recipe"],
    status: "published",
    metadata: {
      language: "vi",
      readingTime: 4,
      difficulty: "beginner"
    }
  },
  {
    title: "Du lịch Đà Lạt tự túc - Kinh nghiệm A-Z",
    content: "Chia sẻ kinh nghiệm du lịch Đà Lạt tự túc từ A-Z, bao gồm lịch trình, địa điểm, ăn uống...",
    topic: "du lịch",
    contentType: "blog",
    keywords: ["du lịch đà lạt", "travel dalat", "du lịch tự túc"],
    seoScore: 82,
    wordCount: 1500,
    tags: ["travel", "dalat", "vietnam"],
    status: "published",
    metadata: {
      language: "vi",
      readingTime: 8,
      difficulty: "beginner"
    }
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/content_automation';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Template.deleteMany({});
    await Idea.deleteMany({});
    console.log('Cleared existing data');

    // Insert templates
    const insertedTemplates = await Template.insertMany(templates);
    console.log(`Inserted ${insertedTemplates.length} templates`);

    // Insert sample ideas
    const insertedIdeas = await Idea.insertMany(sampleIdeas);
    console.log(`Inserted ${insertedIdeas.length} sample ideas`);

    console.log('Database seeded successfully!');
    
    // Display summary
    console.log('\n=== SEED SUMMARY ===');
    console.log(`Templates: ${insertedTemplates.length}`);
    console.log(`Ideas: ${insertedIdeas.length}`);
    console.log('====================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, templates, sampleIdeas };
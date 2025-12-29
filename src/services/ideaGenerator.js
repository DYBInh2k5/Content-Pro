const OpenAI = require('openai');

class IdeaGenerator {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  async generateIdeas(topic, contentType = 'blog', count = 5) {
    // Demo mode - trả về ý tưởng mẫu nếu không có API key thật
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'demo_key_for_testing') {
      return this.generateDemoIdeas(topic, contentType, count);
    }

    const prompts = {
      blog: `Tạo ${count} ý tưởng bài viết blog về chủ đề "${topic}". Mỗi ý tưởng bao gồm:
      - Tiêu đề hấp dẫn
      - Mô tả ngắn gọn
      - Outline chính (3-5 điểm)
      - Keywords SEO
      - Target audience`,
      
      social: `Tạo ${count} ý tưởng post mạng xã hội về "${topic}". Mỗi ý tưởng bao gồm:
      - Caption hấp dẫn
      - Hashtags phù hợp
      - Call-to-action
      - Loại content (image/video/carousel)`,
      
      email: `Tạo ${count} ý tưởng email marketing về "${topic}". Mỗi ý tưởng bao gồm:
      - Subject line
      - Nội dung chính
      - CTA button
      - Personalization tips`
    };

    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "Bạn là một chuyên gia content marketing và copywriter tiếng Việt. Hãy tạo ra những ý tưởng sáng tạo, thực tế và có thể thực hiện được."
          },
          {
            role: "user",
            content: prompts[contentType] || prompts.blog
          }
        ],
        temperature: 0.8,
        max_tokens: 2000
      });

      return this.parseIdeas(response.choices[0].message.content, contentType);
    } catch (error) {
      console.error('Lỗi khi tạo ý tưởng:', error);
      throw new Error('Không thể tạo ý tưởng. Vui lòng thử lại.');
    }
  }

  parseIdeas(content, contentType) {
    // Parse the AI response into structured data
    const ideas = [];
    const sections = content.split(/\d+\./);
    
    sections.slice(1).forEach((section, index) => {
      const lines = section.trim().split('\n').filter(line => line.trim());
      if (lines.length > 0) {
        ideas.push({
          id: index + 1,
          title: lines[0].replace(/[*-]/g, '').trim(),
          content: section.trim(),
          type: contentType,
          createdAt: new Date().toISOString()
        });
      }
    });

    return ideas;
  }

  async expandIdea(ideaId, originalIdea) {
    // Demo mode - trả về bài viết mẫu nếu không có API key thật
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'demo_key_for_testing') {
      return this.generateDemoExpandedContent(originalIdea);
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "Bạn là một content writer chuyên nghiệp. Hãy phát triển ý tưởng thành một bài viết hoàn chỉnh với cấu trúc rõ ràng."
          },
          {
            role: "user",
            content: `Phát triển ý tưởng sau thành bài viết chi tiết:\n\n${originalIdea}\n\nBao gồm:\n- Mở bài hấp dẫn\n- Nội dung chính với các tiểu mục\n- Kết luận và call-to-action\n- Độ dài khoảng 800-1200 từ`
          }
        ],
        temperature: 0.7,
        max_tokens: 3000
      });

      return {
        expandedContent: response.choices[0].message.content,
        wordCount: response.choices[0].message.content.split(' ').length,
        expandedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Lỗi khi mở rộng ý tưởng:', error);
      throw new Error('Không thể mở rộng ý tưởng. Vui lòng thử lại.');
    }
  }

  generateDemoIdeas(topic, contentType, count) {
    const demoIdeas = {
      blog: [
        {
          id: 1,
          title: `10 Chiến lược ${topic} hiệu quả nhất 2024`,
          content: `**Tiêu đề:** 10 Chiến lược ${topic} hiệu quả nhất 2024\n\n**Mô tả:** Khám phá những phương pháp ${topic} được chứng minh mang lại kết quả tốt nhất\n\n**Outline:**\n- Giới thiệu về ${topic}\n- 10 chiến lược cụ thể với ví dụ thực tế\n- Case study thành công\n- Cách áp dụng vào thực tế\n- Kết luận và hành động tiếp theo\n\n**Keywords SEO:** ${topic}, chiến lược ${topic}, cách ${topic} hiệu quả\n\n**Target audience:** Người mới bắt đầu và có kinh nghiệm về ${topic}`,
          type: contentType,
          createdAt: new Date().toISOString()
        },
        {
          id: 2,
          title: `Bí quyết ${topic} từ chuyên gia`,
          content: `**Tiêu đề:** Bí quyết ${topic} từ chuyên gia - Kinh nghiệm thực chiến\n\n**Mô tả:** Chia sẻ những bí quyết và kinh nghiệm quý báu từ các chuyên gia hàng đầu\n\n**Outline:**\n- Phỏng vấn chuyên gia về ${topic}\n- Những sai lầm thường gặp\n- Tips và tricks từ thực tế\n- Công cụ hỗ trợ ${topic}\n- Lộ trình phát triển\n\n**Keywords SEO:** bí quyết ${topic}, kinh nghiệm ${topic}, chuyên gia ${topic}\n\n**Target audience:** Người muốn nâng cao kỹ năng ${topic}`,
          type: contentType,
          createdAt: new Date().toISOString()
        },
        {
          id: 3,
          title: `${topic} cho người mới bắt đầu - Hướng dẫn từ A-Z`,
          content: `**Tiêu đề:** ${topic} cho người mới bắt đầu - Hướng dẫn từ A-Z\n\n**Mô tả:** Hướng dẫn chi tiết và dễ hiểu cho những ai mới bắt đầu với ${topic}\n\n**Outline:**\n- ${topic} là gì và tại sao quan trọng\n- Chuẩn bị cần thiết\n- Các bước thực hiện cơ bản\n- Ví dụ minh họa cụ thể\n- Tài nguyên học tập thêm\n\n**Keywords SEO:** ${topic} cho người mới, học ${topic}, hướng dẫn ${topic}\n\n**Target audience:** Người mới bắt đầu, không có kinh nghiệm về ${topic}`,
          type: contentType,
          createdAt: new Date().toISOString()
        }
      ],
      social: [
        {
          id: 1,
          title: `Post về ${topic} - Engagement cao`,
          content: `**Caption:** 🔥 Bạn có biết ${topic} có thể thay đổi cuộc sống của bạn không?\n\nHôm nay mình chia sẻ 3 tips ${topic} đơn giản mà hiệu quả:\n✅ Tip 1: [Nội dung cụ thể]\n✅ Tip 2: [Nội dung cụ thể] \n✅ Tip 3: [Nội dung cụ thể]\n\n👇 Comment bên dưới tip nào bạn thích nhất!\n\n**Hashtags:** #${topic.replace(/\s+/g, '')} #tips #lifestyle #success #motivation\n\n**Call-to-action:** Comment và share cho bạn bè\n\n**Loại content:** Carousel với 3 slides`,
          type: contentType,
          createdAt: new Date().toISOString()
        },
        {
          id: 2,
          title: `Story về ${topic} - Behind the scenes`,
          content: `**Caption:** Behind the scenes: Hành trình ${topic} của mình 📸\n\nKhông phải lúc nào cũng dễ dàng, nhưng mỗi bước đều đáng giá!\n\nSwipe để xem quá trình từ đầu đến giờ ➡️\n\n**Hashtags:** #${topic.replace(/\s+/g, '')} #journey #behindthescenes #reallife #growth\n\n**Call-to-action:** DM để chia sẻ câu chuyện của bạn\n\n**Loại content:** Video hoặc carousel ảnh`,
          type: contentType,
          createdAt: new Date().toISOString()
        }
      ],
      email: [
        {
          id: 1,
          title: `Email series về ${topic}`,
          content: `**Subject line:** 🎯 Bí mật ${topic} mà 90% người không biết\n\n**Nội dung chính:**\nChào [Tên],\n\nHôm nay mình muốn chia sẻ với bạn một bí mật về ${topic} mà chỉ 10% người biết...\n\n[Nội dung giá trị về ${topic}]\n\n**CTA button:** "Tìm hiểu thêm ngay"\n\n**Personalization tips:** Sử dụng tên, địa điểm, sở thích của người nhận`,
          type: contentType,
          createdAt: new Date().toISOString()
        }
      ]
    };

    const ideas = demoIdeas[contentType] || demoIdeas.blog;
    return ideas.slice(0, Math.min(count, ideas.length));
  }

  generateDemoExpandedContent(originalIdea) {
    const expandedContent = `# Bài Viết Mở Rộng (Demo Mode)

## Mở Bài
Trong thời đại số hóa ngày nay, việc nắm vững các kỹ năng và kiến thức mới là điều vô cùng quan trọng. Bài viết này sẽ đi sâu vào chủ đề được đề cập trong ý tưởng gốc của bạn.

## Nội Dung Chính

### 1. Tổng Quan Về Chủ Đề
${originalIdea.substring(0, 200)}...

Đây là một lĩnh vực đang phát triển mạnh mẽ và mang lại nhiều cơ hội cho những ai biết nắm bắt.

### 2. Những Điểm Quan Trọng Cần Lưu Ý
- Hiểu rõ bản chất của vấn đề
- Xác định mục tiêu cụ thể
- Lập kế hoạch chi tiết
- Thực hiện một cách có hệ thống
- Đánh giá và điều chỉnh thường xuyên

### 3. Các Bước Thực Hiện Cụ Thể
**Bước 1: Chuẩn bị**
Trước khi bắt đầu, bạn cần chuẩn bị đầy đủ kiến thức nền tảng và các công cụ cần thiết.

**Bước 2: Thực hiện**
Áp dụng những gì đã học vào thực tế một cách từng bước, không vội vàng.

**Bước 3: Đánh giá**
Thường xuyên đánh giá kết quả và điều chỉnh phương pháp cho phù hợp.

### 4. Những Lỗi Thường Gặp Và Cách Khắc Phục
- Thiếu kiên nhẫn: Hãy nhớ rằng mọi thành công đều cần thời gian
- Không có kế hoạch rõ ràng: Lập kế hoạch chi tiết từ đầu
- Bỏ cuộc giữa chừng: Tìm động lực và hỗ trợ từ cộng đồng

## Kết Luận
Thông qua bài viết này, chúng ta đã cùng nhau khám phá những khía cạnh quan trọng của chủ đề. Việc áp dụng những kiến thức này vào thực tế sẽ giúp bạn đạt được những kết quả tích cực.

## Call-to-Action
Hãy bắt đầu áp dụng những gì bạn đã học ngay hôm nay! Chia sẻ bài viết này nếu bạn thấy hữu ích và đừng quên theo dõi để nhận thêm nhiều nội dung chất lượng khác.

---
*Lưu ý: Đây là nội dung demo. Để có bài viết chất lượng cao hơn, vui lòng cung cấp OpenAI API key thật.*`;

    return {
      expandedContent,
      wordCount: expandedContent.split(' ').length,
      expandedAt: new Date().toISOString()
    };
  }
}

module.exports = new IdeaGenerator();
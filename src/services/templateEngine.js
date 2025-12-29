class TemplateEngine {
  constructor() {
    this.templates = {
      blog: {
        howTo: {
          name: "Hướng dẫn How-to",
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
{cta}`
        },
        
        listicle: {
          name: "Bài viết dạng List",
          structure: `# {title}

{introduction}

## {item1_title}
{item1_content}

## {item2_title}
{item2_content}

## {item3_title}
{item3_content}

## {item4_title}
{item4_content}

## {item5_title}
{item5_content}

## Tổng kết
{conclusion}`
        },

        review: {
          name: "Đánh giá Review",
          structure: `# {title}

## Tổng quan về {product_name}
{overview}

## Ưu điểm nổi bật
{pros}

## Nhược điểm cần lưu ý
{cons}

## So sánh với đối thủ
{comparison}

## Đánh giá tổng thể
{rating}

## Kết luận và khuyến nghị
{recommendation}`
        }
      },

      social: {
        engagement: {
          name: "Post tăng tương tác",
          structure: `{hook}

{main_content}

{question}

{hashtags}

{cta}`
        },

        story: {
          name: "Storytelling",
          structure: `{context}

{challenge}

{solution}

{result}

{lesson}

{hashtags}`
        }
      },

      email: {
        newsletter: {
          name: "Newsletter",
          structure: `Subject: {subject}

Chào {name},

{opening}

{main_content}

{value_proposition}

{cta_button}

{closing}

{signature}`
        },

        promotional: {
          name: "Email khuyến mãi",
          structure: `Subject: {subject}

🎉 {greeting}

{offer_description}

⏰ {urgency}

{cta_button}

{terms}

{unsubscribe}`
        }
      }
    };
  }

  generateFromTemplate(templateType, templateName, variables) {
    try {
      const template = this.templates[templateType]?.[templateName];
      
      if (!template) {
        throw new Error(`Template ${templateType}/${templateName} không tồn tại`);
      }

      let content = template.structure;

      // Thay thế các biến trong template
      Object.keys(variables).forEach(key => {
        const regex = new RegExp(`{${key}}`, 'g');
        content = content.replace(regex, variables[key] || `[${key}]`);
      });

      return {
        content,
        templateUsed: `${templateType}/${templateName}`,
        generatedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Lỗi tạo content từ template:', error);
      throw new Error('Không thể tạo content từ template');
    }
  }

  getAvailableTemplates() {
    const result = {};
    
    Object.keys(this.templates).forEach(type => {
      result[type] = Object.keys(this.templates[type]).map(name => ({
        key: name,
        name: this.templates[type][name].name,
        variables: this.extractVariables(this.templates[type][name].structure)
      }));
    });

    return result;
  }

  extractVariables(template) {
    const matches = template.match(/{([^}]+)}/g);
    if (!matches) return [];
    
    return [...new Set(matches.map(match => match.slice(1, -1)))];
  }

  generateVariableSuggestions(templateType, templateName, topic) {
    const suggestions = {};
    const template = this.templates[templateType]?.[templateName];
    
    if (!template) return suggestions;

    const variables = this.extractVariables(template.structure);

    variables.forEach(variable => {
      suggestions[variable] = this.getSuggestionForVariable(variable, topic, templateType);
    });

    return suggestions;
  }

  getSuggestionForVariable(variable, topic, templateType) {
    const suggestions = {
      title: `${topic} - Hướng dẫn chi tiết từ A-Z`,
      introduction: `Trong bài viết này, chúng ta sẽ tìm hiểu về ${topic} một cách chi tiết và dễ hiểu nhất.`,
      topic: topic,
      importance: `${topic} đang trở thành xu hướng quan trọng trong thời đại hiện tại...`,
      step1_title: `Chuẩn bị cho ${topic}`,
      step1_content: `Trước khi bắt đầu với ${topic}, bạn cần chuẩn bị...`,
      step2_title: `Thực hiện ${topic}`,
      step2_content: `Bước này là quan trọng nhất trong quá trình ${topic}...`,
      step3_title: `Hoàn thiện ${topic}`,
      step3_content: `Để hoàn thiện ${topic}, bạn cần chú ý...`,
      tips: `• Luôn kiên nhẫn khi thực hiện ${topic}\n• Tham khảo ý kiến từ chuyên gia\n• Thực hành thường xuyên`,
      conclusion: `${topic} không khó như bạn nghĩ. Với những hướng dẫn trên, bạn hoàn toàn có thể thành công.`,
      cta: `Hãy bắt đầu thực hiện ${topic} ngay hôm nay và chia sẻ kết quả với chúng tôi!`,
      hook: `🔥 Bạn có biết ${topic} có thể thay đổi cuộc sống của bạn không?`,
      main_content: `Hôm nay mình chia sẻ những điều thú vị về ${topic}...`,
      question: `Bạn đã thử ${topic} chưa? Chia sẻ kinh nghiệm bên dưới nhé! 👇`,
      hashtags: `#${topic.replace(/\s+/g, '')} #tips #lifestyle #success`,
      subject: `🎯 Bí mật về ${topic} mà bạn chưa biết`,
      greeting: `Chào bạn!`,
      name: `[Tên khách hàng]`
    };

    return suggestions[variable] || `[Nội dung cho ${variable}]`;
  }

  validateTemplate(templateContent) {
    const errors = [];
    const warnings = [];

    // Kiểm tra các biến chưa được thay thế
    const unreplacedVars = templateContent.match(/{([^}]+)}/g);
    if (unreplacedVars) {
      warnings.push(`Các biến chưa được thay thế: ${unreplacedVars.join(', ')}`);
    }

    // Kiểm tra độ dài nội dung
    const wordCount = templateContent.split(/\s+/).length;
    if (wordCount < 100) {
      warnings.push('Nội dung quá ngắn, nên có ít nhất 100 từ');
    }

    // Kiểm tra cấu trúc heading
    const headings = templateContent.match(/#{1,6}\s+.+/g);
    if (!headings || headings.length < 2) {
      warnings.push('Nên có ít nhất 2 heading để cải thiện cấu trúc');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      wordCount,
      headingCount: headings ? headings.length : 0
    };
  }
}

module.exports = new TemplateEngine();
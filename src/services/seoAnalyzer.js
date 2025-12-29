class SEOAnalyzer {
  constructor() {
    this.vietnameseStopWords = [
      'và', 'của', 'có', 'là', 'được', 'một', 'trong', 'cho', 'với', 'từ', 'về', 
      'này', 'đó', 'các', 'những', 'nhiều', 'rất', 'cũng', 'đã', 'sẽ', 'không',
      'tại', 'trên', 'dưới', 'sau', 'trước', 'giữa', 'bên', 'ngoài', 'trong'
    ];
  }

  generateKeywords(topic, contentType = 'blog') {
    const baseKeywords = this.extractKeywords(topic);
    const modifiers = this.getModifiersByType(contentType);
    const longtailKeywords = this.generateLongtailKeywords(topic);
    
    return {
      primary: baseKeywords.slice(0, 3),
      secondary: this.combineKeywords(baseKeywords, modifiers),
      longtail: longtailKeywords,
      suggestions: this.generateKeywordSuggestions(topic)
    };
  }

  extractKeywords(text) {
    const words = text.toLowerCase()
      .replace(/[^\w\sàáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 2 && !this.vietnameseStopWords.includes(word));
    
    return [...new Set(words)];
  }

  getModifiersByType(contentType) {
    const modifiers = {
      blog: ['hướng dẫn', 'cách', 'tips', 'bí quyết', 'kinh nghiệm', 'review', 'đánh giá'],
      social: ['trend', 'viral', 'hot', 'mới nhất', 'update', 'share'],
      email: ['ưu đãi', 'khuyến mãi', 'độc quyền', 'miễn phí', 'limited']
    };
    
    return modifiers[contentType] || modifiers.blog;
  }

  combineKeywords(baseKeywords, modifiers) {
    const combinations = [];
    
    baseKeywords.forEach(keyword => {
      modifiers.forEach(modifier => {
        combinations.push(`${modifier} ${keyword}`);
        combinations.push(`${keyword} ${modifier}`);
      });
    });
    
    return combinations.slice(0, 10);
  }

  generateLongtailKeywords(topic) {
    const patterns = [
      `${topic} là gì`,
      `cách ${topic} hiệu quả`,
      `${topic} cho người mới bắt đầu`,
      `kinh nghiệm ${topic}`,
      `${topic} 2024`,
      `bí quyết ${topic}`,
      `${topic} miễn phí`,
      `học ${topic} ở đâu`,
      `${topic} online`,
      `${topic} tại nhà`
    ];
    
    return patterns;
  }

  generateKeywordSuggestions(topic) {
    const suggestions = [
      `${topic} chuyên nghiệp`,
      `${topic} nâng cao`,
      `${topic} cơ bản`,
      `${topic} thực tế`,
      `${topic} hiện đại`,
      `${topic} truyền thống`,
      `${topic} nhanh chóng`,
      `${topic} đơn giản`,
      `${topic} chi tiết`,
      `${topic} toàn diện`
    ];
    
    return suggestions;
  }

  analyzeSEOScore(content, targetKeywords) {
    const score = {
      total: 0,
      details: {},
      recommendations: []
    };

    // Phân tích độ dài content
    const wordCount = content.split(/\s+/).length;
    if (wordCount >= 300) {
      score.details.wordCount = { score: 10, status: 'good' };
    } else if (wordCount >= 150) {
      score.details.wordCount = { score: 5, status: 'average' };
    } else {
      score.details.wordCount = { score: 0, status: 'poor' };
      score.recommendations.push('Nội dung quá ngắn, nên có ít nhất 300 từ');
    }

    // Phân tích mật độ từ khóa
    const keywordDensity = this.calculateKeywordDensity(content, targetKeywords);
    if (keywordDensity >= 1 && keywordDensity <= 3) {
      score.details.keywordDensity = { score: 10, status: 'good' };
    } else if (keywordDensity > 3) {
      score.details.keywordDensity = { score: 5, status: 'average' };
      score.recommendations.push('Mật độ từ khóa hơi cao, có thể bị coi là spam');
    } else {
      score.details.keywordDensity = { score: 0, status: 'poor' };
      score.recommendations.push('Nên sử dụng từ khóa nhiều hơn trong nội dung');
    }

    // Phân tích cấu trúc heading
    const headingScore = this.analyzeHeadingStructure(content);
    score.details.headingStructure = headingScore;

    // Tính tổng điểm
    score.total = Object.values(score.details).reduce((sum, item) => sum + item.score, 0);
    score.total = Math.round((score.total / 30) * 100); // Chuyển về thang điểm 100

    return score;
  }

  calculateKeywordDensity(content, keywords) {
    const totalWords = content.split(/\s+/).length;
    let keywordCount = 0;

    keywords.forEach(keyword => {
      const regex = new RegExp(keyword.toLowerCase(), 'gi');
      const matches = content.toLowerCase().match(regex);
      if (matches) {
        keywordCount += matches.length;
      }
    });

    return (keywordCount / totalWords) * 100;
  }

  analyzeHeadingStructure(content) {
    const headings = content.match(/#{1,6}\s+.+/g) || [];
    
    if (headings.length >= 3) {
      return { score: 10, status: 'good' };
    } else if (headings.length >= 1) {
      return { score: 5, status: 'average' };
    } else {
      return { score: 0, status: 'poor' };
    }
  }

  generateMetaDescription(content, maxLength = 160) {
    // Lấy câu đầu tiên hoặc đoạn đầu
    const firstSentence = content.split('.')[0];
    
    if (firstSentence.length <= maxLength) {
      return firstSentence + '.';
    }
    
    return firstSentence.substring(0, maxLength - 3) + '...';
  }

  suggestTitleVariations(originalTitle) {
    const variations = [];
    const powerWords = ['Bí mật', 'Hiệu quả', 'Nhanh chóng', 'Đơn giản', 'Chuyên nghiệp', 'Miễn phí'];
    const numbers = ['5', '7', '10', '15', '20'];
    
    // Thêm power words
    powerWords.forEach(word => {
      variations.push(`${word}: ${originalTitle}`);
      variations.push(`${originalTitle} ${word}`);
    });
    
    // Thêm numbers
    numbers.forEach(num => {
      variations.push(`${num} ${originalTitle}`);
      variations.push(`Top ${num} ${originalTitle}`);
    });
    
    return variations.slice(0, 8);
  }
}

module.exports = new SEOAnalyzer();
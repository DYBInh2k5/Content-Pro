const natural = require('natural');
const aiService = require('./aiService');

class ContentProcessor {
  constructor() {
    this.tokenizer = new natural.WordTokenizer();
    this.stemmer = natural.PorterStemmer;
    this.sentiment = new natural.SentimentAnalyzer('Vietnamese', 
      natural.PorterStemmer, 'afinn');
    
    // Vietnamese stop words
    this.stopWords = new Set([
      'và', 'của', 'có', 'là', 'được', 'một', 'trong', 'cho', 'với', 'từ', 'về',
      'này', 'đó', 'các', 'những', 'nhiều', 'rất', 'cũng', 'đã', 'sẽ', 'không',
      'tại', 'trên', 'dưới', 'sau', 'trước', 'giữa', 'bên', 'ngoài', 'trong',
      'khi', 'nếu', 'mà', 'để', 'như', 'theo', 'bởi', 'vì', 'do', 'nhưng'
    ]);

    // Content quality metrics
    this.qualityMetrics = {
      readability: this.calculateReadability.bind(this),
      engagement: this.calculateEngagement.bind(this),
      seoOptimization: this.calculateSEOScore.bind(this),
      sentiment: this.analyzeSentiment.bind(this),
      uniqueness: this.checkUniqueness.bind(this)
    };
  }

  async processContent(content, options = {}) {
    const {
      includeNLP = true,
      includeSEO = true,
      includeReadability = true,
      includeEngagement = true,
      targetKeywords = []
    } = options;

    const result = {
      originalContent: content,
      processedAt: new Date(),
      wordCount: this.getWordCount(content),
      characterCount: content.length,
      paragraphCount: this.getParagraphCount(content),
      sentenceCount: this.getSentenceCount(content),
      metrics: {}
    };

    // Basic text analysis
    if (includeNLP) {
      result.nlp = await this.performNLPAnalysis(content);
    }

    // SEO analysis
    if (includeSEO) {
      result.seo = await this.performSEOAnalysis(content, targetKeywords);
    }

    // Readability analysis
    if (includeReadability) {
      result.readability = this.calculateReadability(content);
    }

    // Engagement analysis
    if (includeEngagement) {
      result.engagement = await this.calculateEngagement(content);
    }

    // Overall quality score
    result.qualityScore = this.calculateOverallQuality(result);

    // Improvement suggestions
    result.suggestions = await this.generateImprovementSuggestions(result);

    return result;
  }

  async performNLPAnalysis(content) {
    const tokens = this.tokenizer.tokenize(content.toLowerCase());
    const filteredTokens = tokens.filter(token => 
      !this.stopWords.has(token) && token.length > 2
    );

    // Keyword extraction
    const keywordFreq = {};
    filteredTokens.forEach(token => {
      keywordFreq[token] = (keywordFreq[token] || 0) + 1;
    });

    const topKeywords = Object.entries(keywordFreq)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([word, freq]) => ({ word, frequency: freq }));

    // N-gram analysis
    const bigrams = natural.NGrams.bigrams(filteredTokens);
    const trigrams = natural.NGrams.trigrams(filteredTokens);

    // Sentiment analysis using AI
    const sentimentResult = await aiService.analyzeContentSentiment(content);

    return {
      totalTokens: tokens.length,
      uniqueTokens: new Set(tokens).size,
      lexicalDiversity: new Set(tokens).size / tokens.length,
      topKeywords,
      bigrams: bigrams.slice(0, 5),
      trigrams: trigrams.slice(0, 5),
      sentiment: sentimentResult,
      languageComplexity: this.calculateLanguageComplexity(tokens)
    };
  }

  async performSEOAnalysis(content, targetKeywords) {
    const analysis = {
      keywordDensity: {},
      titleOptimization: 0,
      metaDescription: '',
      headingStructure: this.analyzeHeadingStructure(content),
      internalLinks: this.countInternalLinks(content),
      externalLinks: this.countExternalLinks(content),
      imageAltTags: this.checkImageAltTags(content),
      contentLength: this.getWordCount(content)
    };

    // Keyword density analysis
    targetKeywords.forEach(keyword => {
      const regex = new RegExp(keyword.toLowerCase(), 'gi');
      const matches = content.toLowerCase().match(regex) || [];
      analysis.keywordDensity[keyword] = {
        count: matches.length,
        density: (matches.length / this.getWordCount(content)) * 100
      };
    });

    // Generate meta description
    analysis.metaDescription = this.generateMetaDescription(content);

    // SEO score calculation
    analysis.score = this.calculateSEOScore(content, targetKeywords);

    return analysis;
  }

  calculateReadability(content) {
    const sentences = this.getSentenceCount(content);
    const words = this.getWordCount(content);
    const syllables = this.countSyllables(content);

    // Flesch Reading Ease (adapted for Vietnamese)
    const fleschScore = 206.835 - (1.015 * (words / sentences)) - (84.6 * (syllables / words));
    
    // Automated Readability Index
    const ariScore = 4.71 * (content.replace(/\s/g, '').length / words) + 0.5 * (words / sentences) - 21.43;

    // Vietnamese-specific readability metrics
    const avgWordsPerSentence = words / sentences;
    const avgSyllablesPerWord = syllables / words;

    let readabilityLevel = 'medium';
    if (fleschScore > 70) readabilityLevel = 'easy';
    else if (fleschScore < 30) readabilityLevel = 'difficult';

    return {
      fleschScore: Math.max(0, Math.min(100, fleschScore)),
      ariScore,
      avgWordsPerSentence,
      avgSyllablesPerWord,
      readabilityLevel,
      estimatedReadingTime: Math.ceil(words / 200), // 200 words per minute
      recommendations: this.getReadabilityRecommendations(avgWordsPerSentence, readabilityLevel)
    };
  }

  async calculateEngagement(content) {
    const metrics = {
      questionCount: (content.match(/\?/g) || []).length,
      exclamationCount: (content.match(/!/g) || []).length,
      callToActionCount: this.countCallToActions(content),
      personalPronouns: this.countPersonalPronouns(content),
      powerWords: this.countPowerWords(content),
      emotionalWords: this.countEmotionalWords(content)
    };

    // Engagement score calculation
    let engagementScore = 0;
    engagementScore += Math.min(metrics.questionCount * 5, 20);
    engagementScore += Math.min(metrics.callToActionCount * 10, 30);
    engagementScore += Math.min(metrics.powerWords * 2, 25);
    engagementScore += Math.min(metrics.emotionalWords * 1.5, 25);

    metrics.score = Math.min(engagementScore, 100);
    metrics.level = metrics.score > 70 ? 'high' : metrics.score > 40 ? 'medium' : 'low';

    return metrics;
  }

  calculateSEOScore(content, keywords = []) {
    let score = 0;
    const wordCount = this.getWordCount(content);

    // Content length (20 points)
    if (wordCount >= 300) score += 20;
    else if (wordCount >= 150) score += 10;

    // Keyword optimization (30 points)
    if (keywords.length > 0) {
      keywords.forEach(keyword => {
        const regex = new RegExp(keyword.toLowerCase(), 'gi');
        const matches = content.toLowerCase().match(regex) || [];
        const density = (matches.length / wordCount) * 100;
        
        if (density >= 1 && density <= 3) score += 10;
        else if (density > 0) score += 5;
      });
    }

    // Heading structure (20 points)
    const headings = content.match(/#{1,6}\s+.+/g) || [];
    if (headings.length >= 3) score += 20;
    else if (headings.length >= 1) score += 10;

    // Content structure (15 points)
    const paragraphs = this.getParagraphCount(content);
    if (paragraphs >= 3) score += 15;
    else if (paragraphs >= 2) score += 10;

    // Readability (15 points)
    const readability = this.calculateReadability(content);
    if (readability.readabilityLevel === 'easy') score += 15;
    else if (readability.readabilityLevel === 'medium') score += 10;

    return Math.min(score, 100);
  }

  analyzeSentiment(content) {
    // Simple sentiment analysis for Vietnamese
    const positiveWords = ['tốt', 'hay', 'tuyệt', 'xuất sắc', 'hoàn hảo', 'thành công', 'hiệu quả'];
    const negativeWords = ['xấu', 'tệ', 'khó', 'thất bại', 'sai lầm', 'vấn đề', 'khó khăn'];

    const words = content.toLowerCase().split(/\s+/);
    let positiveCount = 0;
    let negativeCount = 0;

    words.forEach(word => {
      if (positiveWords.some(pw => word.includes(pw))) positiveCount++;
      if (negativeWords.some(nw => word.includes(nw))) negativeCount++;
    });

    const totalSentimentWords = positiveCount + negativeCount;
    let sentiment = 'neutral';
    let confidence = 0.5;

    if (totalSentimentWords > 0) {
      const positiveRatio = positiveCount / totalSentimentWords;
      if (positiveRatio > 0.6) {
        sentiment = 'positive';
        confidence = positiveRatio;
      } else if (positiveRatio < 0.4) {
        sentiment = 'negative';
        confidence = 1 - positiveRatio;
      }
    }

    return {
      sentiment,
      confidence,
      positiveWords: positiveCount,
      negativeWords: negativeCount,
      neutralWords: words.length - totalSentimentWords
    };
  }

  async checkUniqueness(content) {
    // This would typically check against a database of existing content
    // For now, return a simulated uniqueness score
    const contentHash = this.generateContentHash(content);
    
    return {
      uniquenessScore: Math.random() * 40 + 60, // 60-100%
      contentHash,
      similarityChecked: false,
      plagiarismRisk: 'low'
    };
  }

  calculateOverallQuality(analysisResult) {
    const weights = {
      seo: 0.3,
      readability: 0.25,
      engagement: 0.25,
      uniqueness: 0.2
    };

    let totalScore = 0;
    let totalWeight = 0;

    if (analysisResult.seo) {
      totalScore += analysisResult.seo.score * weights.seo;
      totalWeight += weights.seo;
    }

    if (analysisResult.readability) {
      totalScore += analysisResult.readability.fleschScore * weights.readability;
      totalWeight += weights.readability;
    }

    if (analysisResult.engagement) {
      totalScore += analysisResult.engagement.score * weights.engagement;
      totalWeight += weights.engagement;
    }

    if (analysisResult.uniqueness) {
      totalScore += analysisResult.uniqueness.uniquenessScore * weights.uniqueness;
      totalWeight += weights.uniqueness;
    }

    return totalWeight > 0 ? Math.round(totalScore / totalWeight) : 0;
  }

  async generateImprovementSuggestions(analysisResult) {
    const suggestions = [];

    // SEO suggestions
    if (analysisResult.seo && analysisResult.seo.score < 70) {
      suggestions.push({
        category: 'seo',
        priority: 'high',
        title: 'Cải thiện SEO',
        description: 'Thêm từ khóa chính vào tiêu đề và nội dung',
        impact: 'high'
      });
    }

    // Readability suggestions
    if (analysisResult.readability && analysisResult.readability.avgWordsPerSentence > 20) {
      suggestions.push({
        category: 'readability',
        priority: 'medium',
        title: 'Cải thiện khả năng đọc',
        description: 'Chia các câu dài thành câu ngắn hơn',
        impact: 'medium'
      });
    }

    // Engagement suggestions
    if (analysisResult.engagement && analysisResult.engagement.score < 50) {
      suggestions.push({
        category: 'engagement',
        priority: 'medium',
        title: 'Tăng tương tác',
        description: 'Thêm câu hỏi và call-to-action',
        impact: 'high'
      });
    }

    // Content length suggestions
    if (analysisResult.wordCount < 300) {
      suggestions.push({
        category: 'content',
        priority: 'high',
        title: 'Mở rộng nội dung',
        description: 'Nội dung quá ngắn, nên có ít nhất 300 từ',
        impact: 'high'
      });
    }

    return suggestions;
  }

  // Helper methods
  getWordCount(content) {
    return content.trim().split(/\s+/).filter(word => word.length > 0).length;
  }

  getParagraphCount(content) {
    return content.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
  }

  getSentenceCount(content) {
    return content.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
  }

  countSyllables(content) {
    // Simplified syllable counting for Vietnamese
    const words = content.toLowerCase().split(/\s+/);
    return words.reduce((total, word) => {
      // Vietnamese syllable approximation
      const vowels = word.match(/[aeiouàáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹ]/g);
      return total + (vowels ? vowels.length : 1);
    }, 0);
  }

  analyzeHeadingStructure(content) {
    const headings = content.match(/#{1,6}\s+.+/g) || [];
    const structure = {};
    
    headings.forEach(heading => {
      const level = heading.match(/^#+/)[0].length;
      structure[`h${level}`] = (structure[`h${level}`] || 0) + 1;
    });

    return {
      total: headings.length,
      structure,
      hasH1: !!structure.h1,
      hierarchy: this.checkHeadingHierarchy(headings)
    };
  }

  checkHeadingHierarchy(headings) {
    let isValid = true;
    let previousLevel = 0;

    for (const heading of headings) {
      const level = heading.match(/^#+/)[0].length;
      if (level > previousLevel + 1) {
        isValid = false;
        break;
      }
      previousLevel = level;
    }

    return { isValid, recommendation: isValid ? null : 'Cải thiện cấu trúc heading' };
  }

  countInternalLinks(content) {
    const internalLinks = content.match(/\[.*?\]\((?!http).*?\)/g) || [];
    return internalLinks.length;
  }

  countExternalLinks(content) {
    const externalLinks = content.match(/\[.*?\]\(https?:\/\/.*?\)/g) || [];
    return externalLinks.length;
  }

  checkImageAltTags(content) {
    const images = content.match(/!\[.*?\]\(.*?\)/g) || [];
    const imagesWithAlt = images.filter(img => {
      const altText = img.match(/!\[(.*?)\]/)[1];
      return altText && altText.trim().length > 0;
    });

    return {
      total: images.length,
      withAlt: imagesWithAlt.length,
      percentage: images.length > 0 ? (imagesWithAlt.length / images.length) * 100 : 0
    };
  }

  generateMetaDescription(content, maxLength = 160) {
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    let description = sentences[0] || '';
    
    if (description.length > maxLength) {
      description = description.substring(0, maxLength - 3) + '...';
    }

    return description.trim();
  }

  countCallToActions(content) {
    const ctaPatterns = [
      /đăng ký/gi, /tham gia/gi, /liên hệ/gi, /mua ngay/gi,
      /tải về/gi, /xem thêm/gi, /tìm hiểu/gi, /bắt đầu/gi
    ];

    return ctaPatterns.reduce((count, pattern) => {
      const matches = content.match(pattern) || [];
      return count + matches.length;
    }, 0);
  }

  countPersonalPronouns(content) {
    const pronouns = ['bạn', 'chúng ta', 'chúng tôi', 'tôi', 'mình'];
    const words = content.toLowerCase().split(/\s+/);
    
    return pronouns.reduce((count, pronoun) => {
      return count + words.filter(word => word.includes(pronoun)).length;
    }, 0);
  }

  countPowerWords(content) {
    const powerWords = [
      'tuyệt vời', 'hoàn hảo', 'độc quyền', 'miễn phí', 'bí mật',
      'đột phá', 'hiệu quả', 'nhanh chóng', 'dễ dàng', 'chuyên nghiệp'
    ];

    return powerWords.reduce((count, word) => {
      const regex = new RegExp(word, 'gi');
      const matches = content.match(regex) || [];
      return count + matches.length;
    }, 0);
  }

  countEmotionalWords(content) {
    const emotionalWords = [
      'yêu thích', 'hạnh phúc', 'thú vị', 'hứng thú', 'phấn khích',
      'lo lắng', 'buồn', 'tức giận', 'ngạc nhiên', 'ấn tượng'
    ];

    return emotionalWords.reduce((count, word) => {
      const regex = new RegExp(word, 'gi');
      const matches = content.match(regex) || [];
      return count + matches.length;
    }, 0);
  }

  calculateLanguageComplexity(tokens) {
    const avgWordLength = tokens.reduce((sum, token) => sum + token.length, 0) / tokens.length;
    const uniqueWords = new Set(tokens).size;
    const repetitionRate = 1 - (uniqueWords / tokens.length);

    let complexity = 'medium';
    if (avgWordLength > 6 && repetitionRate < 0.3) complexity = 'high';
    else if (avgWordLength < 4 && repetitionRate > 0.5) complexity = 'low';

    return {
      avgWordLength,
      uniqueWords,
      repetitionRate,
      complexity
    };
  }

  getReadabilityRecommendations(avgWordsPerSentence, readabilityLevel) {
    const recommendations = [];

    if (avgWordsPerSentence > 20) {
      recommendations.push('Chia các câu dài thành câu ngắn hơn (tối đa 20 từ/câu)');
    }

    if (readabilityLevel === 'difficult') {
      recommendations.push('Sử dụng từ ngữ đơn giản hơn');
      recommendations.push('Thêm ví dụ minh họa cụ thể');
    }

    return recommendations;
  }

  generateContentHash(content) {
    // Simple hash function for content fingerprinting
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(36);
  }
}

module.exports = new ContentProcessor();
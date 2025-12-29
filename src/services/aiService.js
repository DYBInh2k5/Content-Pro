const OpenAI = require('openai');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const databaseConfig = require('../config/database');

class AIService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
    
    this.gemini = process.env.GEMINI_API_KEY ? 
      new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;
    
    this.providers = {
      openai: 'OpenAI GPT',
      gemini: 'Google Gemini',
      demo: 'Demo Mode'
    };
    
    this.currentProvider = this.detectAvailableProvider();
  }

  detectAvailableProvider() {
    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'demo_key_for_testing') {
      return 'openai';
    }
    if (process.env.GEMINI_API_KEY) {
      return 'gemini';
    }
    return 'demo';
  }

  async generateContent(prompt, options = {}) {
    const {
      provider = this.currentProvider,
      temperature = 0.7,
      maxTokens = 2000,
      cacheKey = null
    } = options;

    // Check cache first
    if (cacheKey) {
      const cached = await this.getCachedResult(cacheKey);
      if (cached) {
        return { ...cached, fromCache: true };
      }
    }

    let result;
    
    try {
      switch (provider) {
        case 'openai':
          result = await this.generateWithOpenAI(prompt, temperature, maxTokens);
          break;
        case 'gemini':
          result = await this.generateWithGemini(prompt, temperature);
          break;
        default:
          result = await this.generateDemo(prompt);
      }

      result.provider = provider;
      result.timestamp = new Date().toISOString();

      // Cache the result
      if (cacheKey) {
        await this.cacheResult(cacheKey, result);
      }

      return result;
    } catch (error) {
      console.error(`Error with ${provider}:`, error);
      
      // Fallback to demo mode
      if (provider !== 'demo') {
        return this.generateContent(prompt, { ...options, provider: 'demo' });
      }
      
      throw error;
    }
  }

  async generateWithOpenAI(prompt, temperature, maxTokens) {
    const response = await this.openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "Bạn là một chuyên gia content marketing và copywriter tiếng Việt chuyên nghiệp."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature,
      max_tokens: maxTokens
    });

    return {
      content: response.choices[0].message.content,
      usage: response.usage,
      model: response.model
    };
  }

  async generateWithGemini(prompt, temperature) {
    if (!this.gemini) {
      throw new Error('Gemini API key not configured');
    }

    const model = this.gemini.getGenerativeModel({ 
      model: "gemini-pro",
      generationConfig: {
        temperature,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
      }
    });

    const result = await model.generateContent(prompt);
    const response = await result.response;

    return {
      content: response.text(),
      usage: { total_tokens: response.text().length / 4 }, // Rough estimation
      model: 'gemini-pro'
    };
  }

  async generateDemo(prompt) {
    // Simulate AI delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      content: `[DEMO MODE] Đây là nội dung demo được tạo dựa trên prompt: "${prompt.substring(0, 100)}..."\n\nTrong chế độ demo, hệ thống sẽ tạo ra nội dung mẫu. Để có nội dung chất lượng cao, vui lòng cấu hình OpenAI hoặc Gemini API key.`,
      usage: { total_tokens: 150 },
      model: 'demo'
    };
  }

  async getCachedResult(key) {
    const redisClient = databaseConfig.getRedisClient();
    if (!redisClient) return null;

    try {
      const cached = await redisClient.get(`ai_cache:${key}`);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  async cacheResult(key, result, ttl = 3600) { // 1 hour default
    const redisClient = databaseConfig.getRedisClient();
    if (!redisClient) return;

    try {
      await redisClient.setEx(`ai_cache:${key}`, ttl, JSON.stringify(result));
    } catch (error) {
      console.error('Cache set error:', error);
    }
  }

  async generateBulkContent(prompts, options = {}) {
    const results = await Promise.allSettled(
      prompts.map((prompt, index) => 
        this.generateContent(prompt, {
          ...options,
          cacheKey: options.cachePrefix ? `${options.cachePrefix}_${index}` : null
        })
      )
    );

    return results.map((result, index) => ({
      index,
      success: result.status === 'fulfilled',
      data: result.status === 'fulfilled' ? result.value : null,
      error: result.status === 'rejected' ? result.reason.message : null
    }));
  }

  async analyzeContentSentiment(content) {
    const prompt = `Phân tích cảm xúc của đoạn văn sau và trả về JSON với các trường:
    - sentiment: "positive", "negative", "neutral"
    - confidence: số từ 0-1
    - emotions: mảng các cảm xúc chính
    - suggestions: gợi ý cải thiện tone

    Nội dung: "${content}"`;

    try {
      const result = await this.generateContent(prompt, {
        temperature: 0.3,
        cacheKey: `sentiment_${this.hashString(content)}`
      });

      return JSON.parse(result.content);
    } catch (error) {
      return {
        sentiment: 'neutral',
        confidence: 0.5,
        emotions: ['unknown'],
        suggestions: ['Không thể phân tích cảm xúc']
      };
    }
  }

  async generateContentVariations(originalContent, count = 3) {
    const prompt = `Tạo ${count} biến thể khác nhau của nội dung sau, giữ nguyên ý nghĩa nhưng thay đổi cách diễn đạt:

    Nội dung gốc: "${originalContent}"

    Trả về dưới dạng JSON array với format:
    [
      {"variation": "biến thể 1", "tone": "formal/casual/creative"},
      ...
    ]`;

    try {
      const result = await this.generateContent(prompt, {
        temperature: 0.8,
        cacheKey: `variations_${this.hashString(originalContent)}_${count}`
      });

      return JSON.parse(result.content);
    } catch (error) {
      return Array(count).fill(null).map((_, i) => ({
        variation: `Biến thể ${i + 1}: ${originalContent}`,
        tone: 'neutral'
      }));
    }
  }

  hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(36);
  }

  getProviderInfo() {
    return {
      current: this.currentProvider,
      available: Object.keys(this.providers).filter(provider => {
        switch (provider) {
          case 'openai':
            return process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'demo_key_for_testing';
          case 'gemini':
            return !!process.env.GEMINI_API_KEY;
          case 'demo':
            return true;
          default:
            return false;
        }
      }),
      providers: this.providers
    };
  }
}

module.exports = new AIService();
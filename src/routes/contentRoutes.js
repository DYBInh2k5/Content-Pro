const express = require('express');
const router = express.Router();
const ideaGenerator = require('../services/ideaGenerator');
const storageService = require('../services/storageService');
const seoAnalyzer = require('../services/seoAnalyzer');
const templateEngine = require('../services/templateEngine');

// Tạo ý tưởng từ topic
router.post('/generate-ideas', async (req, res) => {
  try {
    const { topic, contentType = 'blog', count = 5, saveToStorage = false } = req.body;
    
    if (!topic) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập chủ đề hoặc ý tưởng'
      });
    }

    const ideas = await ideaGenerator.generateIdeas(topic, contentType, count);
    
    // Lưu vào storage nếu được yêu cầu
    if (saveToStorage) {
      for (const idea of ideas) {
        await storageService.saveIdea({
          ...idea,
          topic,
          contentType
        });
      }
    }
    
    res.json({
      success: true,
      data: {
        topic,
        contentType,
        ideas,
        totalIdeas: ideas.length,
        saved: saveToStorage
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Mở rộng một ý tưởng thành bài viết đầy đủ
router.post('/expand-idea', async (req, res) => {
  try {
    const { ideaId, originalIdea } = req.body;
    
    if (!originalIdea) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp ý tưởng gốc'
      });
    }

    const expandedContent = await ideaGenerator.expandIdea(ideaId, originalIdea);
    
    res.json({
      success: true,
      data: expandedContent
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Phân tích SEO và tạo từ khóa
router.post('/analyze-seo', async (req, res) => {
  try {
    const { topic, content, contentType = 'blog' } = req.body;
    
    if (!topic) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp chủ đề'
      });
    }

    const keywords = seoAnalyzer.generateKeywords(topic, contentType);
    let seoScore = null;
    let metaDescription = null;
    let titleVariations = null;

    if (content) {
      seoScore = seoAnalyzer.analyzeSEOScore(content, keywords.primary);
      metaDescription = seoAnalyzer.generateMetaDescription(content);
      titleVariations = seoAnalyzer.suggestTitleVariations(topic);
    }
    
    res.json({
      success: true,
      data: {
        topic,
        keywords,
        seoScore,
        metaDescription,
        titleVariations
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Tạo content từ template
router.post('/generate-from-template', async (req, res) => {
  try {
    const { templateType, templateName, variables } = req.body;
    
    if (!templateType || !templateName) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng chọn template'
      });
    }

    const result = templateEngine.generateFromTemplate(templateType, templateName, variables);
    const validation = templateEngine.validateTemplate(result.content);
    
    res.json({
      success: true,
      data: {
        ...result,
        validation
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Lấy danh sách templates
router.get('/templates', (req, res) => {
  try {
    const templates = templateEngine.getAvailableTemplates();
    
    res.json({
      success: true,
      data: templates
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Lấy gợi ý cho template variables
router.post('/template-suggestions', (req, res) => {
  try {
    const { templateType, templateName, topic } = req.body;
    
    const suggestions = templateEngine.generateVariableSuggestions(templateType, templateName, topic);
    
    res.json({
      success: true,
      data: suggestions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Lưu ý tưởng
router.post('/save-idea', async (req, res) => {
  try {
    const ideaData = req.body;
    const savedIdea = await storageService.saveIdea(ideaData);
    
    res.json({
      success: true,
      data: savedIdea
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Lấy tất cả ý tưởng đã lưu
router.get('/saved-ideas', async (req, res) => {
  try {
    const { topic, contentType, limit = 50 } = req.query;
    let ideas;

    if (topic) {
      ideas = await storageService.getIdeasByTopic(topic);
    } else if (contentType) {
      ideas = await storageService.getIdeasByType(contentType);
    } else {
      ideas = await storageService.getAllIdeas();
    }

    // Giới hạn số lượng kết quả
    ideas = ideas.slice(0, parseInt(limit));
    
    res.json({
      success: true,
      data: {
        ideas,
        total: ideas.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Xóa ý tưởng
router.delete('/ideas/:ideaId', async (req, res) => {
  try {
    const { ideaId } = req.params;
    const success = await storageService.deleteIdea(ideaId);
    
    if (success) {
      res.json({
        success: true,
        message: 'Đã xóa ý tưởng thành công'
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'Không tìm thấy ý tưởng'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Lấy gợi ý keywords từ topic (giữ lại cho tương thích)
router.post('/suggest-keywords', async (req, res) => {
  try {
    const { topic, contentType = 'blog' } = req.body;
    
    if (!topic) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập chủ đề'
      });
    }

    const keywords = seoAnalyzer.generateKeywords(topic, contentType);
    
    res.json({
      success: true,
      data: {
        topic,
        keywords: keywords.primary.concat(keywords.secondary).slice(0, 10),
        totalKeywords: keywords.primary.length + keywords.secondary.length,
        detailed: keywords
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const analyticsService = require('../services/analyticsService');
const contentProcessor = require('../services/contentProcessor');

// Get dashboard metrics
router.get('/dashboard', async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const metrics = await analyticsService.getDashboardMetrics(parseInt(days));
    
    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get real-time metrics
router.get('/realtime', async (req, res) => {
  try {
    const metrics = await analyticsService.getRealTimeMetrics();
    
    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Track custom event
router.post('/track', async (req, res) => {
  try {
    const { eventType, data, userId } = req.body;
    
    if (!eventType) {
      return res.status(400).json({
        success: false,
        message: 'Event type is required'
      });
    }

    const event = await analyticsService.trackEvent(eventType, {
      ...data,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    }, userId);
    
    res.json({
      success: true,
      data: event
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Generate analytics report
router.post('/report', async (req, res) => {
  try {
    const { type = 'weekly', format = 'json' } = req.body;
    
    const report = await analyticsService.generateReport(type, format);
    
    if (format === 'html') {
      res.setHeader('Content-Type', 'text/html');
      res.send(report);
    } else {
      res.json({
        success: true,
        data: report
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Content analysis endpoint
router.post('/analyze-content', async (req, res) => {
  try {
    const { content, options = {} } = req.body;
    
    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'Content is required'
      });
    }

    const analysis = await contentProcessor.processContent(content, options);
    
    // Track analysis event
    await analyticsService.trackEvent('content_analyzed', {
      contentLength: content.length,
      qualityScore: analysis.qualityScore,
      analysisType: 'full'
    });
    
    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get content insights
router.get('/content-insights', async (req, res) => {
  try {
    const { period = '7d', contentType } = req.query;
    
    // This would typically query your database for content insights
    const insights = {
      topPerformingContent: [],
      contentTypeDistribution: {},
      avgQualityScores: {},
      trendingTopics: [],
      userEngagement: {}
    };
    
    res.json({
      success: true,
      data: insights
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// A/B testing endpoint
router.post('/ab-test', async (req, res) => {
  try {
    const { testName, variant, userId, outcome } = req.body;
    
    // Track A/B test event
    await analyticsService.trackEvent('ab_test_interaction', {
      testName,
      variant,
      outcome,
      userId
    });
    
    res.json({
      success: true,
      message: 'A/B test data recorded'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// User behavior tracking
router.post('/user-behavior', async (req, res) => {
  try {
    const { action, page, duration, userId } = req.body;
    
    await analyticsService.trackEvent('user_behavior', {
      action,
      page,
      duration,
      timestamp: new Date()
    }, userId);
    
    res.json({
      success: true,
      message: 'User behavior tracked'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Performance metrics
router.get('/performance', async (req, res) => {
  try {
    const performance = {
      serverUptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      cpuUsage: process.cpuUsage(),
      responseTime: Date.now() - req.startTime,
      activeConnections: req.app.get('activeConnections') || 0
    };
    
    res.json({
      success: true,
      data: performance
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Export analytics data
router.get('/export', async (req, res) => {
  try {
    const { format = 'json', startDate, endDate } = req.query;
    
    // This would export analytics data in various formats
    const exportData = {
      exportedAt: new Date(),
      period: { startDate, endDate },
      format,
      data: {} // Your exported data here
    };
    
    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=analytics-export.csv');
      // Convert to CSV format
      res.send('CSV data here');
    } else {
      res.json({
        success: true,
        data: exportData
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
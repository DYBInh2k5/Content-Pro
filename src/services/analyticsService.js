const databaseConfig = require('../config/database');

class AnalyticsService {
  constructor() {
    this.events = [];
    this.sessionData = new Map();
  }

  async trackEvent(eventType, data, userId = 'anonymous') {
    const event = {
      type: eventType,
      data,
      userId,
      timestamp: new Date(),
      sessionId: this.getSessionId(userId),
      userAgent: data.userAgent || 'unknown',
      ip: data.ip || 'unknown'
    };

    // Store in memory for immediate access
    this.events.push(event);

    // Store in Redis for persistence
    await this.storeEventInRedis(event);

    // Update real-time metrics
    await this.updateRealTimeMetrics(event);

    return event;
  }

  async storeEventInRedis(event) {
    const redisClient = databaseConfig.getRedisClient();
    if (!redisClient) return;

    try {
      const key = `analytics:events:${event.timestamp.toISOString().split('T')[0]}`;
      await redisClient.lPush(key, JSON.stringify(event));
      await redisClient.expire(key, 86400 * 30); // Keep for 30 days
    } catch (error) {
      console.error('Error storing event in Redis:', error);
    }
  }

  async updateRealTimeMetrics(event) {
    const redisClient = databaseConfig.getRedisClient();
    if (!redisClient) return;

    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Update counters
      await redisClient.incr(`metrics:${today}:total_events`);
      await redisClient.incr(`metrics:${today}:${event.type}`);
      await redisClient.incr(`metrics:${today}:users:${event.userId}`);

      // Update hourly metrics
      const hour = new Date().getHours();
      await redisClient.incr(`metrics:${today}:hour:${hour}:${event.type}`);

      // Set expiration
      await redisClient.expire(`metrics:${today}:total_events`, 86400 * 7);
    } catch (error) {
      console.error('Error updating real-time metrics:', error);
    }
  }

  async getDashboardMetrics(days = 7) {
    const metrics = {
      overview: await this.getOverviewMetrics(days),
      contentMetrics: await this.getContentMetrics(days),
      userBehavior: await this.getUserBehaviorMetrics(days),
      performance: await this.getPerformanceMetrics(days),
      trends: await this.getTrendAnalysis(days)
    };

    return metrics;
  }

  async getOverviewMetrics(days) {
    const redisClient = databaseConfig.getRedisClient();
    const metrics = {
      totalIdeasGenerated: 0,
      totalContentCreated: 0,
      activeUsers: 0,
      avgSessionDuration: 0,
      topContentTypes: []
    };

    if (!redisClient) return metrics;

    try {
      const dates = this.getDateRange(days);
      
      for (const date of dates) {
        const totalEvents = await redisClient.get(`metrics:${date}:total_events`) || 0;
        const ideasGenerated = await redisClient.get(`metrics:${date}:idea_generated`) || 0;
        const contentCreated = await redisClient.get(`metrics:${date}:content_created`) || 0;

        metrics.totalIdeasGenerated += parseInt(ideasGenerated);
        metrics.totalContentCreated += parseInt(contentCreated);
      }

      // Get unique users
      const userKeys = await redisClient.keys(`metrics:*:users:*`);
      metrics.activeUsers = new Set(userKeys.map(key => key.split(':')[3])).size;

    } catch (error) {
      console.error('Error getting overview metrics:', error);
    }

    return metrics;
  }

  async getContentMetrics(days) {
    const metrics = {
      contentTypeDistribution: {},
      avgSeoScore: 0,
      popularTopics: [],
      templateUsage: {},
      contentQuality: {
        excellent: 0, // SEO score > 80
        good: 0,      // SEO score 60-80
        needsWork: 0  // SEO score < 60
      }
    };

    // This would typically query MongoDB for detailed content analysis
    // For now, return sample data
    metrics.contentTypeDistribution = {
      blog: 45,
      social: 35,
      email: 20
    };

    metrics.popularTopics = [
      { topic: 'marketing online', count: 25 },
      { topic: 'nấu ăn', count: 18 },
      { topic: 'du lịch', count: 15 },
      { topic: 'công nghệ', count: 12 },
      { topic: 'sức khỏe', count: 10 }
    ];

    return metrics;
  }

  async getUserBehaviorMetrics(days) {
    const metrics = {
      sessionDuration: [],
      bounceRate: 0,
      pagesPerSession: 0,
      conversionFunnel: {
        visitors: 100,
        ideaGenerated: 75,
        contentExpanded: 45,
        contentSaved: 25,
        templateUsed: 15
      },
      userJourney: []
    };

    // Sample user journey data
    metrics.userJourney = [
      { step: 'Landing', users: 100, dropoff: 0 },
      { step: 'Generate Ideas', users: 85, dropoff: 15 },
      { step: 'Expand Content', users: 60, dropoff: 25 },
      { step: 'Use Templates', users: 40, dropoff: 20 },
      { step: 'Save Content', users: 30, dropoff: 10 }
    ];

    return metrics;
  }

  async getPerformanceMetrics(days) {
    const metrics = {
      avgResponseTime: 0,
      errorRate: 0,
      apiUsage: {},
      cacheHitRate: 0,
      systemHealth: {
        cpu: 0,
        memory: 0,
        disk: 0
      }
    };

    // Get performance data from Redis
    const redisClient = databaseConfig.getRedisClient();
    if (redisClient) {
      try {
        const cacheHits = await redisClient.get('performance:cache_hits') || 0;
        const cacheMisses = await redisClient.get('performance:cache_misses') || 0;
        const total = parseInt(cacheHits) + parseInt(cacheMisses);
        
        metrics.cacheHitRate = total > 0 ? (parseInt(cacheHits) / total * 100) : 0;
      } catch (error) {
        console.error('Error getting performance metrics:', error);
      }
    }

    return metrics;
  }

  async getTrendAnalysis(days) {
    const trends = {
      dailyActivity: [],
      hourlyPattern: [],
      contentTypeGrowth: {},
      seasonalTrends: [],
      predictions: {}
    };

    // Generate sample trend data
    const dates = this.getDateRange(days);
    trends.dailyActivity = dates.map(date => ({
      date,
      ideas: Math.floor(Math.random() * 50) + 10,
      users: Math.floor(Math.random() * 30) + 5,
      content: Math.floor(Math.random() * 25) + 5
    }));

    // Hourly pattern (24 hours)
    trends.hourlyPattern = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      activity: Math.floor(Math.random() * 20) + (hour >= 9 && hour <= 17 ? 20 : 5)
    }));

    return trends;
  }

  async generateReport(type = 'weekly', format = 'json') {
    const days = type === 'daily' ? 1 : type === 'weekly' ? 7 : 30;
    const metrics = await this.getDashboardMetrics(days);

    const report = {
      type,
      period: {
        from: new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString(),
        to: new Date().toISOString()
      },
      summary: {
        totalIdeas: metrics.overview.totalIdeasGenerated,
        totalContent: metrics.overview.totalContentCreated,
        activeUsers: metrics.overview.activeUsers,
        avgSeoScore: metrics.contentMetrics.avgSeoScore
      },
      insights: this.generateInsights(metrics),
      recommendations: this.generateRecommendations(metrics),
      data: metrics
    };

    if (format === 'html') {
      return this.generateHTMLReport(report);
    }

    return report;
  }

  generateInsights(metrics) {
    const insights = [];

    // Content type insights
    const contentTypes = metrics.contentMetrics.contentTypeDistribution;
    const mostPopular = Object.keys(contentTypes).reduce((a, b) => 
      contentTypes[a] > contentTypes[b] ? a : b
    );
    insights.push(`Blog posts là loại content phổ biến nhất với ${contentTypes[mostPopular]}% tổng số`);

    // User behavior insights
    if (metrics.userBehavior.conversionFunnel.contentSaved < 30) {
      insights.push('Tỷ lệ lưu content thấp, cần cải thiện UX cho tính năng lưu trữ');
    }

    // Performance insights
    if (metrics.performance.cacheHitRate > 80) {
      insights.push('Hệ thống cache hoạt động hiệu quả với tỷ lệ hit cao');
    }

    return insights;
  }

  generateRecommendations(metrics) {
    const recommendations = [];

    // Content recommendations
    if (metrics.contentMetrics.avgSeoScore < 70) {
      recommendations.push({
        type: 'content',
        priority: 'high',
        title: 'Cải thiện chất lượng SEO',
        description: 'Điểm SEO trung bình thấp, cần tối ưu thuật toán phân tích SEO'
      });
    }

    // User experience recommendations
    const bounceRate = metrics.userBehavior.bounceRate;
    if (bounceRate > 60) {
      recommendations.push({
        type: 'ux',
        priority: 'medium',
        title: 'Giảm bounce rate',
        description: 'Tỷ lệ thoát cao, cần cải thiện onboarding và UX'
      });
    }

    return recommendations;
  }

  generateHTMLReport(report) {
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Content Analytics Report</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { background: #007bff; color: white; padding: 20px; border-radius: 5px; }
            .metric { background: #f8f9fa; padding: 15px; margin: 10px 0; border-radius: 5px; }
            .insight { background: #d4edda; padding: 10px; margin: 5px 0; border-radius: 3px; }
            .recommendation { background: #fff3cd; padding: 10px; margin: 5px 0; border-radius: 3px; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>Content Analytics Report</h1>
            <p>Period: ${report.period.from} to ${report.period.to}</p>
        </div>
        
        <div class="metric">
            <h3>Summary</h3>
            <p>Total Ideas: ${report.summary.totalIdeas}</p>
            <p>Total Content: ${report.summary.totalContent}</p>
            <p>Active Users: ${report.summary.activeUsers}</p>
        </div>
        
        <div>
            <h3>Insights</h3>
            ${report.insights.map(insight => `<div class="insight">${insight}</div>`).join('')}
        </div>
        
        <div>
            <h3>Recommendations</h3>
            ${report.recommendations.map(rec => `
                <div class="recommendation">
                    <strong>${rec.title}</strong> (${rec.priority})<br>
                    ${rec.description}
                </div>
            `).join('')}
        </div>
    </body>
    </html>
    `;
  }

  getSessionId(userId) {
    if (!this.sessionData.has(userId)) {
      this.sessionData.set(userId, {
        id: this.generateSessionId(),
        startTime: new Date(),
        lastActivity: new Date()
      });
    }
    
    const session = this.sessionData.get(userId);
    session.lastActivity = new Date();
    return session.id;
  }

  generateSessionId() {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  getDateRange(days) {
    const dates = [];
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      dates.push(date.toISOString().split('T')[0]);
    }
    return dates.reverse();
  }

  // Real-time metrics for WebSocket
  async getRealTimeMetrics() {
    const redisClient = databaseConfig.getRedisClient();
    const today = new Date().toISOString().split('T')[0];
    
    const metrics = {
      activeUsers: this.sessionData.size,
      todayEvents: 0,
      recentActivity: this.events.slice(-10),
      systemStatus: 'healthy'
    };

    if (redisClient) {
      try {
        metrics.todayEvents = await redisClient.get(`metrics:${today}:total_events`) || 0;
      } catch (error) {
        console.error('Error getting real-time metrics:', error);
      }
    }

    return metrics;
  }
}

module.exports = new AnalyticsService();
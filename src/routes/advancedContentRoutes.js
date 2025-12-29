const express = require('express');
const router = express.Router();
const contentOptimizer = require('../services/contentOptimizer');
const aiService = require('../services/aiService');
const contentProcessor = require('../services/contentProcessor');
const analyticsService = require('../services/analyticsService');

// Content optimization endpoint
router.post('/optimize', async (req, res) => {
    try {
        const { 
            content, 
            strategies = ['seo', 'readability', 'engagement'],
            targetAudience = 'general',
            contentType = 'blog',
            keywords = [],
            tone = 'professional'
        } = req.body;

        if (!content) {
            return res.status(400).json({
                success: false,
                message: 'Content is required for optimization'
            });
        }

        // Track optimization request
        await analyticsService.trackEvent('content_optimization_started', {
            contentLength: content.length,
            strategies,
            contentType
        });

        const optimization = await contentOptimizer.optimizeContent(content, {
            strategies,
            targetAudience,
            contentType,
            keywords,
            tone
        });

        // Track completion
        await analyticsService.trackEvent('content_optimization_completed', {
            optimizationScore: optimization.optimizationScore,
            improvementsCount: Object.keys(optimization.improvements).length
        });

        res.json({
            success: true,
            data: optimization
        });

    } catch (error) {
        console.error('Content optimization error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Bulk content generation
router.post('/bulk-generate', async (req, res) => {
    try {
        const { 
            topics = [],
            contentType = 'blog',
            count = 1,
            template = null,
            options = {}
        } = req.body;

        if (topics.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'At least one topic is required'
            });
        }

        const results = [];
        const errors = [];

        for (const topic of topics) {
            try {
                // Generate multiple ideas for each topic
                const prompts = Array(count).fill(null).map((_, index) => 
                    `Tạo ý tưởng ${contentType} số ${index + 1} về chủ đề "${topic}". 
                     Bao gồm tiêu đề, mô tả ngắn và outline chính.`
                );

                const bulkResults = await aiService.generateBulkContent(prompts, {
                    temperature: 0.8,
                    cachePrefix: `bulk_${topic}_${contentType}`
                });

                const topicResults = bulkResults
                    .filter(result => result.success)
                    .map(result => ({
                        topic,
                        content: result.data.content,
                        provider: result.data.provider,
                        generatedAt: new Date().toISOString()
                    }));

                results.push(...topicResults);

                // Track failed generations
                const failedCount = bulkResults.filter(result => !result.success).length;
                if (failedCount > 0) {
                    errors.push({
                        topic,
                        failedCount,
                        errors: bulkResults.filter(result => !result.success).map(r => r.error)
                    });
                }

            } catch (error) {
                errors.push({
                    topic,
                    error: error.message
                });
            }
        }

        // Track bulk generation
        await analyticsService.trackEvent('bulk_content_generated', {
            topicsCount: topics.length,
            successfulResults: results.length,
            failedResults: errors.length,
            contentType
        });

        res.json({
            success: true,
            data: {
                results,
                errors,
                summary: {
                    totalRequested: topics.length * count,
                    successful: results.length,
                    failed: errors.length,
                    successRate: (results.length / (topics.length * count)) * 100
                }
            }
        });

    } catch (error) {
        console.error('Bulk generation error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Content variations generator
router.post('/generate-variations', async (req, res) => {
    try {
        const { content, count = 3, variationType = 'tone' } = req.body;

        if (!content) {
            return res.status(400).json({
                success: false,
                message: 'Content is required for generating variations'
            });
        }

        const variations = await aiService.generateContentVariations(content, count);

        // Track variation generation
        await analyticsService.trackEvent('content_variations_generated', {
            originalLength: content.length,
            variationsCount: variations.length,
            variationType
        });

        res.json({
            success: true,
            data: {
                originalContent: content,
                variations,
                generatedAt: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Content variations error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Advanced content analysis
router.post('/advanced-analysis', async (req, res) => {
    try {
        const { content, analysisType = 'comprehensive', options = {} } = req.body;

        if (!content) {
            return res.status(400).json({
                success: false,
                message: 'Content is required for analysis'
            });
        }

        let analysis;

        switch (analysisType) {
            case 'comprehensive':
                analysis = await contentProcessor.processContent(content, {
                    includeNLP: true,
                    includeSEO: true,
                    includeReadability: true,
                    includeEngagement: true,
                    ...options
                });
                break;

            case 'sentiment':
                analysis = await aiService.analyzeContentSentiment(content);
                break;

            case 'competitive':
                analysis = await this.performCompetitiveAnalysis(content, options);
                break;

            case 'trend':
                analysis = await this.analyzeTrends(content, options);
                break;

            default:
                analysis = await contentProcessor.processContent(content, options);
        }

        // Track analysis
        await analyticsService.trackEvent('advanced_content_analysis', {
            contentLength: content.length,
            analysisType,
            qualityScore: analysis.qualityScore || 0
        });

        res.json({
            success: true,
            data: {
                analysis,
                analysisType,
                analyzedAt: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Advanced analysis error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Content scheduling and automation
router.post('/schedule-content', async (req, res) => {
    try {
        const { 
            content,
            scheduleDate,
            platforms = [],
            contentType = 'social',
            autoOptimize = true
        } = req.body;

        if (!content || !scheduleDate) {
            return res.status(400).json({
                success: false,
                message: 'Content and schedule date are required'
            });
        }

        // Validate schedule date
        const scheduledDate = new Date(scheduleDate);
        if (scheduledDate <= new Date()) {
            return res.status(400).json({
                success: false,
                message: 'Schedule date must be in the future'
            });
        }

        // Auto-optimize if requested
        let finalContent = content;
        let optimizationResults = null;

        if (autoOptimize) {
            const optimization = await contentOptimizer.optimizeContent(content, {
                strategies: ['engagement', 'social'],
                contentType
            });
            finalContent = optimization.optimizedContent;
            optimizationResults = optimization.improvements;
        }

        // Create schedule entry (in a real app, this would be stored in database)
        const scheduleEntry = {
            id: Date.now().toString(),
            content: finalContent,
            originalContent: content,
            scheduleDate: scheduledDate.toISOString(),
            platforms,
            contentType,
            status: 'scheduled',
            optimizationResults,
            createdAt: new Date().toISOString()
        };

        // Track scheduling
        await analyticsService.trackEvent('content_scheduled', {
            contentType,
            platforms: platforms.length,
            scheduledFor: scheduledDate.toISOString(),
            autoOptimized: autoOptimize
        });

        res.json({
            success: true,
            data: scheduleEntry
        });

    } catch (error) {
        console.error('Content scheduling error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// AI writing assistant
router.post('/writing-assistant', async (req, res) => {
    try {
        const { 
            prompt,
            assistanceType = 'continue',
            context = '',
            tone = 'professional',
            length = 'medium'
        } = req.body;

        if (!prompt) {
            return res.status(400).json({
                success: false,
                message: 'Prompt is required'
            });
        }

        let aiPrompt;
        const lengthGuide = {
            short: '100-200 từ',
            medium: '200-400 từ',
            long: '400-800 từ'
        };

        switch (assistanceType) {
            case 'continue':
                aiPrompt = `Tiếp tục viết nội dung sau với tone ${tone}, độ dài ${lengthGuide[length]}:

${context}

${prompt}

Yêu cầu: Viết tiếp một cách tự nhiên, giữ nguyên phong cách và ý tưởng chính.`;
                break;

            case 'rewrite':
                aiPrompt = `Viết lại đoạn văn sau với tone ${tone}:

${prompt}

Yêu cầu: Giữ nguyên ý nghĩa nhưng thay đổi cách diễn đạt, cải thiện chất lượng.`;
                break;

            case 'expand':
                aiPrompt = `Mở rộng ý tưởng sau thành đoạn văn ${lengthGuide[length]} với tone ${tone}:

${prompt}

Context: ${context}

Yêu cầu: Phát triển chi tiết, thêm ví dụ và giải thích cụ thể.`;
                break;

            case 'summarize':
                aiPrompt = `Tóm tắt nội dung sau thành ${lengthGuide[length]}:

${prompt}

Yêu cầu: Giữ lại những điểm chính, loại bỏ thông tin không cần thiết.`;
                break;

            default:
                aiPrompt = prompt;
        }

        const result = await aiService.generateContent(aiPrompt, {
            temperature: 0.7,
            cacheKey: `assistant_${assistanceType}_${this.hashString(prompt)}`
        });

        // Track writing assistance
        await analyticsService.trackEvent('writing_assistance_used', {
            assistanceType,
            promptLength: prompt.length,
            tone,
            length
        });

        res.json({
            success: true,
            data: {
                originalPrompt: prompt,
                assistanceType,
                result: result.content,
                provider: result.provider,
                generatedAt: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Writing assistant error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Content performance prediction
router.post('/predict-performance', async (req, res) => {
    try {
        const { content, contentType = 'blog', targetAudience = 'general' } = req.body;

        if (!content) {
            return res.status(400).json({
                success: false,
                message: 'Content is required for performance prediction'
            });
        }

        // Analyze content
        const analysis = await contentProcessor.processContent(content, {
            includeNLP: true,
            includeSEO: true,
            includeReadability: true,
            includeEngagement: true
        });

        // Generate performance prediction based on analysis
        const prediction = this.generatePerformancePrediction(analysis, contentType, targetAudience);

        // Track prediction request
        await analyticsService.trackEvent('performance_prediction', {
            contentType,
            targetAudience,
            predictedScore: prediction.overallScore
        });

        res.json({
            success: true,
            data: {
                content: content.substring(0, 200) + '...',
                analysis,
                prediction,
                predictedAt: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Performance prediction error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Helper methods
router.performCompetitiveAnalysis = async function(content, options) {
    // Placeholder for competitive analysis
    return {
        competitiveScore: Math.floor(Math.random() * 40) + 60,
        strengths: ['Unique perspective', 'Good structure'],
        weaknesses: ['Could be more detailed', 'Missing examples'],
        recommendations: ['Add more data', 'Include case studies']
    };
};

router.analyzeTrends = async function(content, options) {
    // Placeholder for trend analysis
    return {
        trendScore: Math.floor(Math.random() * 30) + 70,
        trendingTopics: ['AI', 'Automation', 'Digital Marketing'],
        seasonality: 'High interest in Q4',
        recommendations: ['Focus on trending keywords', 'Time publication for peak interest']
    };
};

router.generatePerformancePrediction = function(analysis, contentType, targetAudience) {
    const weights = {
        seo: 0.3,
        readability: 0.25,
        engagement: 0.25,
        length: 0.2
    };

    let score = 0;

    // SEO score contribution
    if (analysis.seo) {
        score += (analysis.seo.score / 100) * weights.seo * 100;
    }

    // Readability contribution
    if (analysis.readability) {
        const readabilityScore = Math.min(analysis.readability.fleschScore, 100);
        score += (readabilityScore / 100) * weights.readability * 100;
    }

    // Engagement contribution
    if (analysis.engagement) {
        score += (analysis.engagement.score / 100) * weights.engagement * 100;
    }

    // Length contribution
    const idealLength = contentType === 'blog' ? 800 : contentType === 'social' ? 150 : 300;
    const lengthScore = Math.min(analysis.wordCount / idealLength, 1) * 100;
    score += (lengthScore / 100) * weights.length * 100;

    const overallScore = Math.round(score);

    return {
        overallScore,
        breakdown: {
            seo: analysis.seo?.score || 0,
            readability: Math.min(analysis.readability?.fleschScore || 0, 100),
            engagement: analysis.engagement?.score || 0,
            length: lengthScore
        },
        predictions: {
            views: this.predictViews(overallScore, contentType),
            shares: this.predictShares(overallScore, contentType),
            engagement: this.predictEngagement(overallScore, contentType)
        },
        recommendations: this.generatePerformanceRecommendations(analysis, overallScore)
    };
};

router.predictViews = function(score, contentType) {
    const baseViews = {
        blog: 500,
        social: 200,
        email: 100
    };

    const multiplier = (score / 100) * 2;
    return Math.round(baseViews[contentType] * multiplier);
};

router.predictShares = function(score, contentType) {
    const baseShares = {
        blog: 25,
        social: 50,
        email: 5
    };

    const multiplier = (score / 100) * 3;
    return Math.round(baseShares[contentType] * multiplier);
};

router.predictEngagement = function(score, contentType) {
    const baseEngagement = {
        blog: 15,
        social: 30,
        email: 8
    };

    const multiplier = (score / 100) * 2.5;
    return Math.round(baseEngagement[contentType] * multiplier);
};

router.generatePerformanceRecommendations = function(analysis, score) {
    const recommendations = [];

    if (score < 60) {
        recommendations.push('Cần cải thiện tổng thể chất lượng content');
    }

    if (analysis.seo && analysis.seo.score < 70) {
        recommendations.push('Tối ưu SEO để tăng khả năng tìm thấy');
    }

    if (analysis.readability && analysis.readability.readabilityLevel === 'difficult') {
        recommendations.push('Đơn giản hóa ngôn ngữ để dễ đọc hơn');
    }

    if (analysis.engagement && analysis.engagement.score < 50) {
        recommendations.push('Thêm yếu tố tương tác để tăng engagement');
    }

    if (analysis.wordCount < 300) {
        recommendations.push('Mở rộng nội dung để cung cấp giá trị hơn');
    }

    return recommendations;
};

router.hashString = function(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
};

module.exports = router;
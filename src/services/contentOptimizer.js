const aiService = require('./aiService');
const contentProcessor = require('./contentProcessor');
const seoAnalyzer = require('./seoAnalyzer');

class ContentOptimizer {
    constructor() {
        this.optimizationStrategies = {
            seo: this.optimizeForSEO.bind(this),
            readability: this.optimizeForReadability.bind(this),
            engagement: this.optimizeForEngagement.bind(this),
            conversion: this.optimizeForConversion.bind(this),
            social: this.optimizeForSocial.bind(this),
            mobile: this.optimizeForMobile.bind(this)
        };
    }

    async optimizeContent(content, options = {}) {
        const {
            strategies = ['seo', 'readability', 'engagement'],
            targetAudience = 'general',
            contentType = 'blog',
            keywords = [],
            tone = 'professional',
            language = 'vi'
        } = options;

        try {
            // Analyze current content
            const analysis = await contentProcessor.processContent(content, {
                includeNLP: true,
                includeSEO: true,
                includeReadability: true,
                includeEngagement: true,
                targetKeywords: keywords
            });

            // Apply optimization strategies
            let optimizedContent = content;
            const optimizationResults = {};

            for (const strategy of strategies) {
                if (this.optimizationStrategies[strategy]) {
                    const result = await this.optimizationStrategies[strategy](
                        optimizedContent, 
                        analysis, 
                        { targetAudience, contentType, keywords, tone, language }
                    );
                    
                    optimizedContent = result.content;
                    optimizationResults[strategy] = result.improvements;
                }
            }

            // Final analysis
            const finalAnalysis = await contentProcessor.processContent(optimizedContent, {
                includeNLP: true,
                includeSEO: true,
                includeReadability: true,
                includeEngagement: true,
                targetKeywords: keywords
            });

            return {
                originalContent: content,
                optimizedContent,
                improvements: optimizationResults,
                beforeAnalysis: analysis,
                afterAnalysis: finalAnalysis,
                optimizationScore: this.calculateOptimizationScore(analysis, finalAnalysis),
                suggestions: await this.generateAdditionalSuggestions(optimizedContent, finalAnalysis)
            };

        } catch (error) {
            console.error('Content optimization error:', error);
            throw new Error('Không thể tối ưu content: ' + error.message);
        }
    }

    async optimizeForSEO(content, analysis, options) {
        const { keywords, contentType } = options;
        const improvements = [];

        let optimizedContent = content;

        // Optimize title and headings
        if (keywords.length > 0) {
            const titleOptimization = await this.optimizeTitle(content, keywords[0]);
            if (titleOptimization.improved) {
                optimizedContent = titleOptimization.content;
                improvements.push('Tối ưu tiêu đề với từ khóa chính');
            }
        }

        // Optimize keyword density
        const keywordOptimization = await this.optimizeKeywordDensity(optimizedContent, keywords);
        if (keywordOptimization.improved) {
            optimizedContent = keywordOptimization.content;
            improvements.push('Cải thiện mật độ từ khóa');
        }

        // Add meta description
        const metaDescription = seoAnalyzer.generateMetaDescription(optimizedContent);
        improvements.push('Tạo meta description tối ưu');

        // Optimize heading structure
        const headingOptimization = await this.optimizeHeadingStructure(optimizedContent, keywords);
        if (headingOptimization.improved) {
            optimizedContent = headingOptimization.content;
            improvements.push('Cải thiện cấu trúc heading');
        }

        return {
            content: optimizedContent,
            improvements,
            metaDescription
        };
    }

    async optimizeForReadability(content, analysis, options) {
        const improvements = [];
        let optimizedContent = content;

        // Simplify complex sentences
        if (analysis.readability && analysis.readability.avgWordsPerSentence > 20) {
            const simplification = await this.simplifySentences(optimizedContent);
            if (simplification.improved) {
                optimizedContent = simplification.content;
                improvements.push('Chia nhỏ câu dài để dễ đọc hơn');
            }
        }

        // Improve paragraph structure
        const paragraphOptimization = await this.optimizeParagraphs(optimizedContent);
        if (paragraphOptimization.improved) {
            optimizedContent = paragraphOptimization.content;
            improvements.push('Cải thiện cấu trúc đoạn văn');
        }

        // Add transition words
        const transitionOptimization = await this.addTransitionWords(optimizedContent);
        if (transitionOptimization.improved) {
            optimizedContent = transitionOptimization.content;
            improvements.push('Thêm từ nối để tăng tính liên kết');
        }

        // Improve vocabulary
        const vocabularyOptimization = await this.improveVocabulary(optimizedContent, options.targetAudience);
        if (vocabularyOptimization.improved) {
            optimizedContent = vocabularyOptimization.content;
            improvements.push('Cải thiện từ vựng phù hợp với đối tượng');
        }

        return {
            content: optimizedContent,
            improvements
        };
    }

    async optimizeForEngagement(content, analysis, options) {
        const improvements = [];
        let optimizedContent = content;

        // Add engaging introduction
        const introOptimization = await this.optimizeIntroduction(optimizedContent);
        if (introOptimization.improved) {
            optimizedContent = introOptimization.content;
            improvements.push('Cải thiện phần mở bài hấp dẫn');
        }

        // Add call-to-actions
        const ctaOptimization = await this.addCallToActions(optimizedContent, options.contentType);
        if (ctaOptimization.improved) {
            optimizedContent = ctaOptimization.content;
            improvements.push('Thêm call-to-action hiệu quả');
        }

        // Add questions and interactive elements
        const interactiveOptimization = await this.addInteractiveElements(optimizedContent);
        if (interactiveOptimization.improved) {
            optimizedContent = interactiveOptimization.content;
            improvements.push('Thêm câu hỏi và yếu tố tương tác');
        }

        // Improve storytelling
        const storyOptimization = await this.improveStorytelling(optimizedContent);
        if (storyOptimization.improved) {
            optimizedContent = storyOptimization.content;
            improvements.push('Cải thiện kỹ thuật kể chuyện');
        }

        return {
            content: optimizedContent,
            improvements
        };
    }

    async optimizeForConversion(content, analysis, options) {
        const improvements = [];
        let optimizedContent = content;

        // Add urgency and scarcity
        const urgencyOptimization = await this.addUrgencyElements(optimizedContent);
        if (urgencyOptimization.improved) {
            optimizedContent = urgencyOptimization.content;
            improvements.push('Thêm yếu tố khẩn cấp và khan hiếm');
        }

        // Optimize value proposition
        const valueOptimization = await this.optimizeValueProposition(optimizedContent);
        if (valueOptimization.improved) {
            optimizedContent = valueOptimization.content;
            improvements.push('Tối ưu đề xuất giá trị');
        }

        // Add social proof
        const socialProofOptimization = await this.addSocialProof(optimizedContent);
        if (socialProofOptimization.improved) {
            optimizedContent = socialProofOptimization.content;
            improvements.push('Thêm bằng chứng xã hội');
        }

        // Optimize CTA placement
        const ctaPlacementOptimization = await this.optimizeCTAPlacement(optimizedContent);
        if (ctaPlacementOptimization.improved) {
            optimizedContent = ctaPlacementOptimization.content;
            improvements.push('Tối ưu vị trí call-to-action');
        }

        return {
            content: optimizedContent,
            improvements
        };
    }

    async optimizeForSocial(content, analysis, options) {
        const improvements = [];
        let optimizedContent = content;

        // Optimize for shareability
        const shareOptimization = await this.optimizeForSharing(optimizedContent);
        if (shareOptimization.improved) {
            optimizedContent = shareOptimization.content;
            improvements.push('Tối ưu khả năng chia sẻ');
        }

        // Add hashtag suggestions
        const hashtagSuggestions = await this.generateHashtags(optimizedContent, options.keywords);
        improvements.push('Tạo hashtag phù hợp');

        // Optimize for different platforms
        const platformOptimization = await this.optimizeForPlatforms(optimizedContent);
        improvements.push('Tối ưu cho các nền tảng mạng xã hội');

        return {
            content: optimizedContent,
            improvements,
            hashtags: hashtagSuggestions,
            platformVersions: platformOptimization
        };
    }

    async optimizeForMobile(content, analysis, options) {
        const improvements = [];
        let optimizedContent = content;

        // Optimize paragraph length for mobile
        const mobileParaOptimization = await this.optimizeForMobileParagraphs(optimizedContent);
        if (mobileParaOptimization.improved) {
            optimizedContent = mobileParaOptimization.content;
            improvements.push('Tối ưu độ dài đoạn văn cho mobile');
        }

        // Add mobile-friendly formatting
        const mobileFormatOptimization = await this.addMobileFriendlyFormatting(optimizedContent);
        if (mobileFormatOptimization.improved) {
            optimizedContent = mobileFormatOptimization.content;
            improvements.push('Thêm định dạng thân thiện với mobile');
        }

        return {
            content: optimizedContent,
            improvements
        };
    }

    // Helper methods for specific optimizations
    async optimizeTitle(content, primaryKeyword) {
        const prompt = `Tối ưu tiêu đề sau để bao gồm từ khóa "${primaryKeyword}" một cách tự nhiên và hấp dẫn:

Nội dung: ${content.substring(0, 500)}...

Yêu cầu:
- Bao gồm từ khóa chính
- Độ dài 50-60 ký tự
- Hấp dẫn và clickable
- Phù hợp với nội dung

Trả về JSON với format: {"title": "tiêu đề mới", "improved": true/false}`;

        try {
            const result = await aiService.generateContent(prompt, {
                temperature: 0.7,
                cacheKey: `title_opt_${this.hashString(content + primaryKeyword)}`
            });

            const optimization = JSON.parse(result.content);
            
            if (optimization.improved) {
                const titleRegex = /^#\s+(.+)$/m;
                const newContent = content.replace(titleRegex, `# ${optimization.title}`);
                return { content: newContent, improved: true };
            }

            return { content, improved: false };
        } catch (error) {
            console.error('Title optimization error:', error);
            return { content, improved: false };
        }
    }

    async optimizeKeywordDensity(content, keywords) {
        if (keywords.length === 0) return { content, improved: false };

        const prompt = `Tối ưu mật độ từ khóa trong nội dung sau để đạt 1-3% cho từ khóa chính và 0.5-1% cho từ khóa phụ:

Từ khóa chính: ${keywords[0]}
Từ khóa phụ: ${keywords.slice(1, 3).join(', ')}

Nội dung: ${content}

Yêu cầu:
- Thêm từ khóa một cách tự nhiên
- Không làm mất tính tự nhiên của văn bản
- Sử dụng từ đồng nghĩa và biến thể
- Giữ nguyên ý nghĩa gốc

Trả về nội dung đã tối ưu:`;

        try {
            const result = await aiService.generateContent(prompt, {
                temperature: 0.5,
                cacheKey: `keyword_opt_${this.hashString(content + keywords.join(''))}`
            });

            return { content: result.content, improved: true };
        } catch (error) {
            console.error('Keyword density optimization error:', error);
            return { content, improved: false };
        }
    }

    async simplifySentences(content) {
        const prompt = `Đơn giản hóa các câu phức tạp trong nội dung sau để dễ đọc hơn:

${content}

Yêu cầu:
- Chia câu dài thành câu ngắn hơn
- Sử dụng từ ngữ đơn giản
- Giữ nguyên ý nghĩa
- Cải thiện khả năng đọc hiểu

Trả về nội dung đã cải thiện:`;

        try {
            const result = await aiService.generateContent(prompt, {
                temperature: 0.3,
                cacheKey: `simplify_${this.hashString(content)}`
            });

            return { content: result.content, improved: true };
        } catch (error) {
            console.error('Sentence simplification error:', error);
            return { content, improved: false };
        }
    }

    async addCallToActions(content, contentType) {
        const ctaTemplates = {
            blog: ['Hãy chia sẻ bài viết này nếu bạn thấy hữu ích!', 'Bạn có kinh nghiệm gì về chủ đề này? Chia sẻ trong comment!'],
            social: ['Tag bạn bè để cùng thảo luận!', 'Save post này để đọc lại sau!'],
            email: ['Click để tìm hiểu thêm', 'Đăng ký ngay để không bỏ lỡ!']
        };

        const prompt = `Thêm call-to-action phù hợp vào nội dung sau:

${content}

Loại content: ${contentType}
Gợi ý CTA: ${ctaTemplates[contentType]?.join(', ') || 'Hành động phù hợp'}

Yêu cầu:
- Thêm CTA tự nhiên vào nội dung
- Phù hợp với ngữ cảnh
- Khuyến khích tương tác
- Không quá aggressive

Trả về nội dung đã thêm CTA:`;

        try {
            const result = await aiService.generateContent(prompt, {
                temperature: 0.6,
                cacheKey: `cta_${this.hashString(content + contentType)}`
            });

            return { content: result.content, improved: true };
        } catch (error) {
            console.error('CTA optimization error:', error);
            return { content, improved: false };
        }
    }

    async generateHashtags(content, keywords) {
        const prompt = `Tạo hashtag phù hợp cho nội dung sau:

${content.substring(0, 500)}...

Từ khóa: ${keywords.join(', ')}

Yêu cầu:
- 5-10 hashtag
- Phù hợp với nội dung
- Bao gồm hashtag phổ biến và niche
- Định dạng tiếng Việt không dấu

Trả về JSON array: ["hashtag1", "hashtag2", ...]`;

        try {
            const result = await aiService.generateContent(prompt, {
                temperature: 0.7,
                cacheKey: `hashtags_${this.hashString(content + keywords.join(''))}`
            });

            return JSON.parse(result.content);
        } catch (error) {
            console.error('Hashtag generation error:', error);
            return keywords.map(k => k.replace(/\s+/g, '').toLowerCase());
        }
    }

    calculateOptimizationScore(beforeAnalysis, afterAnalysis) {
        let score = 0;
        let maxScore = 0;

        // SEO score improvement
        if (beforeAnalysis.seo && afterAnalysis.seo) {
            const seoImprovement = afterAnalysis.seo.score - beforeAnalysis.seo.score;
            score += Math.max(0, seoImprovement);
            maxScore += 20;
        }

        // Readability improvement
        if (beforeAnalysis.readability && afterAnalysis.readability) {
            const readabilityImprovement = afterAnalysis.readability.fleschScore - beforeAnalysis.readability.fleschScore;
            score += Math.max(0, readabilityImprovement / 5);
            maxScore += 20;
        }

        // Engagement improvement
        if (beforeAnalysis.engagement && afterAnalysis.engagement) {
            const engagementImprovement = afterAnalysis.engagement.score - beforeAnalysis.engagement.score;
            score += Math.max(0, engagementImprovement / 5);
            maxScore += 20;
        }

        // Word count improvement
        const wordCountImprovement = afterAnalysis.wordCount - beforeAnalysis.wordCount;
        if (wordCountImprovement > 0 && beforeAnalysis.wordCount < 300) {
            score += Math.min(10, wordCountImprovement / 10);
        }
        maxScore += 10;

        return maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    }

    async generateAdditionalSuggestions(content, analysis) {
        const suggestions = [];

        // Content length suggestions
        if (analysis.wordCount < 300) {
            suggestions.push({
                type: 'length',
                priority: 'high',
                message: 'Nội dung quá ngắn, nên mở rộng thêm ít nhất 100 từ',
                action: 'expand_content'
            });
        }

        // SEO suggestions
        if (analysis.seo && analysis.seo.score < 70) {
            suggestions.push({
                type: 'seo',
                priority: 'medium',
                message: 'Cần cải thiện SEO score bằng cách thêm từ khóa và tối ưu cấu trúc',
                action: 'optimize_seo'
            });
        }

        // Readability suggestions
        if (analysis.readability && analysis.readability.readabilityLevel === 'difficult') {
            suggestions.push({
                type: 'readability',
                priority: 'medium',
                message: 'Nội dung khó đọc, nên đơn giản hóa ngôn ngữ',
                action: 'simplify_language'
            });
        }

        // Engagement suggestions
        if (analysis.engagement && analysis.engagement.score < 50) {
            suggestions.push({
                type: 'engagement',
                priority: 'low',
                message: 'Thêm câu hỏi và call-to-action để tăng tương tác',
                action: 'add_interactive_elements'
            });
        }

        return suggestions;
    }

    // Placeholder methods for additional optimizations
    async optimizeHeadingStructure(content, keywords) {
        // Implementation for heading structure optimization
        return { content, improved: false };
    }

    async optimizeParagraphs(content) {
        // Implementation for paragraph optimization
        return { content, improved: false };
    }

    async addTransitionWords(content) {
        // Implementation for adding transition words
        return { content, improved: false };
    }

    async improveVocabulary(content, targetAudience) {
        // Implementation for vocabulary improvement
        return { content, improved: false };
    }

    async optimizeIntroduction(content) {
        // Implementation for introduction optimization
        return { content, improved: false };
    }

    async addInteractiveElements(content) {
        // Implementation for adding interactive elements
        return { content, improved: false };
    }

    async improveStorytelling(content) {
        // Implementation for storytelling improvement
        return { content, improved: false };
    }

    async addUrgencyElements(content) {
        // Implementation for adding urgency elements
        return { content, improved: false };
    }

    async optimizeValueProposition(content) {
        // Implementation for value proposition optimization
        return { content, improved: false };
    }

    async addSocialProof(content) {
        // Implementation for adding social proof
        return { content, improved: false };
    }

    async optimizeCTAPlacement(content) {
        // Implementation for CTA placement optimization
        return { content, improved: false };
    }

    async optimizeForSharing(content) {
        // Implementation for shareability optimization
        return { content, improved: false };
    }

    async optimizeForPlatforms(content) {
        // Implementation for platform-specific optimization
        return {
            facebook: content,
            instagram: content,
            twitter: content,
            linkedin: content
        };
    }

    async optimizeForMobileParagraphs(content) {
        // Implementation for mobile paragraph optimization
        return { content, improved: false };
    }

    async addMobileFriendlyFormatting(content) {
        // Implementation for mobile-friendly formatting
        return { content, improved: false };
    }

    hashString(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(36);
    }
}

module.exports = new ContentOptimizer();
// Advanced Content Optimizer UI
class ContentOptimizerUI {
    constructor() {
        this.currentContent = '';
        this.optimizationResults = null;
        this.init();
    }

    init() {
        this.createOptimizerTab();
        this.setupEventListeners();
        this.createOptimizationModal();
    }

    createOptimizerTab() {
        // Add optimizer tab to main navigation
        const tabsContainer = document.getElementById('mainTabs');
        if (tabsContainer) {
            const optimizerTab = document.createElement('li');
            optimizerTab.className = 'nav-item';
            optimizerTab.innerHTML = `
                <button class="nav-link" id="optimizer-tab" data-bs-toggle="tab" data-bs-target="#optimizer" type="button">
                    <i class="fas fa-magic me-2"></i>Content Optimizer
                </button>
            `;
            tabsContainer.appendChild(optimizerTab);
        }

        // Add optimizer tab content
        const tabContent = document.getElementById('mainTabContent');
        if (tabContent) {
            const optimizerContent = document.createElement('div');
            optimizerContent.className = 'tab-pane fade';
            optimizerContent.id = 'optimizer';
            optimizerContent.innerHTML = this.createOptimizerHTML();
            tabContent.appendChild(optimizerContent);
        }
    }

    createOptimizerHTML() {
        return `
            <div class="row">
                <div class="col-lg-8">
                    <div class="modern-card" data-aos="fade-right">
                        <div class="card-header">
                            <h5 class="mb-0">
                                <i class="fas fa-edit me-2"></i>Content Input
                            </h5>
                        </div>
                        <div class="card-body">
                            <div class="mb-3">
                                <label for="optimizerContent" class="form-label fw-semibold">
                                    Nội dung cần tối ưu:
                                </label>
                                <textarea class="form-control form-control-modern" 
                                          id="optimizerContent" 
                                          rows="12" 
                                          placeholder="Dán nội dung bạn muốn tối ưu vào đây..."></textarea>
                                <div class="form-text">
                                    <span id="contentStats">0 từ, 0 ký tự</span>
                                </div>
                            </div>

                            <div class="row mb-3">
                                <div class="col-md-6">
                                    <label for="optimizerContentType" class="form-label fw-semibold">
                                        Loại content:
                                    </label>
                                    <select class="form-select form-control-modern" id="optimizerContentType">
                                        <option value="blog">📝 Blog Post</option>
                                        <option value="social">📱 Social Media</option>
                                        <option value="email">📧 Email Marketing</option>
                                        <option value="landing">🎯 Landing Page</option>
                                        <option value="ad">📢 Advertisement</option>
                                    </select>
                                </div>
                                <div class="col-md-6">
                                    <label for="optimizerTone" class="form-label fw-semibold">
                                        Tone:
                                    </label>
                                    <select class="form-select form-control-modern" id="optimizerTone">
                                        <option value="professional">Chuyên nghiệp</option>
                                        <option value="casual">Thân thiện</option>
                                        <option value="formal">Trang trọng</option>
                                        <option value="creative">Sáng tạo</option>
                                        <option value="persuasive">Thuyết phục</option>
                                    </select>
                                </div>
                            </div>

                            <div class="mb-3">
                                <label for="optimizerKeywords" class="form-label fw-semibold">
                                    Từ khóa mục tiêu:
                                </label>
                                <input type="text" class="form-control form-control-modern" 
                                       id="optimizerKeywords" 
                                       placeholder="Nhập từ khóa, cách nhau bằng dấu phẩy">
                                <div class="form-text">
                                    VD: marketing online, digital marketing, SEO
                                </div>
                            </div>

                            <div class="mb-3">
                                <label class="form-label fw-semibold">
                                    Chiến lược tối ưu:
                                </label>
                                <div class="row">
                                    <div class="col-md-4">
                                        <div class="form-check">
                                            <input class="form-check-input" type="checkbox" id="strategySEO" checked>
                                            <label class="form-check-label" for="strategySEO">
                                                <i class="fas fa-search me-1 text-primary"></i>SEO
                                            </label>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-check">
                                            <input class="form-check-input" type="checkbox" id="strategyReadability" checked>
                                            <label class="form-check-label" for="strategyReadability">
                                                <i class="fas fa-book-open me-1 text-success"></i>Readability
                                            </label>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-check">
                                            <input class="form-check-input" type="checkbox" id="strategyEngagement" checked>
                                            <label class="form-check-label" for="strategyEngagement">
                                                <i class="fas fa-heart me-1 text-danger"></i>Engagement
                                            </label>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-check">
                                            <input class="form-check-input" type="checkbox" id="strategyConversion">
                                            <label class="form-check-label" for="strategyConversion">
                                                <i class="fas fa-chart-line me-1 text-warning"></i>Conversion
                                            </label>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-check">
                                            <input class="form-check-input" type="checkbox" id="strategySocial">
                                            <label class="form-check-label" for="strategySocial">
                                                <i class="fas fa-share-alt me-1 text-info"></i>Social
                                            </label>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-check">
                                            <input class="form-check-input" type="checkbox" id="strategyMobile">
                                            <label class="form-check-label" for="strategyMobile">
                                                <i class="fas fa-mobile-alt me-1 text-secondary"></i>Mobile
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button type="button" class="btn btn-modern btn-lg w-100" id="optimizeContentBtn">
                                <i class="fas fa-magic me-2"></i>Tối Ưu Content
                            </button>
                        </div>
                    </div>
                </div>

                <div class="col-lg-4">
                    <div class="modern-card" data-aos="fade-left">
                        <div class="card-header">
                            <h5 class="mb-0">
                                <i class="fas fa-chart-bar me-2"></i>Quick Analysis
                            </h5>
                        </div>
                        <div class="card-body">
                            <div id="quickAnalysis">
                                <div class="text-center text-muted py-4">
                                    <i class="fas fa-chart-bar fa-3x mb-3 opacity-50"></i>
                                    <p>Nhập nội dung để xem phân tích nhanh</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="modern-card mt-4" data-aos="fade-left" data-aos-delay="200">
                        <div class="card-header">
                            <h5 class="mb-0">
                                <i class="fas fa-lightbulb me-2"></i>AI Suggestions
                            </h5>
                        </div>
                        <div class="card-body">
                            <div id="aiSuggestions">
                                <div class="text-center text-muted py-4">
                                    <i class="fas fa-robot fa-3x mb-3 opacity-50"></i>
                                    <p>AI sẽ đưa ra gợi ý khi bạn nhập nội dung</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Optimization Results -->
            <div class="row mt-4" id="optimizationResults" style="display: none;">
                <div class="col-12">
                    <div class="modern-card">
                        <div class="card-header d-flex justify-content-between align-items-center">
                            <h5 class="mb-0">
                                <i class="fas fa-trophy me-2"></i>Kết Quả Tối Ưu
                            </h5>
                            <div class="d-flex gap-2">
                                <button class="btn btn-outline-primary btn-sm" id="compareVersions">
                                    <i class="fas fa-exchange-alt me-1"></i>So sánh
                                </button>
                                <button class="btn btn-outline-success btn-sm" id="exportOptimized">
                                    <i class="fas fa-download me-1"></i>Export
                                </button>
                            </div>
                        </div>
                        <div class="card-body">
                            <div id="optimizationContent"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    setupEventListeners() {
        // Content input listeners
        document.addEventListener('input', (e) => {
            if (e.target.id === 'optimizerContent') {
                this.updateContentStats(e.target.value);
                this.performQuickAnalysis(e.target.value);
            }
        });

        // Optimize button
        document.addEventListener('click', (e) => {
            if (e.target.id === 'optimizeContentBtn') {
                this.optimizeContent();
            }
        });

        // Compare versions button
        document.addEventListener('click', (e) => {
            if (e.target.id === 'compareVersions') {
                this.showComparisonModal();
            }
        });

        // Export button
        document.addEventListener('click', (e) => {
            if (e.target.id === 'exportOptimized') {
                this.exportOptimizedContent();
            }
        });
    }

    updateContentStats(content) {
        const words = content.trim().split(/\s+/).filter(word => word.length > 0).length;
        const characters = content.length;
        
        const statsElement = document.getElementById('contentStats');
        if (statsElement) {
            statsElement.textContent = `${words} từ, ${characters} ký tự`;
        }
    }

    async performQuickAnalysis(content) {
        if (content.length < 50) {
            document.getElementById('quickAnalysis').innerHTML = `
                <div class="text-center text-muted py-4">
                    <i class="fas fa-chart-bar fa-3x mb-3 opacity-50"></i>
                    <p>Nhập ít nhất 50 ký tự để phân tích</p>
                </div>
            `;
            return;
        }

        try {
            const response = await fetch('/api/analytics/analyze-content', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content, options: { quick: true } })
            });

            const data = await response.json();
            
            if (data.success) {
                this.displayQuickAnalysis(data.data);
                this.generateAISuggestions(data.data);
            }
        } catch (error) {
            console.error('Quick analysis error:', error);
        }
    }

    displayQuickAnalysis(analysis) {
        const quickAnalysisElement = document.getElementById('quickAnalysis');
        if (!quickAnalysisElement) return;

        const qualityScore = analysis.qualityScore || 0;
        const scoreClass = qualityScore >= 70 ? 'success' : qualityScore >= 40 ? 'warning' : 'danger';

        quickAnalysisElement.innerHTML = `
            <div class="text-center mb-3">
                <div class="h2 text-${scoreClass}">${qualityScore}%</div>
                <small class="text-muted">Điểm chất lượng tổng thể</small>
            </div>
            
            <div class="mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <small>SEO</small>
                    <small>${analysis.seo?.score || 0}%</small>
                </div>
                <div class="progress progress-modern" style="height: 6px;">
                    <div class="progress-bar-modern" style="width: ${analysis.seo?.score || 0}%"></div>
                </div>
            </div>

            <div class="mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <small>Readability</small>
                    <small>${Math.min(analysis.readability?.fleschScore || 0, 100)}%</small>
                </div>
                <div class="progress progress-modern" style="height: 6px;">
                    <div class="progress-bar-modern" style="width: ${Math.min(analysis.readability?.fleschScore || 0, 100)}%"></div>
                </div>
            </div>

            <div class="mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <small>Engagement</small>
                    <small>${analysis.engagement?.score || 0}%</small>
                </div>
                <div class="progress progress-modern" style="height: 6px;">
                    <div class="progress-bar-modern" style="width: ${analysis.engagement?.score || 0}%"></div>
                </div>
            </div>

            <div class="mt-3">
                <small class="text-muted">
                    <i class="fas fa-info-circle me-1"></i>
                    ${analysis.wordCount} từ, ${analysis.sentenceCount} câu
                </small>
            </div>
        `;
    }

    generateAISuggestions(analysis) {
        const suggestionsElement = document.getElementById('aiSuggestions');
        if (!suggestionsElement) return;

        const suggestions = [];

        if (analysis.qualityScore < 60) {
            suggestions.push({
                icon: 'fa-exclamation-triangle',
                color: 'warning',
                text: 'Chất lượng content cần cải thiện tổng thể'
            });
        }

        if (analysis.seo?.score < 70) {
            suggestions.push({
                icon: 'fa-search',
                color: 'primary',
                text: 'Thêm từ khóa và tối ưu SEO'
            });
        }

        if (analysis.readability?.readabilityLevel === 'difficult') {
            suggestions.push({
                icon: 'fa-book-open',
                color: 'success',
                text: 'Đơn giản hóa ngôn ngữ để dễ đọc hơn'
            });
        }

        if (analysis.engagement?.score < 50) {
            suggestions.push({
                icon: 'fa-heart',
                color: 'danger',
                text: 'Thêm yếu tố tương tác và call-to-action'
            });
        }

        if (analysis.wordCount < 300) {
            suggestions.push({
                icon: 'fa-plus',
                color: 'info',
                text: 'Mở rộng nội dung để cung cấp giá trị hơn'
            });
        }

        if (suggestions.length === 0) {
            suggestions.push({
                icon: 'fa-check-circle',
                color: 'success',
                text: 'Content có chất lượng tốt!'
            });
        }

        suggestionsElement.innerHTML = suggestions.map(suggestion => `
            <div class="d-flex align-items-start mb-3">
                <div class="me-3">
                    <i class="fas ${suggestion.icon} text-${suggestion.color}"></i>
                </div>
                <div class="flex-grow-1">
                    <small>${suggestion.text}</small>
                </div>
            </div>
        `).join('');
    }

    async optimizeContent() {
        const content = document.getElementById('optimizerContent').value;
        const contentType = document.getElementById('optimizerContentType').value;
        const tone = document.getElementById('optimizerTone').value;
        const keywords = document.getElementById('optimizerKeywords').value
            .split(',')
            .map(k => k.trim())
            .filter(k => k.length > 0);

        if (!content.trim()) {
            this.showNotification('Vui lòng nhập nội dung cần tối ưu', 'warning');
            return;
        }

        // Get selected strategies
        const strategies = [];
        if (document.getElementById('strategySEO').checked) strategies.push('seo');
        if (document.getElementById('strategyReadability').checked) strategies.push('readability');
        if (document.getElementById('strategyEngagement').checked) strategies.push('engagement');
        if (document.getElementById('strategyConversion').checked) strategies.push('conversion');
        if (document.getElementById('strategySocial').checked) strategies.push('social');
        if (document.getElementById('strategyMobile').checked) strategies.push('mobile');

        // Show loading
        const optimizeBtn = document.getElementById('optimizeContentBtn');
        const originalText = optimizeBtn.innerHTML;
        optimizeBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Đang tối ưu...';
        optimizeBtn.disabled = true;

        try {
            const response = await fetch('/api/advanced/optimize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    content,
                    strategies,
                    contentType,
                    tone,
                    keywords
                })
            });

            const data = await response.json();

            if (data.success) {
                this.optimizationResults = data.data;
                this.displayOptimizationResults(data.data);
                this.showNotification('Tối ưu content thành công!', 'success');
            } else {
                this.showNotification('Lỗi: ' + data.message, 'error');
            }
        } catch (error) {
            console.error('Optimization error:', error);
            this.showNotification('Có lỗi xảy ra khi tối ưu content', 'error');
        } finally {
            optimizeBtn.innerHTML = originalText;
            optimizeBtn.disabled = false;
        }
    }

    displayOptimizationResults(results) {
        const resultsContainer = document.getElementById('optimizationResults');
        const contentContainer = document.getElementById('optimizationContent');

        if (!resultsContainer || !contentContainer) return;

        // Show optimization score
        const scoreClass = results.optimizationScore >= 70 ? 'success' : 
                          results.optimizationScore >= 40 ? 'warning' : 'danger';

        contentContainer.innerHTML = `
            <div class="row mb-4">
                <div class="col-md-3 text-center">
                    <div class="optimization-score">
                        <div class="score-circle text-${scoreClass}">
                            <div class="score-value">${results.optimizationScore}%</div>
                            <div class="score-label">Cải thiện</div>
                        </div>
                    </div>
                </div>
                <div class="col-md-9">
                    <h6 class="mb-3">Cải thiện đã thực hiện:</h6>
                    <div class="improvements-list">
                        ${Object.entries(results.improvements).map(([strategy, improvements]) => `
                            <div class="improvement-category mb-3">
                                <h6 class="text-capitalize text-primary">${strategy}</h6>
                                <ul class="list-unstyled ms-3">
                                    ${improvements.map(improvement => `
                                        <li class="mb-1">
                                            <i class="fas fa-check text-success me-2"></i>
                                            ${improvement}
                                        </li>
                                    `).join('')}
                                </ul>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>

            <div class="row">
                <div class="col-12">
                    <div class="nav nav-tabs nav-tabs-modern mb-3" role="tablist">
                        <button class="nav-link active" data-bs-toggle="tab" data-bs-target="#optimizedContent">
                            Nội dung đã tối ưu
                        </button>
                        <button class="nav-link" data-bs-toggle="tab" data-bs-target="#beforeAfter">
                            So sánh trước/sau
                        </button>
                        <button class="nav-link" data-bs-toggle="tab" data-bs-target="#suggestions">
                            Gợi ý thêm
                        </button>
                    </div>

                    <div class="tab-content">
                        <div class="tab-pane fade show active" id="optimizedContent">
                            <div class="modern-card p-3">
                                <div class="optimized-content" style="white-space: pre-wrap; line-height: 1.6;">
                                    ${results.optimizedContent.replace(/\n/g, '<br>')}
                                </div>
                            </div>
                        </div>

                        <div class="tab-pane fade" id="beforeAfter">
                            <div class="row">
                                <div class="col-md-6">
                                    <h6 class="text-muted mb-3">Trước khi tối ưu</h6>
                                    <div class="modern-card p-3" style="max-height: 400px; overflow-y: auto;">
                                        <div style="white-space: pre-wrap; line-height: 1.6;">
                                            ${results.originalContent.replace(/\n/g, '<br>')}
                                        </div>
                                    </div>
                                    <div class="mt-2">
                                        <small class="text-muted">
                                            Điểm chất lượng: ${results.beforeAnalysis.qualityScore || 0}%
                                        </small>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <h6 class="text-success mb-3">Sau khi tối ưu</h6>
                                    <div class="modern-card p-3" style="max-height: 400px; overflow-y: auto;">
                                        <div style="white-space: pre-wrap; line-height: 1.6;">
                                            ${results.optimizedContent.replace(/\n/g, '<br>')}
                                        </div>
                                    </div>
                                    <div class="mt-2">
                                        <small class="text-success">
                                            Điểm chất lượng: ${results.afterAnalysis.qualityScore || 0}%
                                        </small>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="tab-pane fade" id="suggestions">
                            <div class="suggestions-list">
                                ${results.suggestions.map(suggestion => `
                                    <div class="suggestion-item modern-card p-3 mb-3">
                                        <div class="d-flex align-items-start">
                                            <div class="suggestion-icon me-3">
                                                <i class="fas fa-lightbulb text-${suggestion.priority === 'high' ? 'danger' : suggestion.priority === 'medium' ? 'warning' : 'info'}"></i>
                                            </div>
                                            <div class="flex-grow-1">
                                                <div class="suggestion-content">
                                                    <span class="badge badge-${suggestion.priority === 'high' ? 'danger' : suggestion.priority === 'medium' ? 'warning' : 'info'} mb-2">
                                                        ${suggestion.priority === 'high' ? 'Cao' : suggestion.priority === 'medium' ? 'Trung bình' : 'Thấp'}
                                                    </span>
                                                    <p class="mb-0">${suggestion.message}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Add optimization score styles
        const scoreStyles = `
            .optimization-score {
                padding: 1rem;
            }

            .score-circle {
                width: 100px;
                height: 100px;
                border-radius: 50%;
                border: 4px solid currentColor;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                margin: 0 auto;
            }

            .score-value {
                font-size: 1.5rem;
                font-weight: bold;
                line-height: 1;
            }

            .score-label {
                font-size: 0.75rem;
                opacity: 0.8;
            }

            .improvement-category h6 {
                border-bottom: 2px solid var(--primary-color);
                padding-bottom: 0.5rem;
                margin-bottom: 1rem;
            }

            .suggestion-item {
                transition: var(--transition);
            }

            .suggestion-item:hover {
                transform: translateY(-2px);
                box-shadow: var(--shadow-lg);
            }

            .suggestion-icon {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                background: var(--bg-secondary);
                display: flex;
                align-items: center;
                justify-content: center;
            }
        `;

        this.addStyles(scoreStyles);
        resultsContainer.style.display = 'block';
        resultsContainer.scrollIntoView({ behavior: 'smooth' });
    }

    showComparisonModal() {
        if (!this.optimizationResults) return;

        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog modal-xl">
                <div class="modal-content modern-card">
                    <div class="modal-header bg-gradient text-white">
                        <h5 class="modal-title">
                            <i class="fas fa-exchange-alt me-2"></i>So sánh chi tiết
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="comparison-view">
                            <!-- Comparison content will be added here -->
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        const bootstrapModal = new bootstrap.Modal(modal);
        bootstrapModal.show();

        modal.addEventListener('hidden.bs.modal', function() {
            document.body.removeChild(modal);
        });
    }

    exportOptimizedContent() {
        if (!this.optimizationResults) return;

        const exportData = {
            originalContent: this.optimizationResults.originalContent,
            optimizedContent: this.optimizationResults.optimizedContent,
            optimizationScore: this.optimizationResults.optimizationScore,
            improvements: this.optimizationResults.improvements,
            suggestions: this.optimizationResults.suggestions,
            exportedAt: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `optimized-content-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showNotification('Đã export content đã tối ưu!', 'success');
    }

    createOptimizationModal() {
        // Create modal for detailed optimization options
        const modal = document.createElement('div');
        modal.id = 'optimizationModal';
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog modal-lg">
                <div class="modal-content modern-card">
                    <div class="modal-header bg-gradient text-white">
                        <h5 class="modal-title">
                            <i class="fas fa-cogs me-2"></i>Tùy chọn tối ưu nâng cao
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <!-- Advanced optimization options -->
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    showNotification(message, type) {
        if (window.modernComponents && window.modernComponents.showNotification) {
            window.modernComponents.showNotification(message, type);
        } else {
            alert(message);
        }
    }

    addStyles(css) {
        const style = document.createElement('style');
        style.textContent = css;
        document.head.appendChild(style);
    }
}

// Initialize Content Optimizer when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.contentOptimizerUI = new ContentOptimizerUI();
});

// Export for use in other scripts
window.ContentOptimizerUI = ContentOptimizerUI;
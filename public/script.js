document.addEventListener('DOMContentLoaded', function() {
    // Initialize theme
    initializeTheme();
    
    // Initialize WebSocket if available
    let socket = null;
    if (typeof io !== 'undefined') {
        socket = io();
        setupWebSocketHandlers(socket);
    }

    // Elements
    const form = document.getElementById('ideaForm');
    const seoForm = document.getElementById('seoForm');
    const loading = document.getElementById('loadingIdeas');
    const resultsSection = document.getElementById('resultsSection');
    const ideasContainer = document.getElementById('ideasContainer');
    const contentTypeButtons = document.querySelectorAll('.content-type-btn');
    const contentTypeInput = document.getElementById('contentType');

    // Template elements
    const templateTypeSelect = document.getElementById('templateTypeSelect');
    const templateList = document.getElementById('templateList');
    const templateVariables = document.getElementById('templateVariables');
    const generateFromTemplateBtn = document.getElementById('generateFromTemplate');
    const templateResult = document.getElementById('templateResult');

    // SEO elements
    const seoResults = document.getElementById('seoResults');
    const keywordResults = document.getElementById('keywordResults');
    const seoScoreCard = document.getElementById('seoScoreCard');

    // Saved ideas elements
    const loadSavedIdeasBtn = document.getElementById('loadSavedIdeas');
    const savedIdeasContainer = document.getElementById('savedIdeasContainer');

    let selectedTemplate = null;
    let availableTemplates = {};

    // Initialize
    loadTemplates();
    updateStats();
    
    // Content type selection with animations
    contentTypeButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active classes
            contentTypeButtons.forEach(btn => {
                btn.classList.remove('btn-modern', 'btn-gradient-success', 'btn-gradient-info');
                const type = btn.dataset.type;
                if (type === 'blog') btn.className = 'btn btn-outline-primary content-type-btn';
                else if (type === 'social') btn.className = 'btn btn-outline-success content-type-btn';
                else if (type === 'email') btn.className = 'btn btn-outline-info content-type-btn';
            });
            
            // Add active class to clicked button
            const type = this.dataset.type;
            if (type === 'blog') this.className = 'btn btn-modern content-type-btn';
            else if (type === 'social') this.className = 'btn btn-gradient-success content-type-btn';
            else if (type === 'email') this.className = 'btn btn-gradient-info content-type-btn';
            
            contentTypeInput.value = type;
            
            // Add bounce animation
            this.style.animation = 'bounceIn 0.6s ease';
            setTimeout(() => {
                this.style.animation = '';
            }, 600);
        });
    });

    // Main idea generation form with progress animation
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const topic = document.getElementById('topic').value;
        const contentType = document.getElementById('contentType').value;
        const count = document.getElementById('count').value;
        const saveToStorage = document.getElementById('saveToStorage').checked;

        // Show loading with progress animation
        showLoadingWithProgress();
        resultsSection.style.display = 'none';

        try {
            const response = await fetch('/api/content/generate-ideas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    topic,
                    contentType,
                    count: parseInt(count),
                    saveToStorage
                })
            });

            const data = await response.json();

            if (data.success) {
                displayIdeas(data.data.ideas, data.data.contentType);
                if (data.data.saved) {
                    showNotification('Đã lưu ý tưởng vào thư viện!', 'success');
                }
                updateStats();
            } else {
                showNotification('Lỗi: ' + data.message, 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showNotification('Có lỗi xảy ra. Vui lòng thử lại.', 'error');
        } finally {
            hideLoading();
        }
    });

    // SEO Analysis form
    if (seoForm) {
        seoForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const topic = document.getElementById('seoTopic').value;
            const content = document.getElementById('seoContent').value;

            try {
                const response = await fetch('/api/content/analyze-seo', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ topic, content })
                });

                const data = await response.json();

                if (data.success) {
                    displaySEOResults(data.data);
                } else {
                    showNotification('Lỗi: ' + data.message, 'error');
                }
            } catch (error) {
                console.error('Error:', error);
                showNotification('Có lỗi xảy ra khi phân tích SEO.', 'error');
            }
        });
    }

    // Template functionality
    async function loadTemplates() {
        try {
            const response = await fetch('/api/content/templates');
            const data = await response.json();
            
            if (data.success) {
                availableTemplates = data.data;
            }
        } catch (error) {
            console.error('Error loading templates:', error);
        }
    }

    if (templateTypeSelect) {
        templateTypeSelect.addEventListener('change', function() {
            const selectedType = this.value;
            displayTemplateList(selectedType);
        });
    }

    function displayTemplateList(type) {
        if (!type || !availableTemplates[type]) {
            templateList.innerHTML = `
                <div class="text-center text-muted py-4">
                    <i class="fas fa-file-alt fa-3x mb-3 opacity-50"></i>
                    <p>Chọn loại template để xem danh sách</p>
                </div>
            `;
            return;
        }

        const templates = availableTemplates[type];
        templateList.innerHTML = templates.map(template => `
            <div class="template-card fade-in" data-type="${type}" data-name="${template.key}">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-2">${template.name}</h6>
                        <small class="text-muted">
                            <i class="fas fa-puzzle-piece me-1"></i>
                            ${template.variables.length} biến cần điền
                        </small>
                    </div>
                    <div class="badge badge-modern">
                        <i class="fas fa-star me-1"></i>Pro
                    </div>
                </div>
            </div>
        `).join('');

        // Add click handlers with animations
        document.querySelectorAll('.template-card').forEach(card => {
            card.addEventListener('click', function() {
                document.querySelectorAll('.template-card').forEach(c => c.classList.remove('selected'));
                this.classList.add('selected');
                
                const templateType = this.dataset.type;
                const templateName = this.dataset.name;
                selectedTemplate = { type: templateType, name: templateName };
                
                loadTemplateVariables(templateType, templateName);
                
                // Add selection animation
                this.style.animation = 'pulse 0.3s ease';
                setTimeout(() => {
                    this.style.animation = '';
                }, 300);
            });
        });
    }

    async function loadTemplateVariables(templateType, templateName) {
        const topic = document.getElementById('templateTopic').value;
        
        try {
            const response = await fetch('/api/content/template-suggestions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ templateType, templateName, topic })
            });

            const data = await response.json();
            
            if (data.success) {
                displayTemplateVariables(data.data);
                generateFromTemplateBtn.disabled = false;
                generateFromTemplateBtn.classList.add('bounce-in');
            }
        } catch (error) {
            console.error('Error loading template variables:', error);
        }
    }

    function displayTemplateVariables(suggestions) {
        const variableInputs = Object.keys(suggestions).map(variable => `
            <div class="mb-3 fade-in">
                <label for="var_${variable}" class="form-label fw-semibold">
                    <i class="fas fa-edit me-2 text-primary"></i>${variable}:
                </label>
                <textarea class="form-control form-control-modern" id="var_${variable}" rows="2">${suggestions[variable]}</textarea>
            </div>
        `).join('');

        templateVariables.innerHTML = variableInputs;
    }

    if (generateFromTemplateBtn) {
        generateFromTemplateBtn.addEventListener('click', async function() {
            if (!selectedTemplate) return;

            const variables = {};
            document.querySelectorAll('#templateVariables textarea').forEach(textarea => {
                const variable = textarea.id.replace('var_', '');
                variables[variable] = textarea.value;
            });

            // Add loading state
            const originalText = this.innerHTML;
            this.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Đang tạo...';
            this.disabled = true;

            try {
                const response = await fetch('/api/content/generate-from-template', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        templateType: selectedTemplate.type,
                        templateName: selectedTemplate.name,
                        variables
                    })
                });

                const data = await response.json();
                
                if (data.success) {
                    displayTemplateResult(data.data);
                } else {
                    showNotification('Lỗi: ' + data.message, 'error');
                }
            } catch (error) {
                console.error('Error generating from template:', error);
                showNotification('Có lỗi xảy ra khi tạo content.', 'error');
            } finally {
                this.innerHTML = originalText;
                this.disabled = false;
            }
        });
    }

    function displayTemplateResult(result) {
        const content = result.content.replace(/\n/g, '<br>');
        const validation = result.validation;
        
        let validationHtml = '';
        if (validation.warnings.length > 0) {
            validationHtml = `
                <div class="alert alert-warning border-0 shadow-sm">
                    <div class="d-flex align-items-center mb-2">
                        <i class="fas fa-exclamation-triangle me-2"></i>
                        <strong>Lưu ý cần cải thiện:</strong>
                    </div>
                    <ul class="mb-0">
                        ${validation.warnings.map(w => `<li>${w}</li>`).join('')}
                    </ul>
                </div>
            `;
        }

        document.getElementById('templateContent').innerHTML = `
            ${validationHtml}
            <div class="mb-3 d-flex gap-3">
                <span class="badge badge-info">
                    <i class="fas fa-font me-1"></i>${validation.wordCount} từ
                </span>
                <span class="badge badge-success">
                    <i class="fas fa-heading me-1"></i>${validation.headingCount} heading
                </span>
            </div>
            <div class="modern-card p-3 mb-3" style="white-space: pre-wrap; line-height: 1.6;">
                ${content}
            </div>
            <div class="d-flex gap-2">
                <button class="btn btn-modern" onclick="copyToClipboard(\`${result.content.replace(/`/g, '\\`')}\`)">
                    <i class="fas fa-copy me-2"></i>Copy Content
                </button>
                <button class="btn btn-outline-primary" onclick="downloadContent(\`${result.content.replace(/`/g, '\\`')}\`, 'template-content.txt')">
                    <i class="fas fa-download me-2"></i>Download
                </button>
            </div>
        `;
        
        templateResult.style.display = 'block';
        templateResult.classList.add('slide-up');
    }

    // Saved ideas functionality
    if (loadSavedIdeasBtn) {
        loadSavedIdeasBtn.addEventListener('click', loadSavedIdeas);
    }

    async function loadSavedIdeas() {
        const originalText = loadSavedIdeasBtn.innerHTML;
        loadSavedIdeasBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>Đang tải...';
        loadSavedIdeasBtn.disabled = true;

        try {
            const response = await fetch('/api/content/saved-ideas');
            const data = await response.json();
            
            if (data.success) {
                displaySavedIdeas(data.data.ideas);
            } else {
                showNotification('Lỗi: ' + data.message, 'error');
            }
        } catch (error) {
            console.error('Error loading saved ideas:', error);
            showNotification('Có lỗi xảy ra khi tải ý tưởng.', 'error');
        } finally {
            loadSavedIdeasBtn.innerHTML = originalText;
            loadSavedIdeasBtn.disabled = false;
        }
    }

    function displaySavedIdeas(ideas) {
        if (ideas.length === 0) {
            savedIdeasContainer.innerHTML = `
                <div class="text-center text-muted py-5">
                    <i class="fas fa-bookmark fa-3x mb-3 opacity-50"></i>
                    <h5>Chưa có ý tưởng nào được lưu</h5>
                    <p>Tạo ý tưởng mới và chọn "Lưu vào thư viện" để bắt đầu</p>
                </div>
            `;
            return;
        }

        savedIdeasContainer.innerHTML = ideas.map((idea, index) => `
            <div class="modern-card mb-3 fade-in" style="animation-delay: ${index * 0.1}s">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start">
                        <div class="flex-grow-1">
                            <h6 class="card-title text-gradient">${idea.title || 'Ý tưởng #' + idea.id}</h6>
                            <p class="card-text text-muted">${idea.content.substring(0, 200)}...</p>
                            <div class="d-flex gap-2 mb-2">
                                <span class="badge badge-${getContentTypeColor(idea.contentType)}">
                                    ${getContentTypeIcon(idea.contentType)} ${idea.contentType}
                                </span>
                                <small class="text-muted">
                                    <i class="fas fa-calendar me-1"></i>
                                    ${new Date(idea.createdAt).toLocaleDateString('vi-VN')}
                                </small>
                            </div>
                        </div>
                        <div class="d-flex gap-2">
                            <button class="btn btn-outline-primary btn-sm" onclick="expandSavedIdea('${idea.id}', \`${idea.content.replace(/`/g, '\\`')}\`)">
                                <i class="fas fa-expand-arrows-alt"></i>
                            </button>
                            <button class="btn btn-outline-danger btn-sm" onclick="deleteSavedIdea('${idea.id}')">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Helper functions
    function displayIdeas(ideas, contentType) {
        ideasContainer.innerHTML = '';
        
        ideas.forEach((idea, index) => {
            setTimeout(() => {
                const ideaCard = createIdeaCard(idea, index + 1, contentType);
                ideasContainer.appendChild(ideaCard);
            }, index * 200); // Staggered animation
        });

        resultsSection.style.display = 'block';
        setTimeout(() => {
            resultsSection.scrollIntoView({ behavior: 'smooth' });
        }, 500);
    }

    function createIdeaCard(idea, index, contentType) {
        const col = document.createElement('div');
        col.className = 'col-lg-6 mb-4';

        const typeIcon = contentType === 'blog' ? 'fa-blog' : 
                        contentType === 'social' ? 'fa-share-alt' : 'fa-envelope';
        const typeColor = getContentTypeColor(contentType);

        col.innerHTML = `
            <div class="idea-card modern-card h-100 fade-in">
                <div class="card-header bg-gradient text-white">
                    <div class="d-flex justify-content-between align-items-center">
                        <h6 class="mb-0">
                            <i class="fas ${typeIcon} me-2"></i>Ý tưởng #${index}
                        </h6>
                        <span class="badge bg-white text-dark">
                            <i class="fas fa-star me-1"></i>AI
                        </span>
                    </div>
                </div>
                <div class="card-body">
                    <div class="idea-content">
                        ${formatIdeaContent(idea.content)}
                    </div>
                </div>
                <div class="card-footer bg-transparent">
                    <div class="d-flex gap-2 flex-wrap">
                        <button class="btn btn-modern btn-sm expand-btn" 
                                data-idea="${encodeURIComponent(idea.content)}" 
                                data-id="${idea.id}">
                            <i class="fas fa-expand-arrows-alt me-1"></i>Mở rộng
                        </button>
                        <button class="btn btn-outline-secondary btn-sm copy-btn" 
                                data-content="${encodeURIComponent(idea.content)}">
                            <i class="fas fa-copy me-1"></i>Copy
                        </button>
                        <button class="btn btn-outline-warning btn-sm save-btn" 
                                data-idea="${encodeURIComponent(JSON.stringify(idea))}">
                            <i class="fas fa-bookmark me-1"></i>Lưu
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Add event listeners
        const expandBtn = col.querySelector('.expand-btn');
        const copyBtn = col.querySelector('.copy-btn');
        const saveBtn = col.querySelector('.save-btn');

        expandBtn.addEventListener('click', function() {
            expandIdea(this.dataset.id, decodeURIComponent(this.dataset.idea));
        });

        copyBtn.addEventListener('click', function() {
            copyToClipboard(decodeURIComponent(this.dataset.content));
        });

        saveBtn.addEventListener('click', function() {
            saveIdea(JSON.parse(decodeURIComponent(this.dataset.idea)));
        });

        return col;
    }

    function displaySEOResults(data) {
        // Display keywords with animations
        const keywords = data.keywords;
        keywordResults.innerHTML = `
            <div class="mb-4 fade-in">
                <h6 class="text-primary mb-3">
                    <i class="fas fa-key me-2"></i>Từ khóa chính:
                </h6>
                <div class="d-flex flex-wrap gap-2">
                    ${keywords.primary.map(kw => `<span class="badge badge-modern">${kw}</span>`).join('')}
                </div>
            </div>
            <div class="mb-4 fade-in" style="animation-delay: 0.2s">
                <h6 class="text-success mb-3">
                    <i class="fas fa-tags me-2"></i>Từ khóa phụ:
                </h6>
                <div class="d-flex flex-wrap gap-2">
                    ${keywords.secondary.slice(0, 8).map(kw => `<span class="badge badge-success">${kw}</span>`).join('')}
                </div>
            </div>
            <div class="mb-4 fade-in" style="animation-delay: 0.4s">
                <h6 class="text-info mb-3">
                    <i class="fas fa-search me-2"></i>Long-tail keywords:
                </h6>
                <div class="d-flex flex-wrap gap-2">
                    ${keywords.longtail.slice(0, 6).map(kw => `<span class="badge badge-info">${kw}</span>`).join('')}
                </div>
            </div>
        `;

        // Display SEO score with circular progress
        if (data.seoScore) {
            const score = data.seoScore;
            const scoreClass = score.total >= 70 ? 'score-good' : score.total >= 40 ? 'score-average' : 'score-poor';
            
            // Animate the circular progress
            const seoScoreCircle = document.getElementById('seoScoreCircle');
            seoScoreCircle.style.setProperty('--score', score.total);
            
            document.getElementById('seoScoreDisplay').innerHTML = `${score.total}%`;
            document.getElementById('seoScoreDisplay').className = `score-text ${scoreClass}`;
            
            document.getElementById('seoRecommendations').innerHTML = `
                <div class="text-start">
                    <h6 class="mb-3">
                        <i class="fas fa-lightbulb text-warning me-2"></i>Khuyến nghị cải thiện:
                    </h6>
                    <div class="list-group list-group-flush">
                        ${score.recommendations.map(rec => `
                            <div class="list-group-item border-0 px-0">
                                <i class="fas fa-arrow-right text-primary me-2"></i>${rec}
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
            
            seoScoreCard.style.display = 'block';
            seoScoreCard.classList.add('bounce-in');
        }

        seoResults.style.display = 'block';
    }

    // Loading animations
    function showLoadingWithProgress() {
        loading.style.display = 'block';
        
        const progressBar = document.getElementById('progressBar');
        const progressText = document.getElementById('progressText');
        
        const steps = [
            { progress: 20, text: 'Khởi tạo AI...' },
            { progress: 40, text: 'Phân tích chủ đề...' },
            { progress: 60, text: 'Tạo ý tưởng...' },
            { progress: 80, text: 'Tối ưu nội dung...' },
            { progress: 100, text: 'Hoàn thành!' }
        ];
        
        let currentStep = 0;
        const interval = setInterval(() => {
            if (currentStep < steps.length) {
                const step = steps[currentStep];
                progressBar.style.width = step.progress + '%';
                progressText.textContent = step.text;
                currentStep++;
            } else {
                clearInterval(interval);
            }
        }, 800);
    }

    function hideLoading() {
        loading.style.display = 'none';
        document.getElementById('progressBar').style.width = '0%';
        document.getElementById('progressText').textContent = 'Khởi tạo AI...';
    }

    // Theme management
    function initializeTheme() {
        const themeToggle = document.getElementById('themeToggle');
        const themeIcon = document.getElementById('themeIcon');
        const currentTheme = localStorage.getItem('theme') || 'light';
        
        document.documentElement.setAttribute('data-theme', currentTheme);
        themeIcon.className = currentTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        
        themeToggle.addEventListener('click', function() {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            themeIcon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
            
            // Add animation
            this.style.animation = 'spin 0.5s ease';
            setTimeout(() => {
                this.style.animation = '';
            }, 500);
        });
    }

    // Notification system
    function showNotification(message, type = 'info', duration = 5000) {
        const container = document.getElementById('notificationContainer');
        const notification = document.createElement('div');
        
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="d-flex align-items-center">
                <i class="fas ${icons[type]} me-3"></i>
                <div class="flex-grow-1">${message}</div>
                <button class="btn-close btn-close-white ms-3" onclick="this.parentElement.parentElement.remove()"></button>
            </div>
        `;
        
        container.appendChild(notification);
        
        // Auto remove
        setTimeout(() => {
            if (notification.parentElement) {
                notification.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => {
                    notification.remove();
                }, 300);
            }
        }, duration);
    }

    // WebSocket handlers
    function setupWebSocketHandlers(socket) {
        socket.on('analytics-update', (data) => {
            updateRealTimeStats(data);
        });
        
        socket.on('system-message', (data) => {
            showNotification(data.message, data.type);
        });
        
        socket.on('notification', (data) => {
            showNotification(data.message, data.type || 'info');
        });
    }

    // Stats updates
    async function updateStats() {
        try {
            const response = await fetch('/api/analytics/realtime');
            const data = await response.json();
            
            if (data.success) {
                updateRealTimeStats(data.data);
            }
        } catch (error) {
            console.error('Error updating stats:', error);
        }
    }

    function updateRealTimeStats(data) {
        const elements = {
            statsIdeas: document.getElementById('statsIdeas'),
            statsUsers: document.getElementById('statsUsers'),
            statsContent: document.getElementById('statsContent'),
            analyticsIdeas: document.getElementById('analyticsIdeas'),
            analyticsContent: document.getElementById('analyticsContent'),
            analyticsUsers: document.getElementById('analyticsUsers')
        };

        // Animate counter updates
        Object.keys(elements).forEach(key => {
            const element = elements[key];
            if (element && data[key.replace('stats', '').replace('analytics', '').toLowerCase()]) {
                animateCounter(element, parseInt(data[key.replace('stats', '').replace('analytics', '').toLowerCase()]));
            }
        });
    }

    function animateCounter(element, targetValue) {
        const currentValue = parseInt(element.textContent) || 0;
        const increment = Math.ceil((targetValue - currentValue) / 20);
        
        if (currentValue < targetValue) {
            element.textContent = Math.min(currentValue + increment, targetValue);
            setTimeout(() => animateCounter(element, targetValue), 50);
        }
    }

    // Utility functions
    function formatIdeaContent(content) {
        return content
            .replace(/\n/g, '<br>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>');
    }

    function getContentTypeColor(type) {
        const colors = {
            blog: 'primary',
            social: 'success',
            email: 'info'
        };
        return colors[type] || 'secondary';
    }

    function getContentTypeIcon(type) {
        const icons = {
            blog: '📝',
            social: '📱',
            email: '📧'
        };
        return icons[type] || '📄';
    }

    async function expandIdea(ideaId, originalIdea) {
        const expandBtn = event.target.closest('.expand-btn');
        const originalText = expandBtn.innerHTML;
        expandBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>Đang mở rộng...';
        expandBtn.disabled = true;

        try {
            const response = await fetch('/api/content/expand-idea', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ideaId, originalIdea })
            });

            const data = await response.json();

            if (data.success) {
                showExpandedContent(data.data.expandedContent, data.data.wordCount);
            } else {
                showNotification('Lỗi: ' + data.message, 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showNotification('Có lỗi xảy ra khi mở rộng ý tưởng.', 'error');
        } finally {
            expandBtn.innerHTML = originalText;
            expandBtn.disabled = false;
        }
    }

    async function saveIdea(idea) {
        try {
            const response = await fetch('/api/content/save-idea', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(idea)
            });

            const data = await response.json();

            if (data.success) {
                showNotification('Đã lưu ý tưởng thành công!', 'success');
                updateStats();
            } else {
                showNotification('Lỗi: ' + data.message, 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showNotification('Có lỗi xảy ra khi lưu ý tưởng.', 'error');
        }
    }

    function showExpandedContent(content, wordCount) {
        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog modal-xl">
                <div class="modal-content modern-card">
                    <div class="modal-header bg-gradient text-white">
                        <h5 class="modal-title">
                            <i class="fas fa-file-alt me-2"></i>Bài viết đã mở rộng 
                            <span class="badge bg-white text-dark ms-2">${wordCount} từ</span>
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="expanded-content p-3 modern-card" style="white-space: pre-wrap; line-height: 1.8; max-height: 60vh; overflow-y: auto;">
                            ${content.replace(/\n/g, '<br>')}
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-modern" onclick="copyToClipboard(\`${content.replace(/`/g, '\\`')}\`)">
                            <i class="fas fa-copy me-2"></i>Copy toàn bộ
                        </button>
                        <button type="button" class="btn btn-outline-primary" onclick="downloadContent(\`${content.replace(/`/g, '\\`')}\`, 'expanded-content.txt')">
                            <i class="fas fa-download me-2"></i>Download
                        </button>
                        <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Đóng</button>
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

    // Global functions
    window.copyToClipboard = function(text) {
        navigator.clipboard.writeText(text).then(function() {
            showNotification('Đã copy vào clipboard!', 'success');
        });
    };

    window.downloadContent = function(content, filename) {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        showNotification('Đã tải xuống file!', 'success');
    };

    window.deleteSavedIdea = async function(ideaId) {
        if (!confirm('Bạn có chắc muốn xóa ý tưởng này?')) return;

        try {
            const response = await fetch(`/api/content/ideas/${ideaId}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (data.success) {
                showNotification('Đã xóa ý tưởng thành công!', 'success');
                loadSavedIdeas();
                updateStats();
            } else {
                showNotification('Lỗi: ' + data.message, 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showNotification('Có lỗi xảy ra khi xóa ý tưởng.', 'error');
        }
    };

    window.expandSavedIdea = function(ideaId, content) {
        expandIdea(ideaId, content);
    };

    // Initialize stats on page load
    setTimeout(updateStats, 1000);
    
    // Update stats every 30 seconds
    setInterval(updateStats, 30000);
});
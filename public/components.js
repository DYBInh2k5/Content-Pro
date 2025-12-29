// Modern UI Components for Content Automation System

class ModernComponents {
    constructor() {
        this.init();
    }

    init() {
        this.createFloatingActionButton();
        this.createProgressIndicator();
        this.createTooltips();
        this.initParticleBackground();
    }

    // Floating Action Button
    createFloatingActionButton() {
        const fab = document.createElement('div');
        fab.className = 'floating-action-button';
        fab.innerHTML = `
            <div class="fab-main">
                <i class="fas fa-plus"></i>
            </div>
            <div class="fab-menu">
                <div class="fab-item" data-action="quick-idea">
                    <i class="fas fa-lightbulb"></i>
                    <span class="fab-tooltip">Ý tưởng nhanh</span>
                </div>
                <div class="fab-item" data-action="quick-template">
                    <i class="fas fa-file-alt"></i>
                    <span class="fab-tooltip">Template nhanh</span>
                </div>
                <div class="fab-item" data-action="quick-seo">
                    <i class="fas fa-search"></i>
                    <span class="fab-tooltip">Phân tích SEO</span>
                </div>
            </div>
        `;

        // Add CSS
        const fabStyles = `
            .floating-action-button {
                position: fixed;
                bottom: 30px;
                right: 30px;
                z-index: 1000;
            }

            .fab-main {
                width: 60px;
                height: 60px;
                background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-size: 1.5rem;
                cursor: pointer;
                box-shadow: var(--shadow-lg);
                transition: var(--transition);
            }

            .fab-main:hover {
                transform: scale(1.1);
                box-shadow: var(--shadow-xl);
            }

            .fab-menu {
                position: absolute;
                bottom: 70px;
                right: 0;
                display: flex;
                flex-direction: column;
                gap: 10px;
                opacity: 0;
                visibility: hidden;
                transition: var(--transition);
            }

            .floating-action-button.active .fab-menu {
                opacity: 1;
                visibility: visible;
            }

            .floating-action-button.active .fab-main {
                transform: rotate(45deg);
            }

            .fab-item {
                width: 50px;
                height: 50px;
                background: var(--bg-card);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--primary-color);
                cursor: pointer;
                box-shadow: var(--shadow-md);
                transition: var(--transition);
                position: relative;
            }

            .fab-item:hover {
                background: var(--primary-color);
                color: white;
                transform: scale(1.1);
            }

            .fab-tooltip {
                position: absolute;
                right: 60px;
                background: var(--bg-dark);
                color: white;
                padding: 8px 12px;
                border-radius: 6px;
                font-size: 0.875rem;
                white-space: nowrap;
                opacity: 0;
                visibility: hidden;
                transition: var(--transition);
            }

            .fab-item:hover .fab-tooltip {
                opacity: 1;
                visibility: visible;
            }

            @media (max-width: 768px) {
                .floating-action-button {
                    bottom: 20px;
                    right: 20px;
                }
                
                .fab-main {
                    width: 50px;
                    height: 50px;
                    font-size: 1.25rem;
                }
                
                .fab-item {
                    width: 40px;
                    height: 40px;
                }
            }
        `;

        this.addStyles(fabStyles);
        document.body.appendChild(fab);

        // Add event listeners
        const fabMain = fab.querySelector('.fab-main');
        const fabItems = fab.querySelectorAll('.fab-item');

        fabMain.addEventListener('click', () => {
            fab.classList.toggle('active');
        });

        fabItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const action = e.currentTarget.dataset.action;
                this.handleFabAction(action);
                fab.classList.remove('active');
            });
        });

        // Close FAB when clicking outside
        document.addEventListener('click', (e) => {
            if (!fab.contains(e.target)) {
                fab.classList.remove('active');
            }
        });
    }

    handleFabAction(action) {
        switch (action) {
            case 'quick-idea':
                this.showQuickIdeaModal();
                break;
            case 'quick-template':
                document.getElementById('templates-tab').click();
                break;
            case 'quick-seo':
                document.getElementById('seo-tab').click();
                break;
        }
    }

    showQuickIdeaModal() {
        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-content modern-card">
                    <div class="modal-header bg-gradient text-white">
                        <h5 class="modal-title">
                            <i class="fas fa-bolt me-2"></i>Ý Tưởng Nhanh
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="quickIdeaForm">
                            <div class="mb-3">
                                <input type="text" class="form-control form-control-modern" 
                                       placeholder="Nhập chủ đề nhanh..." required>
                            </div>
                            <div class="d-flex gap-2 justify-content-center">
                                <button type="button" class="btn btn-modern btn-sm" data-type="blog">Blog</button>
                                <button type="button" class="btn btn-outline-success btn-sm" data-type="social">Social</button>
                                <button type="button" class="btn btn-outline-info btn-sm" data-type="email">Email</button>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-modern" id="generateQuickIdea">
                            <i class="fas fa-magic me-2"></i>Tạo Ngay
                        </button>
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

    // Progress Indicator
    createProgressIndicator() {
        const indicator = document.createElement('div');
        indicator.id = 'progressIndicator';
        indicator.className = 'progress-indicator';
        indicator.innerHTML = `
            <div class="progress-bar"></div>
        `;

        const indicatorStyles = `
            .progress-indicator {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 3px;
                background: rgba(255, 255, 255, 0.2);
                z-index: 9999;
                opacity: 0;
                transition: opacity 0.3s ease;
            }

            .progress-indicator.active {
                opacity: 1;
            }

            .progress-indicator .progress-bar {
                height: 100%;
                background: linear-gradient(90deg, var(--primary-color), var(--accent-color));
                width: 0%;
                transition: width 0.3s ease;
                position: relative;
                overflow: hidden;
            }

            .progress-indicator .progress-bar::after {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                bottom: 0;
                right: 0;
                background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
                animation: shimmer 2s infinite;
            }
        `;

        this.addStyles(indicatorStyles);
        document.body.appendChild(indicator);
    }

    showProgress(percentage) {
        const indicator = document.getElementById('progressIndicator');
        const progressBar = indicator.querySelector('.progress-bar');
        
        indicator.classList.add('active');
        progressBar.style.width = percentage + '%';
        
        if (percentage >= 100) {
            setTimeout(() => {
                indicator.classList.remove('active');
                progressBar.style.width = '0%';
            }, 500);
        }
    }

    // Enhanced Tooltips
    createTooltips() {
        const tooltipStyles = `
            .tooltip-modern {
                position: absolute;
                background: var(--bg-dark);
                color: white;
                padding: 8px 12px;
                border-radius: 6px;
                font-size: 0.875rem;
                white-space: nowrap;
                z-index: 1000;
                opacity: 0;
                visibility: hidden;
                transition: var(--transition);
                pointer-events: none;
            }

            .tooltip-modern::before {
                content: '';
                position: absolute;
                top: 100%;
                left: 50%;
                transform: translateX(-50%);
                border: 5px solid transparent;
                border-top-color: var(--bg-dark);
            }

            .tooltip-modern.show {
                opacity: 1;
                visibility: visible;
            }
        `;

        this.addStyles(tooltipStyles);

        // Add tooltips to elements with data-tooltip attribute
        document.addEventListener('mouseover', (e) => {
            const element = e.target.closest('[data-tooltip]');
            if (element) {
                this.showTooltip(element, element.dataset.tooltip);
            }
        });

        document.addEventListener('mouseout', (e) => {
            const element = e.target.closest('[data-tooltip]');
            if (element) {
                this.hideTooltip();
            }
        });
    }

    showTooltip(element, text) {
        this.hideTooltip(); // Hide any existing tooltip

        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip-modern';
        tooltip.textContent = text;
        tooltip.id = 'activeTooltip';

        document.body.appendChild(tooltip);

        const rect = element.getBoundingClientRect();
        tooltip.style.left = rect.left + rect.width / 2 - tooltip.offsetWidth / 2 + 'px';
        tooltip.style.top = rect.top - tooltip.offsetHeight - 10 + 'px';

        setTimeout(() => tooltip.classList.add('show'), 10);
    }

    hideTooltip() {
        const tooltip = document.getElementById('activeTooltip');
        if (tooltip) {
            tooltip.remove();
        }
    }

    // Particle Background
    initParticleBackground() {
        const canvas = document.createElement('canvas');
        canvas.id = 'particleCanvas';
        canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: -1;
            opacity: 0.1;
        `;

        document.body.appendChild(canvas);

        const ctx = canvas.getContext('2d');
        let particles = [];
        let animationId;

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        const createParticle = () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            size: Math.random() * 2 + 1,
            opacity: Math.random() * 0.5 + 0.2
        });

        const initParticles = () => {
            particles = [];
            for (let i = 0; i < 50; i++) {
                particles.push(createParticle());
            }
        };

        const updateParticles = () => {
            particles.forEach(particle => {
                particle.x += particle.vx;
                particle.y += particle.vy;

                if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
                if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;
            });
        };

        const drawParticles = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            particles.forEach(particle => {
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(102, 126, 234, ${particle.opacity})`;
                ctx.fill();
            });

            // Draw connections
            particles.forEach((particle, i) => {
                particles.slice(i + 1).forEach(otherParticle => {
                    const dx = particle.x - otherParticle.x;
                    const dy = particle.y - otherParticle.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 100) {
                        ctx.beginPath();
                        ctx.moveTo(particle.x, particle.y);
                        ctx.lineTo(otherParticle.x, otherParticle.y);
                        ctx.strokeStyle = `rgba(102, 126, 234, ${0.1 * (1 - distance / 100)})`;
                        ctx.stroke();
                    }
                });
            });
        };

        const animate = () => {
            updateParticles();
            drawParticles();
            animationId = requestAnimationFrame(animate);
        };

        resizeCanvas();
        initParticles();
        animate();

        window.addEventListener('resize', () => {
            resizeCanvas();
            initParticles();
        });

        // Pause animation when tab is not visible
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                cancelAnimationFrame(animationId);
            } else {
                animate();
            }
        });
    }

    // Utility method to add styles
    addStyles(css) {
        const style = document.createElement('style');
        style.textContent = css;
        document.head.appendChild(style);
    }

    // Advanced Loading States
    createSkeletonLoader(container, type = 'card') {
        const skeletons = {
            card: `
                <div class="skeleton-card">
                    <div class="skeleton-header"></div>
                    <div class="skeleton-content">
                        <div class="skeleton-line"></div>
                        <div class="skeleton-line short"></div>
                        <div class="skeleton-line"></div>
                    </div>
                </div>
            `,
            list: `
                <div class="skeleton-list">
                    <div class="skeleton-item">
                        <div class="skeleton-avatar"></div>
                        <div class="skeleton-text">
                            <div class="skeleton-line"></div>
                            <div class="skeleton-line short"></div>
                        </div>
                    </div>
                </div>
            `
        };

        const skeletonStyles = `
            .skeleton-card, .skeleton-list {
                animation: pulse 1.5s ease-in-out infinite;
            }

            .skeleton-header {
                height: 60px;
                background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                background-size: 200% 100%;
                animation: shimmer 2s infinite;
                border-radius: 8px 8px 0 0;
            }

            .skeleton-content {
                padding: 20px;
            }

            .skeleton-line {
                height: 16px;
                background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                background-size: 200% 100%;
                animation: shimmer 2s infinite;
                border-radius: 4px;
                margin-bottom: 12px;
            }

            .skeleton-line.short {
                width: 60%;
            }

            .skeleton-item {
                display: flex;
                align-items: center;
                padding: 16px;
                gap: 16px;
            }

            .skeleton-avatar {
                width: 50px;
                height: 50px;
                border-radius: 50%;
                background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                background-size: 200% 100%;
                animation: shimmer 2s infinite;
            }

            .skeleton-text {
                flex: 1;
            }

            @keyframes shimmer {
                0% { background-position: -200% 0; }
                100% { background-position: 200% 0; }
            }

            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.7; }
            }
        `;

        this.addStyles(skeletonStyles);
        container.innerHTML = skeletons[type];
    }

    // Interactive Elements
    createInteractiveButton(text, onClick, type = 'primary') {
        const button = document.createElement('button');
        button.className = `btn btn-modern interactive-btn btn-${type}`;
        button.innerHTML = `
            <span class="btn-text">${text}</span>
            <div class="btn-ripple"></div>
        `;

        const buttonStyles = `
            .interactive-btn {
                position: relative;
                overflow: hidden;
                transition: var(--transition);
            }

            .interactive-btn:active {
                transform: scale(0.98);
            }

            .btn-ripple {
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.3);
                transform: scale(0);
                animation: ripple 0.6s linear;
                pointer-events: none;
            }

            @keyframes ripple {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;

        this.addStyles(buttonStyles);

        button.addEventListener('click', (e) => {
            // Create ripple effect
            const ripple = button.querySelector('.btn-ripple');
            const rect = button.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.style.animation = 'none';
            ripple.offsetHeight; // Trigger reflow
            ripple.style.animation = 'ripple 0.6s linear';

            onClick(e);
        });

        return button;
    }
}

// Initialize components when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.modernComponents = new ModernComponents();
});

// Export for use in other scripts
window.ModernComponents = ModernComponents;
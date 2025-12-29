// Advanced Dashboard with Real-time Analytics
class AdvancedDashboard {
    constructor() {
        this.charts = {};
        this.realTimeData = {};
        this.updateInterval = null;
        this.init();
    }

    init() {
        this.initializeCharts();
        this.setupRealTimeUpdates();
        this.createAdvancedMetrics();
        this.setupInteractiveElements();
    }

    initializeCharts() {
        // Activity Chart
        const activityCtx = document.getElementById('activityChart');
        if (activityCtx) {
            this.charts.activity = new Chart(activityCtx, {
                type: 'line',
                data: {
                    labels: this.getLast7Days(),
                    datasets: [{
                        label: 'Ý tưởng được tạo',
                        data: [12, 19, 15, 25, 22, 30, 28],
                        borderColor: 'rgb(102, 126, 234)',
                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                        tension: 0.4,
                        fill: true
                    }, {
                        label: 'Content được mở rộng',
                        data: [8, 12, 10, 18, 15, 22, 20],
                        borderColor: 'rgb(118, 75, 162)',
                        backgroundColor: 'rgba(118, 75, 162, 0.1)',
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'top',
                        },
                        tooltip: {
                            mode: 'index',
                            intersect: false,
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            titleColor: 'white',
                            bodyColor: 'white',
                            borderColor: 'rgb(102, 126, 234)',
                            borderWidth: 1
                        }
                    },
                    scales: {
                        x: {
                            display: true,
                            grid: {
                                display: false
                            }
                        },
                        y: {
                            display: true,
                            beginAtZero: true,
                            grid: {
                                color: 'rgba(0, 0, 0, 0.1)'
                            }
                        }
                    },
                    interaction: {
                        mode: 'nearest',
                        axis: 'x',
                        intersect: false
                    }
                }
            });
        }

        // Content Type Distribution Chart
        const contentTypeCtx = document.getElementById('contentTypeChart');
        if (contentTypeCtx) {
            this.charts.contentType = new Chart(contentTypeCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Blog Posts', 'Social Media', 'Email Marketing'],
                    datasets: [{
                        data: [45, 35, 20],
                        backgroundColor: [
                            'rgb(102, 126, 234)',
                            'rgb(72, 187, 120)',
                            'rgb(66, 153, 225)'
                        ],
                        borderWidth: 0,
                        hoverOffset: 10
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                padding: 20,
                                usePointStyle: true
                            }
                        },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            titleColor: 'white',
                            bodyColor: 'white',
                            callbacks: {
                                label: function(context) {
                                    return context.label + ': ' + context.parsed + '%';
                                }
                            }
                        }
                    },
                    cutout: '60%'
                }
            });
        }

        // Performance Metrics Chart
        this.createPerformanceChart();
    }

    createPerformanceChart() {
        const performanceContainer = document.getElementById('performanceMetrics');
        if (!performanceContainer) return;

        performanceContainer.innerHTML = `
            <div class="row">
                <div class="col-md-3">
                    <div class="metric-card">
                        <div class="metric-icon">
                            <i class="fas fa-tachometer-alt"></i>
                        </div>
                        <div class="metric-content">
                            <div class="metric-value" id="avgResponseTime">0ms</div>
                            <div class="metric-label">Thời gian phản hồi</div>
                        </div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="metric-card">
                        <div class="metric-icon success">
                            <i class="fas fa-check-circle"></i>
                        </div>
                        <div class="metric-content">
                            <div class="metric-value" id="successRate">99.9%</div>
                            <div class="metric-label">Tỷ lệ thành công</div>
                        </div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="metric-card">
                        <div class="metric-icon warning">
                            <i class="fas fa-server"></i>
                        </div>
                        <div class="metric-content">
                            <div class="metric-value" id="serverLoad">45%</div>
                            <div class="metric-label">Tải server</div>
                        </div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="metric-card">
                        <div class="metric-icon info">
                            <i class="fas fa-users"></i>
                        </div>
                        <div class="metric-content">
                            <div class="metric-value" id="activeUsers">0</div>
                            <div class="metric-label">Người dùng online</div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Add styles for metric cards
        const metricStyles = `
            .metric-card {
                background: var(--bg-card);
                border-radius: var(--border-radius-lg);
                padding: 1.5rem;
                box-shadow: var(--shadow-md);
                border: 1px solid var(--border-color);
                transition: var(--transition);
                display: flex;
                align-items: center;
                gap: 1rem;
                margin-bottom: 1rem;
            }

            .metric-card:hover {
                transform: translateY(-2px);
                box-shadow: var(--shadow-lg);
            }

            .metric-icon {
                width: 50px;
                height: 50px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                background: var(--primary-color);
                color: white;
                font-size: 1.25rem;
            }

            .metric-icon.success {
                background: var(--success-color);
            }

            .metric-icon.warning {
                background: var(--warning-color);
            }

            .metric-icon.info {
                background: var(--info-color);
            }

            .metric-content {
                flex: 1;
            }

            .metric-value {
                font-size: 1.5rem;
                font-weight: bold;
                color: var(--text-primary);
                margin-bottom: 0.25rem;
            }

            .metric-label {
                font-size: 0.875rem;
                color: var(--text-muted);
            }
        `;

        this.addStyles(metricStyles);
    }

    setupRealTimeUpdates() {
        // Update charts every 30 seconds
        this.updateInterval = setInterval(() => {
            this.updateCharts();
            this.updateMetrics();
        }, 30000);

        // Listen for WebSocket updates
        if (window.socket) {
            window.socket.on('analytics-update', (data) => {
                this.handleRealTimeUpdate(data);
            });
        }
    }

    updateCharts() {
        // Update activity chart with new data
        if (this.charts.activity) {
            const newData = this.generateRandomData();
            this.charts.activity.data.datasets[0].data = newData.ideas;
            this.charts.activity.data.datasets[1].data = newData.content;
            this.charts.activity.update('none');
        }

        // Update content type chart
        if (this.charts.contentType) {
            const newDistribution = this.generateContentDistribution();
            this.charts.contentType.data.datasets[0].data = newDistribution;
            this.charts.contentType.update('none');
        }
    }

    updateMetrics() {
        // Simulate real-time metrics
        const metrics = {
            avgResponseTime: Math.floor(Math.random() * 200) + 50,
            successRate: (99.5 + Math.random() * 0.5).toFixed(1),
            serverLoad: Math.floor(Math.random() * 30) + 30,
            activeUsers: Math.floor(Math.random() * 50) + 10
        };

        Object.keys(metrics).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                this.animateValue(element, metrics[key], key);
            }
        });
    }

    animateValue(element, targetValue, type) {
        const currentValue = parseFloat(element.textContent) || 0;
        const increment = (targetValue - currentValue) / 20;
        let current = currentValue;

        const animation = setInterval(() => {
            current += increment;
            
            if (Math.abs(current - targetValue) < Math.abs(increment)) {
                current = targetValue;
                clearInterval(animation);
            }

            let displayValue = current;
            if (type === 'avgResponseTime') {
                displayValue = Math.round(current) + 'ms';
            } else if (type === 'successRate') {
                displayValue = current.toFixed(1) + '%';
            } else if (type === 'serverLoad') {
                displayValue = Math.round(current) + '%';
            } else {
                displayValue = Math.round(current);
            }

            element.textContent = displayValue;
        }, 50);
    }

    createAdvancedMetrics() {
        this.createHeatmap();
        this.createTrendAnalysis();
        this.createUserJourney();
    }

    createHeatmap() {
        const heatmapContainer = document.createElement('div');
        heatmapContainer.id = 'heatmapContainer';
        heatmapContainer.className = 'modern-card mt-4';
        heatmapContainer.innerHTML = `
            <div class="card-header">
                <h5 class="mb-0">
                    <i class="fas fa-fire me-2"></i>Hoạt động theo giờ
                </h5>
            </div>
            <div class="card-body">
                <div id="heatmapChart" style="height: 200px;"></div>
            </div>
        `;

        const analyticsTab = document.getElementById('analytics');
        if (analyticsTab) {
            analyticsTab.appendChild(heatmapContainer);
        }

        // Create heatmap visualization
        this.renderHeatmap();
    }

    renderHeatmap() {
        const heatmapChart = document.getElementById('heatmapChart');
        if (!heatmapChart) return;

        const hours = Array.from({length: 24}, (_, i) => i);
        const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
        
        let heatmapHTML = '<div class="heatmap-grid">';
        
        days.forEach(day => {
            heatmapHTML += `<div class="heatmap-row">`;
            heatmapHTML += `<div class="heatmap-label">${day}</div>`;
            
            hours.forEach(hour => {
                const intensity = Math.random();
                const color = this.getHeatmapColor(intensity);
                heatmapHTML += `
                    <div class="heatmap-cell" 
                         style="background-color: ${color}" 
                         data-tooltip="${day} ${hour}:00 - ${Math.round(intensity * 100)} hoạt động">
                    </div>
                `;
            });
            
            heatmapHTML += `</div>`;
        });
        
        heatmapHTML += '</div>';
        heatmapChart.innerHTML = heatmapHTML;

        // Add heatmap styles
        const heatmapStyles = `
            .heatmap-grid {
                display: flex;
                flex-direction: column;
                gap: 2px;
                font-size: 0.75rem;
            }

            .heatmap-row {
                display: flex;
                align-items: center;
                gap: 2px;
            }

            .heatmap-label {
                width: 30px;
                text-align: center;
                font-weight: 500;
                color: var(--text-muted);
            }

            .heatmap-cell {
                width: 12px;
                height: 12px;
                border-radius: 2px;
                cursor: pointer;
                transition: transform 0.2s ease;
            }

            .heatmap-cell:hover {
                transform: scale(1.5);
                z-index: 10;
                position: relative;
            }
        `;

        this.addStyles(heatmapStyles);
    }

    getHeatmapColor(intensity) {
        const colors = [
            'rgba(102, 126, 234, 0.1)',
            'rgba(102, 126, 234, 0.3)',
            'rgba(102, 126, 234, 0.5)',
            'rgba(102, 126, 234, 0.7)',
            'rgba(102, 126, 234, 0.9)'
        ];
        
        const index = Math.floor(intensity * colors.length);
        return colors[Math.min(index, colors.length - 1)];
    }

    createTrendAnalysis() {
        const trendContainer = document.createElement('div');
        trendContainer.className = 'modern-card mt-4';
        trendContainer.innerHTML = `
            <div class="card-header">
                <h5 class="mb-0">
                    <i class="fas fa-chart-line me-2"></i>Phân tích xu hướng
                </h5>
            </div>
            <div class="card-body">
                <div class="row">
                    <div class="col-md-4">
                        <div class="trend-item">
                            <div class="trend-icon up">
                                <i class="fas fa-arrow-up"></i>
                            </div>
                            <div class="trend-content">
                                <div class="trend-value">+23%</div>
                                <div class="trend-label">Ý tưởng blog</div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="trend-item">
                            <div class="trend-icon down">
                                <i class="fas fa-arrow-down"></i>
                            </div>
                            <div class="trend-content">
                                <div class="trend-value">-5%</div>
                                <div class="trend-label">Social media</div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="trend-item">
                            <div class="trend-icon up">
                                <i class="fas fa-arrow-up"></i>
                            </div>
                            <div class="trend-content">
                                <div class="trend-value">+12%</div>
                                <div class="trend-label">Email marketing</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const analyticsTab = document.getElementById('analytics');
        if (analyticsTab) {
            analyticsTab.appendChild(trendContainer);
        }

        // Add trend styles
        const trendStyles = `
            .trend-item {
                display: flex;
                align-items: center;
                gap: 1rem;
                padding: 1rem;
                background: var(--bg-secondary);
                border-radius: var(--border-radius);
                transition: var(--transition);
            }

            .trend-item:hover {
                background: var(--bg-tertiary);
            }

            .trend-icon {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-size: 1rem;
            }

            .trend-icon.up {
                background: var(--success-color);
            }

            .trend-icon.down {
                background: var(--error-color);
            }

            .trend-value {
                font-size: 1.25rem;
                font-weight: bold;
                color: var(--text-primary);
            }

            .trend-label {
                font-size: 0.875rem;
                color: var(--text-muted);
            }
        `;

        this.addStyles(trendStyles);
    }

    createUserJourney() {
        const journeyContainer = document.createElement('div');
        journeyContainer.className = 'modern-card mt-4';
        journeyContainer.innerHTML = `
            <div class="card-header">
                <h5 class="mb-0">
                    <i class="fas fa-route me-2"></i>Hành trình người dùng
                </h5>
            </div>
            <div class="card-body">
                <div class="user-journey">
                    <div class="journey-step">
                        <div class="step-number">1</div>
                        <div class="step-content">
                            <div class="step-title">Truy cập trang</div>
                            <div class="step-users">1,234 người dùng</div>
                        </div>
                        <div class="step-conversion">100%</div>
                    </div>
                    <div class="journey-arrow">
                        <i class="fas fa-arrow-down"></i>
                    </div>
                    <div class="journey-step">
                        <div class="step-number">2</div>
                        <div class="step-content">
                            <div class="step-title">Tạo ý tưởng</div>
                            <div class="step-users">987 người dùng</div>
                        </div>
                        <div class="step-conversion">80%</div>
                    </div>
                    <div class="journey-arrow">
                        <i class="fas fa-arrow-down"></i>
                    </div>
                    <div class="journey-step">
                        <div class="step-number">3</div>
                        <div class="step-content">
                            <div class="step-title">Mở rộng content</div>
                            <div class="step-users">543 người dùng</div>
                        </div>
                        <div class="step-conversion">55%</div>
                    </div>
                    <div class="journey-arrow">
                        <i class="fas fa-arrow-down"></i>
                    </div>
                    <div class="journey-step">
                        <div class="step-number">4</div>
                        <div class="step-content">
                            <div class="step-title">Lưu content</div>
                            <div class="step-users">321 người dùng</div>
                        </div>
                        <div class="step-conversion">26%</div>
                    </div>
                </div>
            </div>
        `;

        const analyticsTab = document.getElementById('analytics');
        if (analyticsTab) {
            analyticsTab.appendChild(journeyContainer);
        }

        // Add journey styles
        const journeyStyles = `
            .user-journey {
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 1rem;
            }

            .journey-step {
                display: flex;
                align-items: center;
                gap: 1rem;
                padding: 1rem 1.5rem;
                background: var(--bg-card);
                border-radius: var(--border-radius-lg);
                border: 2px solid var(--border-color);
                width: 100%;
                max-width: 400px;
                transition: var(--transition);
            }

            .journey-step:hover {
                border-color: var(--primary-color);
                transform: translateY(-2px);
                box-shadow: var(--shadow-lg);
            }

            .step-number {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                background: var(--primary-color);
                color: white;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
            }

            .step-content {
                flex: 1;
            }

            .step-title {
                font-weight: 600;
                color: var(--text-primary);
                margin-bottom: 0.25rem;
            }

            .step-users {
                font-size: 0.875rem;
                color: var(--text-muted);
            }

            .step-conversion {
                font-size: 1.25rem;
                font-weight: bold;
                color: var(--primary-color);
            }

            .journey-arrow {
                color: var(--text-muted);
                font-size: 1.5rem;
            }

            @media (max-width: 768px) {
                .journey-step {
                    max-width: 100%;
                }
            }
        `;

        this.addStyles(journeyStyles);
    }

    setupInteractiveElements() {
        // Add export functionality
        this.createExportButton();
        
        // Add refresh button
        this.createRefreshButton();
        
        // Add date range picker
        this.createDateRangePicker();
    }

    createExportButton() {
        const exportBtn = document.createElement('button');
        exportBtn.className = 'btn btn-outline-primary btn-sm';
        exportBtn.innerHTML = '<i class="fas fa-download me-1"></i>Export Data';
        exportBtn.onclick = () => this.exportAnalytics();

        const analyticsHeader = document.querySelector('#analytics .card-header');
        if (analyticsHeader) {
            analyticsHeader.appendChild(exportBtn);
        }
    }

    createRefreshButton() {
        const refreshBtn = document.createElement('button');
        refreshBtn.className = 'btn btn-outline-secondary btn-sm ms-2';
        refreshBtn.innerHTML = '<i class="fas fa-sync me-1"></i>Refresh';
        refreshBtn.onclick = () => this.refreshDashboard();

        const analyticsHeader = document.querySelector('#analytics .card-header');
        if (analyticsHeader) {
            analyticsHeader.appendChild(refreshBtn);
        }
    }

    createDateRangePicker() {
        const dateRangePicker = document.createElement('div');
        dateRangePicker.className = 'date-range-picker ms-auto';
        dateRangePicker.innerHTML = `
            <select class="form-select form-select-sm" id="dateRange">
                <option value="7">7 ngày qua</option>
                <option value="30">30 ngày qua</option>
                <option value="90">3 tháng qua</option>
                <option value="365">1 năm qua</option>
            </select>
        `;

        const analyticsHeader = document.querySelector('#analytics .card-header');
        if (analyticsHeader) {
            analyticsHeader.appendChild(dateRangePicker);
        }

        document.getElementById('dateRange').addEventListener('change', (e) => {
            this.updateDateRange(e.target.value);
        });
    }

    // Utility methods
    generateRandomData() {
        return {
            ideas: Array.from({length: 7}, () => Math.floor(Math.random() * 30) + 10),
            content: Array.from({length: 7}, () => Math.floor(Math.random() * 20) + 5)
        };
    }

    generateContentDistribution() {
        const total = 100;
        const blog = Math.floor(Math.random() * 30) + 35;
        const social = Math.floor(Math.random() * 25) + 25;
        const email = total - blog - social;
        return [blog, social, email];
    }

    getLast7Days() {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            days.push(date.toLocaleDateString('vi-VN', { month: 'short', day: 'numeric' }));
        }
        return days;
    }

    handleRealTimeUpdate(data) {
        this.realTimeData = { ...this.realTimeData, ...data };
        this.updateMetrics();
    }

    exportAnalytics() {
        const data = {
            timestamp: new Date().toISOString(),
            charts: {
                activity: this.charts.activity?.data,
                contentType: this.charts.contentType?.data
            },
            metrics: this.realTimeData
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        if (window.modernComponents) {
            window.modernComponents.showNotification('Đã export dữ liệu analytics!', 'success');
        }
    }

    refreshDashboard() {
        this.updateCharts();
        this.updateMetrics();
        this.renderHeatmap();

        if (window.modernComponents) {
            window.modernComponents.showNotification('Đã cập nhật dashboard!', 'success');
        }
    }

    updateDateRange(days) {
        // Update chart labels and data based on selected range
        if (this.charts.activity) {
            this.charts.activity.data.labels = this.getDateRange(parseInt(days));
            this.charts.activity.data.datasets[0].data = this.generateDataForRange(parseInt(days));
            this.charts.activity.data.datasets[1].data = this.generateDataForRange(parseInt(days));
            this.charts.activity.update();
        }
    }

    getDateRange(days) {
        const dates = [];
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            dates.push(date.toLocaleDateString('vi-VN', { month: 'short', day: 'numeric' }));
        }
        return dates;
    }

    generateDataForRange(days) {
        return Array.from({length: days}, () => Math.floor(Math.random() * 30) + 10);
    }

    addStyles(css) {
        const style = document.createElement('style');
        style.textContent = css;
        document.head.appendChild(style);
    }

    destroy() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
        
        Object.values(this.charts).forEach(chart => {
            if (chart && typeof chart.destroy === 'function') {
                chart.destroy();
            }
        });
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait for tab to be shown before initializing charts
    const analyticsTab = document.getElementById('analytics-tab');
    if (analyticsTab) {
        analyticsTab.addEventListener('shown.bs.tab', () => {
            if (!window.advancedDashboard) {
                window.advancedDashboard = new AdvancedDashboard();
            }
        });
    }
});

// Export for use in other scripts
window.AdvancedDashboard = AdvancedDashboard;
// CreatorAI Studio - Performance Dashboard Module
// Real-time analytics and AI-powered insights

class PerformanceDashboard {
    constructor(apiClient) {
        this.apiClient = apiClient;
        this.container = null;
        this.analyticsData = null;
    }

    init() {
        // Check if we're on Studio dashboard
        if (!this.isDashboardPage()) return;

        this.waitForElement('ytcp-entity-page', () => {
            this.injectDashboard();
            this.loadAnalytics();
        });
    }

    isDashboardPage() {
        return window.location.href.includes('studio.youtube.com/channel/');
    }

    waitForElement(selector, callback, maxAttempts = 50) {
        let attempts = 0;
        const interval = setInterval(() => {
            const element = document.querySelector(selector);
            if (element || attempts >= maxAttempts) {
                clearInterval(interval);
                if (element) callback(element);
            }
            attempts++;
        }, 200);
    }

    injectDashboard() {
        if (document.querySelector('.cai-dashboard')) return;

        // Find insertion point (top of page)
        const entityPage = document.querySelector('ytcp-entity-page');
        if (!entityPage) return;

        this.container = document.createElement('div');
        this.container.className = 'cai-dashboard';
        this.container.innerHTML = this.getHTML();

        // Insert at top
        entityPage.insertBefore(this.container, entityPage.firstChild);

        this.attachEvents();
    }

    getHTML() {
        return `
      <div class="cai-dashboard-panel">
        <div class="cai-dashboard-header">
          <div class="cai-dashboard-title">
            <img src="${chrome.runtime.getURL('assets/icon48.png')}" width="24" height="24" alt="CreatorAI">
            <span>📊 CreatorAI Performance Insights</span>
          </div>
          <div class="cai-dashboard-actions">
            <button class="cai-btn-icon" id="cai-refresh-dashboard" title="Refresh data">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
              </svg>
            </button>
            <button class="cai-toggle-btn" data-action="toggle-dashboard">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="cai-dashboard-content">
          <!-- Metrics Cards -->
          <div class="cai-metrics-grid">
            <div class="cai-metric-card">
              <div class="cai-metric-icon" style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              </div>
              <div class="cai-metric-content">
                <div class="cai-metric-label">Total Views</div>
                <div class="cai-metric-value" id="cai-total-views">
                  <span class="cai-skeleton">Loading...</span>
                </div>
                <div class="cai-metric-change" id="cai-views-change"></div>
              </div>
            </div>

            <div class="cai-metric-card">
              <div class="cai-metric-icon" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%);">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <div class="cai-metric-content">
                <div class="cai-metric-label">Subscribers</div>
                <div class="cai-metric-value" id="cai-total-subs">
                  <span class="cai-skeleton">Loading...</span>
                </div>
                <div class="cai-metric-change" id="cai-subs-change"></div>
              </div>
            </div>

            <div class="cai-metric-card">
              <div class="cai-metric-icon" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                </svg>
              </div>
              <div class="cai-metric-content">
                <div class="cai-metric-label">Engagement Rate</div>
                <div class="cai-metric-value" id="cai-engagement">
                  <span class="cai-skeleton">Loading...</span>
                </div>
                <div class="cai-metric-change" id="cai-engagement-change"></div>
              </div>
            </div>

            <div class="cai-metric-card">
              <div class="cai-metric-icon" style="background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                </svg>
              </div>
              <div class="cai-metric-content">
                <div class="cai-metric-label">Est. Revenue</div>
                <div class="cai-metric-value" id="cai-revenue">
                  <span class="cai-skeleton">Loading...</span>
                </div>
                <div class="cai-metric-change" id="cai-revenue-change"></div>
              </div>
            </div>
          </div>

          <!-- Quick Actions -->
          <div class="cai-quick-actions">
            <h3 class="cai-section-title">🎯 Quick Actions</h3>
            <div class="cai-actions-grid">
              <button class="cai-action-btn" data-action="generate-script">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                  <polyline points="10 9 9 9 8 9"/>
                </svg>
                <span>Generate Script</span>
              </button>

              <button class="cai-action-btn" data-action="analyze-thumbnail">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <polyline points="21 15 16 10 5 21"/>
                </svg>
                <span>Analyze Thumbnail</span>
              </button>

              <button class="cai-action-btn" data-action="keyword-research">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="m21 21-4.35-4.35"/>
                </svg>
                <span>Keyword Research</span>
              </button>

              <button class="cai-action-btn" data-action="repurpose-content">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="23 4 23 10 17 10"/>
                  <polyline points="1 20 1 14 7 14"/>
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                </svg>
                <span>Repurpose Content</span>
              </button>
            </div>
          </div>

          <!-- AI Insights -->
          <div class="cai-insights-section">
            <h3 class="cai-section-title">💡 AI-Powered Insights</h3>
            <div class="cai-insights-list" id="cai-insights-list">
              <div class="cai-insight-skeleton">
                <div class="cai-skeleton-line"></div>
                <div class="cai-skeleton-line short"></div>
              </div>
              <div class="cai-insight-skeleton">
                <div class="cai-skeleton-line"></div>
                <div class="cai-skeleton-line short"></div>
              </div>
              <div class="cai-insight-skeleton">
                <div class="cai-skeleton-line"></div>
                <div class="cai-skeleton-line short"></div>
              </div>
            </div>
          </div>

          <!-- Top Performing Videos -->
          <div class="cai-top-videos-section">
            <h3 class="cai-section-title">🏆 Top Performing Videos (Last 28 Days)</h3>
            <div class="cai-videos-list" id="cai-top-videos">
              <div class="cai-video-skeleton">
                <div class="cai-skeleton-thumb"></div>
                <div class="cai-skeleton-content">
                  <div class="cai-skeleton-line"></div>
                  <div class="cai-skeleton-line short"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    }

    attachEvents() {
        // Toggle dashboard
        const toggleBtn = this.container.querySelector('[data-action="toggle-dashboard"]');
        const content = this.container.querySelector('.cai-dashboard-content');
        toggleBtn?.addEventListener('click', () => {
            const isVisible = content.style.display !== 'none';
            content.style.display = isVisible ? 'none' : 'block';
            toggleBtn.classList.toggle('expanded', !isVisible);
        });

        // Refresh button
        const refreshBtn = this.container.querySelector('#cai-refresh-dashboard');
        refreshBtn?.addEventListener('click', () => this.loadAnalytics());

        // Quick action buttons
        this.container.querySelectorAll('.cai-action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.currentTarget.dataset.action;
                this.handleQuickAction(action);
            });
        });
    }

    async loadAnalytics() {
        try {
            // Scrape data from YouTube Studio dashboard
            const data = await this.scrapeStudioData();
            this.analyticsData = data;

            // Update metrics
            this.updateMetrics(data);

            // Generate AI insights
            await this.generateInsights(data);

            // Load top videos
            this.loadTopVideos();

        } catch (error) {
            console.error('Analytics loading error:', error);
            this.showError('Failed to load analytics');
        }
    }

    async scrapeStudioData() {
        // Scrape data from YouTube Studio's existing dashboard
        const data = {
            views: this.extractNumber('[data-e2e="views"]') || 0,
            subscribers: this.extractNumber('[data-e2e="subscribers"]') || 0,
            watchTime: this.extractNumber('[data-e2e="watch-time"]') || 0,
            revenue: this.extractNumber('[data-e2e="revenue"]') || 0
        };

        // Calculate engagement rate (approximate)
        const likes = this.extractNumber('[data-e2e="likes"]') || 0;
        const comments = this.extractNumber('[data-e2e="comments"]') || 0;
        data.engagement = data.views > 0 ? ((likes + comments) / data.views * 100).toFixed(2) : 0;

        return data;
    }

    extractNumber(selector) {
        const element = document.querySelector(selector);
        if (!element) return null;

        const text = element.textContent.trim();
        // Remove commas and convert to number
        const match = text.match(/[\d,]+/);
        return match ? parseInt(match[0].replace(/,/g, '')) : null;
    }

    updateMetrics(data) {
        // Update views
        const viewsEl = document.getElementById('cai-total-views');
        if (viewsEl) {
            viewsEl.innerHTML = this.formatNumber(data.views);
        }

        // Update subscribers
        const subsEl = document.getElementById('cai-total-subs');
        if (subsEl) {
            subsEl.innerHTML = this.formatNumber(data.subscribers);
        }

        // Update engagement
        const engagementEl = document.getElementById('cai-engagement');
        if (engagementEl) {
            engagementEl.innerHTML = `${data.engagement}%`;
        }

        // Update revenue
        const revenueEl = document.getElementById('cai-revenue');
        if (revenueEl) {
            revenueEl.innerHTML = data.revenue > 0 ? `$${this.formatNumber(data.revenue)}` : 'N/A';
        }

        // Add change indicators (mock data for now)
        this.addChangeIndicator('cai-views-change', 12.5);
        this.addChangeIndicator('cai-subs-change', 234);
        this.addChangeIndicator('cai-engagement-change', 0.8);
        this.addChangeIndicator('cai-revenue-change', 15.2);
    }

    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    addChangeIndicator(elementId, change) {
        const el = document.getElementById(elementId);
        if (!el) return;

        const isPositive = change > 0;
        const arrow = isPositive ? '↑' : '↓';
        const className = isPositive ? 'cai-change-positive' : 'cai-change-negative';

        el.innerHTML = `<span class="${className}">${arrow} ${Math.abs(change)}%</span>`;
    }

    async generateInsights(data) {
        const insightsList = document.getElementById('cai-insights-list');
        if (!insightsList) return;

        try {
            const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
            if (!geminiApiKey) {
                insightsList.innerHTML = '<p class="cai-no-data">Set API key to get AI insights</p>';
                return;
            }

            const prompt = `Based on this YouTube channel analytics data, provide 3-5 actionable insights and recommendations:

Views: ${data.views}
Subscribers: ${data.subscribers}
Engagement Rate: ${data.engagement}%
Revenue: $${data.revenue}

Provide insights in this JSON format:
{
  "insights": [
    {
      "icon": "📈",
      "title": "Insight title",
      "description": "Brief actionable recommendation",
      "priority": "high|medium|low"
    }
  ]
}

Focus on:
- Upload schedule optimization
- Content strategy
- Audience engagement
- Revenue optimization
- Growth opportunities`;

            const response = await this.apiClient.generateContent(prompt, geminiApiKey);
            const text = response.candidates[0].content.parts[0].text;
            const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
            const result = JSON.parse(cleanText);

            this.displayInsights(result.insights);

        } catch (error) {
            console.error('Insights generation error:', error);
            insightsList.innerHTML = '<p class="cai-no-data">Failed to generate insights</p>';
        }
    }

    displayInsights(insights) {
        const insightsList = document.getElementById('cai-insights-list');
        if (!insightsList) return;

        const html = insights.map(insight => `
      <div class="cai-insight cai-insight-${insight.priority}">
        <div class="cai-insight-icon">${insight.icon}</div>
        <div class="cai-insight-content">
          <div class="cai-insight-title">${insight.title}</div>
          <div class="cai-insight-desc">${insight.description}</div>
        </div>
      </div>
    `).join('');

        insightsList.innerHTML = html;
    }

    loadTopVideos() {
        // Scrape top videos from dashboard
        const videoElements = document.querySelectorAll('ytcp-video-row');
        const topVideos = Array.from(videoElements).slice(0, 5);

        const videosContainer = document.getElementById('cai-top-videos');
        if (!videosContainer || topVideos.length === 0) {
            videosContainer.innerHTML = '<p class="cai-no-data">No video data available</p>';
            return;
        }

        const html = topVideos.map((videoEl, index) => {
            const title = videoEl.querySelector('[id^="video-title"]')?.textContent?.trim() || 'Untitled';
            const views = videoEl.querySelector('[aria-label*="views"]')?.textContent?.trim() || '0';
            const thumbnail = videoEl.querySelector('img')?.src || '';

            return `
        <div class="cai-video-item">
          <div class="cai-video-rank">#${index + 1}</div>
          <img src="${thumbnail}" alt="${title}" class="cai-video-thumb">
          <div class="cai-video-info">
            <div class="cai-video-title">${title}</div>
            <div class="cai-video-stats">${views}</div>
          </div>
        </div>
      `;
        }).join('');

        videosContainer.innerHTML = html;
    }

    handleQuickAction(action) {
        switch (action) {
            case 'generate-script':
                window.location.href = 'https://studio.youtube.com/channel/upload';
                break;
            case 'analyze-thumbnail':
                this.showToast('Thumbnail Analyzer - Coming soon!', 'info');
                break;
            case 'keyword-research':
                this.showToast('Keyword Research - Coming soon!', 'info');
                break;
            case 'repurpose-content':
                this.showToast('Content Repurposing - Coming soon!', 'info');
                break;
        }
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `cai-toast cai-toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    showError(message) {
        this.showToast(message, 'error');
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PerformanceDashboard;
}

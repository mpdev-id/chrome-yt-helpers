// CreatorAI Studio - Video Stats Overlay Module
// Display comprehensive video statistics while watching (like vidIQ)

class VideoStatsOverlay {
    constructor(apiClient) {
        this.apiClient = apiClient;
        this.container = null;
        this.videoData = null;
        this.isCollapsed = false;
    }

    init() {
        if (!this.isWatchPage()) return;

        this.waitForElement('#secondary', () => {
            this.injectOverlay();
            this.loadVideoStats();
        });

        // Re-load stats when video changes (YouTube SPA)
        this.observeVideoChanges();
    }

    isWatchPage() {
        return window.location.href.includes('youtube.com/watch');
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

    injectOverlay() {
        if (document.querySelector('.cai-video-stats')) return;

        const secondary = document.querySelector('#secondary');
        if (!secondary) return;

        this.container = document.createElement('div');
        this.container.className = 'cai-video-stats';
        this.container.innerHTML = this.getHTML();

        // Insert at top of sidebar
        secondary.insertBefore(this.container, secondary.firstChild);

        this.attachEvents();
    }

    getHTML() {
        return `
      <div class="cai-stats-panel">
        <div class="cai-stats-header">
          <div class="cai-stats-title">
            <img src="${chrome.runtime.getURL('assets/icon48.png')}" width="20" height="20" alt="CreatorAI">
            <span>Video Analytics</span>
          </div>
          <div class="cai-stats-actions">
            <button class="cai-btn-icon" id="cai-refresh-stats" title="Refresh">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
              </svg>
            </button>
            <button class="cai-toggle-btn" id="cai-toggle-stats">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="cai-stats-content">
          <!-- Quick Stats -->
          <div class="cai-quick-stats">
            <div class="cai-stat-item">
              <div class="cai-stat-label">Views</div>
              <div class="cai-stat-value" id="cai-views">
                <span class="cai-skeleton-text">Loading...</span>
              </div>
            </div>

            <div class="cai-stat-item">
              <div class="cai-stat-label">Likes</div>
              <div class="cai-stat-value" id="cai-likes">
                <span class="cai-skeleton-text">Loading...</span>
              </div>
            </div>

            <div class="cai-stat-item">
              <div class="cai-stat-label">Engagement</div>
              <div class="cai-stat-value" id="cai-engagement">
                <span class="cai-skeleton-text">Loading...</span>
              </div>
            </div>
          </div>

          <!-- Detailed Stats -->
          <div class="cai-detailed-stats">
            <div class="cai-stat-row">
              <span class="cai-stat-row-label">Published</span>
              <span class="cai-stat-row-value" id="cai-published">-</span>
            </div>

            <div class="cai-stat-row">
              <span class="cai-stat-row-label">Duration</span>
              <span class="cai-stat-row-value" id="cai-duration">-</span>
            </div>

            <div class="cai-stat-row">
              <span class="cai-stat-row-label">Comments</span>
              <span class="cai-stat-row-value" id="cai-comments">-</span>
            </div>

            <div class="cai-stat-row">
              <span class="cai-stat-row-label">Subscribers</span>
              <span class="cai-stat-row-value" id="cai-subscribers">-</span>
            </div>
          </div>

          <!-- Performance Metrics -->
          <div class="cai-performance-section">
            <h4 class="cai-section-title">📊 Performance</h4>
            
            <div class="cai-metric-bar">
              <div class="cai-metric-bar-label">
                <span>Views per Hour</span>
                <span id="cai-vph">-</span>
              </div>
              <div class="cai-metric-bar-track">
                <div class="cai-metric-bar-fill" id="cai-vph-bar" style="width: 0%"></div>
              </div>
            </div>

            <div class="cai-metric-bar">
              <div class="cai-metric-bar-label">
                <span>Engagement Rate</span>
                <span id="cai-engagement-rate">-</span>
              </div>
              <div class="cai-metric-bar-track">
                <div class="cai-metric-bar-fill" id="cai-engagement-bar" style="width: 0%"></div>
              </div>
            </div>

            <div class="cai-metric-bar">
              <div class="cai-metric-bar-label">
                <span>Like Ratio</span>
                <span id="cai-like-ratio">-</span>
              </div>
              <div class="cai-metric-bar-track">
                <div class="cai-metric-bar-fill" id="cai-like-bar" style="width: 0%"></div>
              </div>
            </div>
          </div>

          <!-- Tags Section -->
          <div class="cai-tags-section">
            <h4 class="cai-section-title">🏷️ Tags</h4>
            <div class="cai-tags-list" id="cai-tags-list">
              <span class="cai-skeleton-text">Loading tags...</span>
            </div>
          </div>

          <!-- SEO Score -->
          <div class="cai-seo-section">
            <h4 class="cai-section-title">🎯 SEO Score</h4>
            <div class="cai-seo-score-display">
              <div class="cai-seo-score-circle" id="cai-seo-score-circle">
                <span id="cai-seo-score">-</span>
              </div>
              <div class="cai-seo-score-details">
                <div class="cai-seo-check" id="cai-seo-title">
                  <span class="cai-seo-icon">⏳</span>
                  <span>Title optimization</span>
                </div>
                <div class="cai-seo-check" id="cai-seo-desc">
                  <span class="cai-seo-icon">⏳</span>
                  <span>Description quality</span>
                </div>
                <div class="cai-seo-check" id="cai-seo-tags">
                  <span class="cai-seo-icon">⏳</span>
                  <span>Tags optimization</span>
                </div>
              </div>
            </div>
          </div>

          <!-- AI Insights -->
          <div class="cai-insights-section">
            <h4 class="cai-section-title">💡 AI Insights</h4>
            <div class="cai-insights-list" id="cai-insights-list">
              <div class="cai-insight-skeleton">
                <div class="cai-skeleton-line"></div>
                <div class="cai-skeleton-line short"></div>
              </div>
            </div>
            <button class="cai-btn-secondary" id="cai-generate-insights" style="margin-top: 8px;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 3a9 9 0 0 1 9 9"/>
              </svg>
              <span>Generate Insights</span>
            </button>
          </div>
        </div>
      </div>
    `;
    }

    attachEvents() {
        // Toggle collapse
        const toggleBtn = document.getElementById('cai-toggle-stats');
        const content = this.container.querySelector('.cai-stats-content');
        toggleBtn?.addEventListener('click', () => {
            this.isCollapsed = !this.isCollapsed;
            content.style.display = this.isCollapsed ? 'none' : 'block';
            toggleBtn.classList.toggle('expanded', !this.isCollapsed);
        });

        // Refresh stats
        const refreshBtn = document.getElementById('cai-refresh-stats');
        refreshBtn?.addEventListener('click', () => this.loadVideoStats());

        // Generate insights
        const insightsBtn = document.getElementById('cai-generate-insights');
        insightsBtn?.addEventListener('click', () => this.generateInsights());
    }

    async loadVideoStats() {
        try {
            // Extract video ID from URL
            const videoId = new URLSearchParams(window.location.search).get('v');
            if (!videoId) return;

            // Scrape data from page
            const stats = this.scrapePageData();

            // Update UI
            this.updateQuickStats(stats);
            this.updateDetailedStats(stats);
            this.updatePerformanceMetrics(stats);
            this.updateTags(stats);
            this.calculateSEOScore(stats);

            this.videoData = stats;

        } catch (error) {
            console.error('Stats loading error:', error);
            window.CAIErrorHandler?.showError(error, { feature: 'Video Stats' });
        }
    }

    scrapePageData() {
        const stats = {};

        // Views
        const viewsElement = document.querySelector('ytd-video-view-count-renderer .view-count');
        stats.views = this.parseNumber(viewsElement?.textContent) || 0;

        // Likes
        const likeButton = document.querySelector('like-button-view-model button[aria-label*="like"]');
        stats.likes = this.parseNumber(likeButton?.getAttribute('aria-label')) || 0;

        // Comments
        const commentsElement = document.querySelector('ytd-comments-header-renderer #count .count-text');
        stats.comments = this.parseNumber(commentsElement?.textContent) || 0;

        // Published date
        const dateElement = document.querySelector('#info-strings yt-formatted-string');
        stats.publishedText = dateElement?.textContent?.trim() || 'Unknown';
        stats.publishedDate = this.parsePublishedDate(stats.publishedText);

        // Duration
        const durationElement = document.querySelector('.ytp-time-duration');
        stats.duration = durationElement?.textContent?.trim() || '0:00';

        // Channel subscribers
        const subsElement = document.querySelector('#owner-sub-count');
        stats.subscribers = this.parseNumber(subsElement?.textContent) || 0;

        // Title
        const titleElement = document.querySelector('h1.ytd-watch-metadata yt-formatted-string');
        stats.title = titleElement?.textContent?.trim() || '';

        // Description
        const descElement = document.querySelector('ytd-text-inline-expander #description-inline-expander yt-attributed-string');
        stats.description = descElement?.textContent?.trim() || '';

        // Tags (from meta tags)
        const metaTags = document.querySelector('meta[name="keywords"]');
        stats.tags = metaTags?.content?.split(',').map(t => t.trim()).filter(t => t) || [];

        return stats;
    }

    parseNumber(text) {
        if (!text) return 0;

        const match = text.match(/[\d,\.]+/);
        if (!match) return 0;

        const num = match[0].replace(/,/g, '');

        // Handle K, M, B suffixes
        if (text.includes('K')) return parseFloat(num) * 1000;
        if (text.includes('M')) return parseFloat(num) * 1000000;
        if (text.includes('B')) return parseFloat(num) * 1000000000;

        return parseFloat(num);
    }

    parsePublishedDate(text) {
        const now = new Date();

        if (text.includes('hour')) {
            const hours = parseInt(text);
            return new Date(now - hours * 60 * 60 * 1000);
        }
        if (text.includes('day')) {
            const days = parseInt(text);
            return new Date(now - days * 24 * 60 * 60 * 1000);
        }
        if (text.includes('week')) {
            const weeks = parseInt(text);
            return new Date(now - weeks * 7 * 24 * 60 * 60 * 1000);
        }
        if (text.includes('month')) {
            const months = parseInt(text);
            return new Date(now - months * 30 * 24 * 60 * 60 * 1000);
        }
        if (text.includes('year')) {
            const years = parseInt(text);
            return new Date(now - years * 365 * 24 * 60 * 60 * 1000);
        }

        return now;
    }

    updateQuickStats(stats) {
        // Views
        const viewsEl = document.getElementById('cai-views');
        if (viewsEl) viewsEl.textContent = this.formatNumber(stats.views);

        // Likes
        const likesEl = document.getElementById('cai-likes');
        if (likesEl) likesEl.textContent = this.formatNumber(stats.likes);

        // Engagement
        const engagement = stats.views > 0 ? ((stats.likes + stats.comments) / stats.views * 100).toFixed(2) : 0;
        const engagementEl = document.getElementById('cai-engagement');
        if (engagementEl) engagementEl.textContent = `${engagement}%`;
    }

    updateDetailedStats(stats) {
        // Published
        const publishedEl = document.getElementById('cai-published');
        if (publishedEl) publishedEl.textContent = stats.publishedText;

        // Duration
        const durationEl = document.getElementById('cai-duration');
        if (durationEl) durationEl.textContent = stats.duration;

        // Comments
        const commentsEl = document.getElementById('cai-comments');
        if (commentsEl) commentsEl.textContent = this.formatNumber(stats.comments);

        // Subscribers
        const subsEl = document.getElementById('cai-subscribers');
        if (subsEl) subsEl.textContent = this.formatNumber(stats.subscribers);
    }

    updatePerformanceMetrics(stats) {
        // Calculate views per hour
        const hoursSincePublish = (new Date() - stats.publishedDate) / (1000 * 60 * 60);
        const vph = hoursSincePublish > 0 ? Math.round(stats.views / hoursSincePublish) : 0;

        const vphEl = document.getElementById('cai-vph');
        const vphBar = document.getElementById('cai-vph-bar');
        if (vphEl) vphEl.textContent = this.formatNumber(vph);
        if (vphBar) {
            const vphPercent = Math.min((vph / 1000) * 100, 100);
            vphBar.style.width = `${vphPercent}%`;
            vphBar.className = `cai-metric-bar-fill ${this.getPerformanceClass(vphPercent)}`;
        }

        // Engagement rate
        const engagementRate = stats.views > 0 ? ((stats.likes + stats.comments) / stats.views * 100) : 0;
        const engagementEl = document.getElementById('cai-engagement-rate');
        const engagementBar = document.getElementById('cai-engagement-bar');
        if (engagementEl) engagementEl.textContent = `${engagementRate.toFixed(2)}%`;
        if (engagementBar) {
            const engagementPercent = Math.min(engagementRate * 10, 100);
            engagementBar.style.width = `${engagementPercent}%`;
            engagementBar.className = `cai-metric-bar-fill ${this.getPerformanceClass(engagementPercent)}`;
        }

        // Like ratio
        const likeRatio = stats.views > 0 ? (stats.likes / stats.views * 100) : 0;
        const likeRatioEl = document.getElementById('cai-like-ratio');
        const likeBar = document.getElementById('cai-like-bar');
        if (likeRatioEl) likeRatioEl.textContent = `${likeRatio.toFixed(2)}%`;
        if (likeBar) {
            const likePercent = Math.min(likeRatio * 20, 100);
            likeBar.style.width = `${likePercent}%`;
            likeBar.className = `cai-metric-bar-fill ${this.getPerformanceClass(likePercent)}`;
        }
    }

    getPerformanceClass(percent) {
        if (percent >= 70) return 'cai-bar-excellent';
        if (percent >= 50) return 'cai-bar-good';
        if (percent >= 30) return 'cai-bar-fair';
        return 'cai-bar-poor';
    }

    updateTags(stats) {
        const tagsListEl = document.getElementById('cai-tags-list');
        if (!tagsListEl) return;

        if (stats.tags.length === 0) {
            tagsListEl.innerHTML = '<span class="cai-no-tags">No tags found</span>';
            return;
        }

        const html = stats.tags.slice(0, 10).map(tag =>
            `<span class="cai-tag-item">${tag}</span>`
        ).join('');

        tagsListEl.innerHTML = html;
    }

    calculateSEOScore(stats) {
        let score = 0;
        const checks = {};

        // Title (max 30 points)
        if (stats.title.length >= 30 && stats.title.length <= 70) {
            score += 15;
            checks.title = 'good';
        } else {
            checks.title = 'warning';
        }

        if (/\d/.test(stats.title)) {
            score += 5;
            checks.title = 'good';
        }

        if (stats.title.split(' ').length >= 5) {
            score += 10;
        }

        // Description (max 30 points)
        if (stats.description.length >= 200) {
            score += 15;
            checks.desc = 'good';
        } else {
            checks.desc = 'warning';
        }

        if (stats.description.includes('http')) {
            score += 5;
        }

        if (/\d{1,2}:\d{2}/.test(stats.description)) {
            score += 10;
            checks.desc = 'good';
        }

        // Tags (max 40 points)
        if (stats.tags.length >= 10) {
            score += 20;
            checks.tags = 'good';
        } else if (stats.tags.length >= 5) {
            score += 10;
            checks.tags = 'warning';
        } else {
            checks.tags = 'error';
        }

        if (stats.tags.some(tag => tag.split(' ').length >= 3)) {
            score += 10;
        }

        if (stats.tags.length <= 15) {
            score += 10;
        }

        // Update UI
        const scoreEl = document.getElementById('cai-seo-score');
        const scoreCircle = document.getElementById('cai-seo-score-circle');
        if (scoreEl) scoreEl.textContent = score;
        if (scoreCircle) {
            scoreCircle.className = `cai-seo-score-circle ${this.getScoreClass(score)}`;
        }

        // Update checks
        this.updateSEOCheck('cai-seo-title', checks.title);
        this.updateSEOCheck('cai-seo-desc', checks.desc);
        this.updateSEOCheck('cai-seo-tags', checks.tags);
    }

    updateSEOCheck(id, status) {
        const el = document.getElementById(id);
        if (!el) return;

        const icon = el.querySelector('.cai-seo-icon');
        if (!icon) return;

        const icons = {
            good: '✅',
            warning: '⚠️',
            error: '❌'
        };

        icon.textContent = icons[status] || '⏳';
    }

    getScoreClass(score) {
        if (score >= 80) return 'cai-score-excellent';
        if (score >= 60) return 'cai-score-good';
        if (score >= 40) return 'cai-score-fair';
        return 'cai-score-poor';
    }

    async generateInsights() {
        if (!this.videoData) return;

        const btn = document.getElementById('cai-generate-insights');
        const originalHTML = btn.innerHTML;

        try {
            btn.disabled = true;
            btn.innerHTML = '<svg class="cai-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a9 9 0 0 1 9 9"/></svg><span>Generating...</span>';

            const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
            if (!geminiApiKey) {
                throw new Error('Please set your Gemini API key first');
            }

            const prompt = `Analyze this YouTube video performance and provide 3-4 actionable insights:

Title: ${this.videoData.title}
Views: ${this.videoData.views}
Likes: ${this.videoData.likes}
Comments: ${this.videoData.comments}
Published: ${this.videoData.publishedText}
Duration: ${this.videoData.duration}
Tags: ${this.videoData.tags.join(', ')}

Provide insights as JSON:
{
  "insights": [
    {
      "icon": "📈",
      "title": "Insight title",
      "description": "Brief actionable insight"
    }
  ]
}

Focus on: performance, engagement, SEO, growth opportunities`;

            const response = await this.apiClient.generateContent(prompt, geminiApiKey);
            const text = response.candidates[0].content.parts[0].text;
            const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
            const result = JSON.parse(cleanText);

            this.displayInsights(result.insights);

        } catch (error) {
            console.error('Insights generation error:', error);
            window.CAIErrorHandler?.showError(error, { feature: 'Video Stats Insights' });
        } finally {
            btn.disabled = false;
            btn.innerHTML = originalHTML;
        }
    }

    displayInsights(insights) {
        const insightsList = document.getElementById('cai-insights-list');
        if (!insightsList) return;

        const html = insights.map(insight => `
      <div class="cai-insight-item">
        <span class="cai-insight-icon">${insight.icon}</span>
        <div class="cai-insight-content">
          <div class="cai-insight-title">${insight.title}</div>
          <div class="cai-insight-desc">${insight.description}</div>
        </div>
      </div>
    `).join('');

        insightsList.innerHTML = html;
    }

    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    observeVideoChanges() {
        let lastVideoId = new URLSearchParams(window.location.search).get('v');

        const observer = new MutationObserver(() => {
            const currentVideoId = new URLSearchParams(window.location.search).get('v');
            if (currentVideoId && currentVideoId !== lastVideoId) {
                lastVideoId = currentVideoId;
                setTimeout(() => this.loadVideoStats(), 1000);
            }
        });

        observer.observe(document.body, { childList: true, subtree: true });
    }
}

// Make sure class is available globally
window.VideoStatsOverlay = VideoStatsOverlay;

// Export for CommonJS if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VideoStatsOverlay;
}

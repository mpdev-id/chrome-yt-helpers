// CreatorAI Studio - Video Score Cards Module
// Display score overlay on all YouTube video thumbnails

class VideoScoreCards {
    constructor() {
        this.processedVideos = new Set();
        this.observer = null;
    }

    init() {
        if (this.isStudioPage()) return;

        // Initial scan
        this.scanAndAddScores();

        // Observe for new videos (infinite scroll, navigation)
        this.observeNewVideos();
    }

    isStudioPage() {
        return window.location.href.includes('studio.youtube.com');
    }

    scanAndAddScores() {
        // Find all video renderers
        const videoSelectors = [
            'ytd-video-renderer',           // Search results, channel videos
            'ytd-grid-video-renderer',      // Grid layout (channel, home)
            'ytd-compact-video-renderer',   // Sidebar recommendations
            'ytd-rich-item-renderer',       // Home page
            'ytd-playlist-video-renderer'   // Playlist videos
        ];

        videoSelectors.forEach(selector => {
            const videos = document.querySelectorAll(selector);
            videos.forEach(video => this.addScoreCard(video));
        });
    }

    addScoreCard(videoElement) {
        // Check if already processed
        const videoId = this.getVideoId(videoElement);
        if (!videoId || this.processedVideos.has(videoId)) return;

        // Find thumbnail container
        const thumbnail = videoElement.querySelector('#thumbnail, ytd-thumbnail');
        if (!thumbnail) return;

        // Extract video data
        const data = this.extractVideoData(videoElement);
        if (!data) return;

        // Calculate score
        const score = this.calculateScore(data);

        // Create score card
        const scoreCard = this.createScoreCard(score, data);

        // Add to thumbnail
        const thumbnailContainer = thumbnail.querySelector('a, #thumbnail');
        if (thumbnailContainer) {
            // Remove existing score card if any
            const existing = thumbnailContainer.querySelector('.cai-score-card');
            if (existing) existing.remove();

            thumbnailContainer.style.position = 'relative';
            thumbnailContainer.appendChild(scoreCard);
        }

        this.processedVideos.add(videoId);
    }

    getVideoId(videoElement) {
        // Try to get video ID from various attributes
        const link = videoElement.querySelector('a#thumbnail, a.ytd-thumbnail');
        if (!link) return null;

        const href = link.getAttribute('href');
        if (!href) return null;

        const match = href.match(/[?&]v=([^&]+)/);
        return match ? match[1] : null;
    }

    extractVideoData(videoElement) {
        const data = {};

        // Title
        const titleElement = videoElement.querySelector('#video-title, .ytd-video-renderer #video-title');
        data.title = titleElement?.textContent?.trim() || '';

        // Views
        const viewsElement = videoElement.querySelector('#metadata-line span:first-child, .ytd-video-meta-block span:first-child');
        data.views = this.parseNumber(viewsElement?.textContent) || 0;

        // Upload date
        const dateElement = videoElement.querySelector('#metadata-line span:last-child, .ytd-video-meta-block span:last-child');
        data.uploadDate = dateElement?.textContent?.trim() || '';

        // Duration
        const durationElement = videoElement.querySelector('ytd-thumbnail-overlay-time-status-renderer span, .ytd-thumbnail-overlay-time-status-renderer');
        data.duration = durationElement?.textContent?.trim() || '';

        // Channel name
        const channelElement = videoElement.querySelector('#channel-name a, ytd-channel-name a');
        data.channel = channelElement?.textContent?.trim() || '';

        // Description/snippet
        const descElement = videoElement.querySelector('#description-text, .ytd-video-renderer #description-text');
        data.description = descElement?.textContent?.trim() || '';

        return data;
    }

    parseNumber(text) {
        if (!text) return 0;

        const match = text.match(/[\d,\.]+/);
        if (!match) return 0;

        const num = match[0].replace(/,/g, '');

        if (text.includes('K')) return parseFloat(num) * 1000;
        if (text.includes('M')) return parseFloat(num) * 1000000;
        if (text.includes('B')) return parseFloat(num) * 1000000000;

        return parseFloat(num);
    }

    calculateScore(data) {
        let score = 0;
        const factors = {};

        // Title quality (0-30 points)
        if (data.title.length >= 30 && data.title.length <= 70) {
            score += 15;
            factors.titleLength = 15;
        } else if (data.title.length >= 20) {
            score += 8;
            factors.titleLength = 8;
        }

        // Numbers in title (engagement boost)
        if (/\d/.test(data.title)) {
            score += 8;
            factors.titleNumbers = 8;
        }

        // Power words
        const powerWords = ['how', 'why', 'what', 'best', 'top', 'guide', 'tutorial', 'tips', 'secrets', 'ultimate'];
        if (powerWords.some(word => data.title.toLowerCase().includes(word))) {
            score += 7;
            factors.powerWords = 7;
        }

        // Views performance (0-40 points)
        const viewsScore = this.calculateViewsScore(data.views, data.uploadDate);
        score += viewsScore;
        factors.views = viewsScore;

        // Duration optimization (0-15 points)
        const durationMinutes = this.parseDuration(data.duration);
        if (durationMinutes >= 8 && durationMinutes <= 15) {
            score += 15; // Sweet spot for engagement
            factors.duration = 15;
        } else if (durationMinutes >= 5 && durationMinutes <= 20) {
            score += 10;
            factors.duration = 10;
        } else if (durationMinutes > 0) {
            score += 5;
            factors.duration = 5;
        }

        // Description presence (0-15 points)
        if (data.description.length > 100) {
            score += 15;
            factors.description = 15;
        } else if (data.description.length > 50) {
            score += 8;
            factors.description = 8;
        }

        return {
            total: Math.min(Math.round(score), 100),
            factors: factors
        };
    }

    calculateViewsScore(views, uploadDate) {
        // Parse upload date to estimate age
        const ageInDays = this.parseUploadAge(uploadDate);
        if (ageInDays === 0) return 20; // Default for unknown

        // Calculate views per day
        const viewsPerDay = views / ageInDays;

        // Score based on VPD
        if (viewsPerDay >= 10000) return 40;
        if (viewsPerDay >= 5000) return 35;
        if (viewsPerDay >= 1000) return 30;
        if (viewsPerDay >= 500) return 25;
        if (viewsPerDay >= 100) return 20;
        if (viewsPerDay >= 50) return 15;
        return 10;
    }

    parseUploadAge(dateText) {
        if (!dateText) return 1;

        if (dateText.includes('hour')) {
            const hours = parseInt(dateText) || 1;
            return Math.max(hours / 24, 0.1);
        }
        if (dateText.includes('day')) {
            return parseInt(dateText) || 1;
        }
        if (dateText.includes('week')) {
            const weeks = parseInt(dateText) || 1;
            return weeks * 7;
        }
        if (dateText.includes('month')) {
            const months = parseInt(dateText) || 1;
            return months * 30;
        }
        if (dateText.includes('year')) {
            const years = parseInt(dateText) || 1;
            return years * 365;
        }

        return 1;
    }

    parseDuration(durationText) {
        if (!durationText) return 0;

        const parts = durationText.split(':').map(p => parseInt(p) || 0);

        if (parts.length === 3) {
            // HH:MM:SS
            return parts[0] * 60 + parts[1] + parts[2] / 60;
        } else if (parts.length === 2) {
            // MM:SS
            return parts[0] + parts[1] / 60;
        }

        return 0;
    }

    createScoreCard(score, data) {
        const card = document.createElement('div');
        card.className = 'cai-score-card';

        const scoreClass = this.getScoreClass(score.total);
        const scoreColor = this.getScoreColor(score.total);

        card.innerHTML = `
      <div class="cai-score-badge ${scoreClass}">
        <div class="cai-score-value">${score.total}</div>
        <div class="cai-score-label">Score</div>
      </div>
      <div class="cai-score-tooltip">
        <div class="cai-tooltip-header">
          <span class="cai-tooltip-score" style="color: ${scoreColor}">${score.total}/100</span>
          <span class="cai-tooltip-rating">${this.getScoreRating(score.total)}</span>
        </div>
        <div class="cai-tooltip-factors">
          ${this.renderFactors(score.factors)}
        </div>
        <div class="cai-tooltip-footer">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 3a9 9 0 0 1 9 9"/>
          </svg>
          <span>CreatorAI Score</span>
        </div>
      </div>
    `;

        return card;
    }

    renderFactors(factors) {
        const factorLabels = {
            titleLength: 'Title Length',
            titleNumbers: 'Numbers in Title',
            powerWords: 'Power Words',
            views: 'View Performance',
            duration: 'Duration',
            description: 'Description'
        };

        return Object.entries(factors)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 4) // Top 4 factors
            .map(([key, value]) => `
        <div class="cai-tooltip-factor">
          <span class="cai-factor-label">${factorLabels[key] || key}</span>
          <span class="cai-factor-value">+${value}</span>
        </div>
      `).join('');
    }

    getScoreClass(score) {
        if (score >= 80) return 'cai-score-excellent';
        if (score >= 60) return 'cai-score-good';
        if (score >= 40) return 'cai-score-fair';
        return 'cai-score-poor';
    }

    getScoreColor(score) {
        if (score >= 80) return '#10b981';
        if (score >= 60) return '#3b82f6';
        if (score >= 40) return '#f59e0b';
        return '#ef4444';
    }

    getScoreRating(score) {
        if (score >= 80) return 'Excellent ✓';
        if (score >= 60) return 'Good';
        if (score >= 40) return 'Fair';
        return 'Needs Work';
    }

    observeNewVideos() {
        // Observe DOM changes for new videos (infinite scroll, navigation)
        this.observer = new MutationObserver((mutations) => {
            // Debounce to avoid excessive processing
            clearTimeout(this.scanTimeout);
            this.scanTimeout = setTimeout(() => {
                this.scanAndAddScores();
            }, 500);
        });

        this.observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Re-scan on navigation (YouTube SPA)
        let lastUrl = location.href;
        new MutationObserver(() => {
            const url = location.href;
            if (url !== lastUrl) {
                lastUrl = url;
                this.processedVideos.clear();
                setTimeout(() => this.scanAndAddScores(), 1000);
            }
        }).observe(document, { subtree: true, childList: true });
    }
}

// Make sure class is available globally
window.VideoScoreCards = VideoScoreCards;

// Export for CommonJS if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VideoScoreCards;
}

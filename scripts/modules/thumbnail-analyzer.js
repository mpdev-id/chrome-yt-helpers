// CreatorAI Studio - Thumbnail Analyzer Module
// AI-powered thumbnail analysis and optimization

class ThumbnailAnalyzer {
    constructor(apiClient) {
        this.apiClient = apiClient;
        this.container = null;
        this.currentThumbnail = null;
    }

    init() {
        if (!this.isVideoPage()) return;

        this.waitForElement('ytcp-video-metadata-editor', () => {
            this.injectUI();
        });
    }

    isVideoPage() {
        return window.location.href.includes('studio.youtube.com/video/');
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

    injectUI() {
        if (document.querySelector('.cai-thumbnail-analyzer')) return;

        const metadataEditor = document.querySelector('ytcp-video-metadata-editor');
        if (!metadataEditor) return;

        this.container = document.createElement('div');
        this.container.className = 'cai-thumbnail-analyzer';
        this.container.innerHTML = this.getHTML();

        // Insert after thumbnail section
        const thumbnailSection = document.querySelector('ytcp-video-thumbnail-with-info');
        if (thumbnailSection) {
            thumbnailSection.parentNode.insertBefore(this.container, thumbnailSection.nextSibling);
        } else {
            metadataEditor.appendChild(this.container);
        }

        this.attachEvents();
    }

    getHTML() {
        return `
      <div class="cai-panel">
        <div class="cai-panel-header">
          <div class="cai-panel-title">
            <span>🎨 AI Thumbnail Analyzer</span>
            <span class="cai-badge cai-badge-pro">PRO</span>
          </div>
          <button class="cai-toggle-btn" data-action="toggle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 9l6 6 6-6"/>
            </svg>
          </button>
        </div>

        <div class="cai-panel-content" style="display: none;">
          <div class="cai-upload-section">
            <div class="cai-upload-options">
              <button class="cai-upload-btn" id="cai-upload-thumbnail">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                <span>Upload Thumbnail</span>
              </button>
              <input type="file" id="cai-thumbnail-file" accept="image/*" style="display: none;">

              <button class="cai-upload-btn" id="cai-analyze-current">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
                <span>Analyze Current</span>
              </button>

              <button class="cai-upload-btn" id="cai-screenshot-video">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <polyline points="21 15 16 10 5 21"/>
                </svg>
                <span>From Video Frame</span>
              </button>
            </div>
          </div>

          <!-- Preview Section -->
          <div class="cai-thumbnail-preview" id="cai-thumbnail-preview" style="display: none;">
            <div class="cai-preview-header">
              <span>Preview</span>
              <button class="cai-btn-icon" id="cai-remove-thumbnail">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <img id="cai-thumbnail-img" class="cai-thumbnail-img" alt="Thumbnail preview">
            <button class="cai-btn-primary" id="cai-analyze-btn" style="margin-top: 12px;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 3a9 9 0 0 1 9 9"/>
              </svg>
              <span>Analyze Thumbnail</span>
            </button>
          </div>

          <!-- Analysis Results -->
          <div class="cai-analysis-results" id="cai-analysis-results" style="display: none;">
            <div class="cai-score-overview">
              <div class="cai-score-card">
                <div class="cai-score-label">Overall Score</div>
                <div class="cai-score-value" id="cai-overall-score">0</div>
                <div class="cai-score-rating" id="cai-score-rating">Analyzing...</div>
              </div>

              <div class="cai-score-breakdown">
                <div class="cai-score-item">
                  <span class="cai-score-item-label">Text Readability</span>
                  <div class="cai-score-bar">
                    <div class="cai-score-bar-fill" id="cai-score-text" style="width: 0%"></div>
                  </div>
                  <span class="cai-score-item-value" id="cai-score-text-value">0/100</span>
                </div>

                <div class="cai-score-item">
                  <span class="cai-score-item-label">Color Contrast</span>
                  <div class="cai-score-bar">
                    <div class="cai-score-bar-fill" id="cai-score-contrast" style="width: 0%"></div>
                  </div>
                  <span class="cai-score-item-value" id="cai-score-contrast-value">0/100</span>
                </div>

                <div class="cai-score-item">
                  <span class="cai-score-item-label">Visual Appeal</span>
                  <div class="cai-score-bar">
                    <div class="cai-score-bar-fill" id="cai-score-appeal" style="width: 0%"></div>
                  </div>
                  <span class="cai-score-item-value" id="cai-score-appeal-value">0/100</span>
                </div>

                <div class="cai-score-item">
                  <span class="cai-score-item-label">Composition</span>
                  <div class="cai-score-bar">
                    <div class="cai-score-bar-fill" id="cai-score-composition" style="width: 0%"></div>
                  </div>
                  <span class="cai-score-item-value" id="cai-score-composition-value">0/100</span>
                </div>
              </div>
            </div>

            <div class="cai-analysis-details">
              <h4 class="cai-section-title">📊 Detailed Analysis</h4>
              <div id="cai-analysis-list" class="cai-analysis-list"></div>
            </div>

            <div class="cai-suggestions-box">
              <h4 class="cai-section-title">💡 Improvement Suggestions</h4>
              <div id="cai-suggestions-list" class="cai-suggestions-list"></div>
            </div>

            <div class="cai-ctr-prediction">
              <h4 class="cai-section-title">📈 CTR Prediction</h4>
              <div class="cai-ctr-content">
                <div class="cai-ctr-value" id="cai-ctr-value">0%</div>
                <div class="cai-ctr-label" id="cai-ctr-label">Estimated Click-Through Rate</div>
                <div class="cai-ctr-comparison" id="cai-ctr-comparison"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    }

    attachEvents() {
        // Toggle panel
        const toggleBtn = this.container.querySelector('[data-action="toggle"]');
        const content = this.container.querySelector('.cai-panel-content');
        toggleBtn?.addEventListener('click', () => {
            const isVisible = content.style.display !== 'none';
            content.style.display = isVisible ? 'none' : 'block';
            toggleBtn.classList.toggle('expanded', !isVisible);
        });

        // Upload thumbnail
        const uploadBtn = this.container.querySelector('#cai-upload-thumbnail');
        const fileInput = this.container.querySelector('#cai-thumbnail-file');
        uploadBtn?.addEventListener('click', () => fileInput?.click());
        fileInput?.addEventListener('change', (e) => this.handleFileUpload(e));

        // Analyze current thumbnail
        const analyzeCurrentBtn = this.container.querySelector('#cai-analyze-current');
        analyzeCurrentBtn?.addEventListener('click', () => this.analyzeCurrentThumbnail());

        // Screenshot from video
        const screenshotBtn = this.container.querySelector('#cai-screenshot-video');
        screenshotBtn?.addEventListener('click', () => this.showToast('Screenshot feature coming soon!', 'info'));

        // Remove thumbnail
        const removeBtn = this.container.querySelector('#cai-remove-thumbnail');
        removeBtn?.addEventListener('click', () => this.removeThumbnail());

        // Analyze button
        const analyzeBtn = this.container.querySelector('#cai-analyze-btn');
        analyzeBtn?.addEventListener('click', () => this.analyzeThumbnail());
    }

    handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            this.showToast('Please upload an image file', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.currentThumbnail = e.target.result;
            this.showThumbnailPreview(e.target.result);
        };
        reader.readAsDataURL(file);
    }

    analyzeCurrentThumbnail() {
        // Try to find current thumbnail in YouTube Studio
        const thumbnailImg = document.querySelector('ytcp-video-thumbnail img');
        if (!thumbnailImg || !thumbnailImg.src) {
            this.showToast('No thumbnail found. Please upload one.', 'error');
            return;
        }

        this.currentThumbnail = thumbnailImg.src;
        this.showThumbnailPreview(thumbnailImg.src);
    }

    showThumbnailPreview(src) {
        const preview = this.container.querySelector('#cai-thumbnail-preview');
        const img = this.container.querySelector('#cai-thumbnail-img');

        if (preview && img) {
            img.src = src;
            preview.style.display = 'block';
        }
    }

    removeThumbnail() {
        this.currentThumbnail = null;
        const preview = this.container.querySelector('#cai-thumbnail-preview');
        const results = this.container.querySelector('#cai-analysis-results');

        if (preview) preview.style.display = 'none';
        if (results) results.style.display = 'none';
    }

    async analyzeThumbnail() {
        if (!this.currentThumbnail) {
            this.showToast('Please upload or select a thumbnail first', 'error');
            return;
        }

        const btn = this.container.querySelector('#cai-analyze-btn');
        const originalHTML = btn.innerHTML;

        try {
            btn.disabled = true;
            btn.innerHTML = '<svg class="cai-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a9 9 0 0 1 9 9"/></svg><span>Analyzing...</span>';

            const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
            if (!geminiApiKey) {
                throw new Error('Please set your Gemini API key first');
            }

            // Convert image to base64 if needed
            const imageData = await this.prepareImageForAPI(this.currentThumbnail);

            // Analyze with Gemini Vision
            const analysis = await this.performAIAnalysis(imageData, geminiApiKey);

            // Display results
            this.displayAnalysisResults(analysis);

        } catch (error) {
            console.error('Thumbnail analysis error:', error);
            this.showToast(error.message || 'Failed to analyze thumbnail', 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = originalHTML;
        }
    }

    async prepareImageForAPI(imageSrc) {
        // If already base64, extract the data part
        if (imageSrc.startsWith('data:image')) {
            return imageSrc.split(',')[1];
        }

        // If URL, fetch and convert to base64
        try {
            const response = await fetch(imageSrc);
            const blob = await response.blob();
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    const base64 = reader.result.split(',')[1];
                    resolve(base64);
                };
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });
        } catch (error) {
            throw new Error('Failed to load image');
        }
    }

    async performAIAnalysis(imageData, apiKey) {
        const prompt = `Analyze this YouTube thumbnail and provide detailed feedback:

Evaluate these aspects (score each 0-100):
1. Text Readability - Is text clear, large enough, and easy to read?
2. Color Contrast - Do colors pop and create visual hierarchy?
3. Visual Appeal - Is it eye-catching and professional?
4. Composition - Is the layout balanced and well-composed?

Also provide:
- Overall score (average of above)
- Estimated CTR (1-15% range)
- CTR comparison (Below Average / Average / Above Average / Excellent)
- 5-7 specific improvement suggestions
- Detailed analysis points (what works, what doesn't)

Return as JSON:
{
  "scores": {
    "textReadability": 85,
    "colorContrast": 72,
    "visualAppeal": 90,
    "composition": 88,
    "overall": 84
  },
  "ctr": {
    "estimated": 8.5,
    "comparison": "Above Average"
  },
  "analysis": [
    {
      "aspect": "Text",
      "status": "good|warning|error",
      "comment": "Detailed observation"
    }
  ],
  "suggestions": [
    {
      "priority": "high|medium|low",
      "suggestion": "Specific actionable suggestion",
      "impact": "Expected improvement"
    }
  ]
}`;

        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`;

        const requestBody = {
            contents: [{
                parts: [
                    { text: prompt },
                    {
                        inline_data: {
                            mime_type: "image/jpeg",
                            data: imageData
                        }
                    }
                ]
            }]
        };

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const data = await response.json();
        const text = data.candidates[0].content.parts[0].text;
        const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(cleanText);
    }

    displayAnalysisResults(analysis) {
        const resultsContainer = this.container.querySelector('#cai-analysis-results');
        if (!resultsContainer) return;

        // Update overall score
        const overallScore = document.getElementById('cai-overall-score');
        const scoreRating = document.getElementById('cai-score-rating');
        if (overallScore) overallScore.textContent = analysis.scores.overall;
        if (scoreRating) {
            const rating = this.getScoreRating(analysis.scores.overall);
            scoreRating.textContent = rating.text;
            scoreRating.className = `cai-score-rating cai-rating-${rating.class}`;
        }

        // Update score bars
        this.updateScoreBar('text', analysis.scores.textReadability);
        this.updateScoreBar('contrast', analysis.scores.colorContrast);
        this.updateScoreBar('appeal', analysis.scores.visualAppeal);
        this.updateScoreBar('composition', analysis.scores.composition);

        // Display analysis points
        const analysisList = document.getElementById('cai-analysis-list');
        if (analysisList) {
            analysisList.innerHTML = analysis.analysis.map(item => `
        <div class="cai-analysis-item cai-analysis-${item.status}">
          <span class="cai-analysis-icon">${this.getStatusIcon(item.status)}</span>
          <div class="cai-analysis-content">
            <div class="cai-analysis-aspect">${item.aspect}</div>
            <div class="cai-analysis-comment">${item.comment}</div>
          </div>
        </div>
      `).join('');
        }

        // Display suggestions
        const suggestionsList = document.getElementById('cai-suggestions-list');
        if (suggestionsList) {
            suggestionsList.innerHTML = analysis.suggestions.map(item => `
        <div class="cai-suggestion-item cai-priority-${item.priority}">
          <div class="cai-suggestion-header">
            <span class="cai-priority-badge">${item.priority.toUpperCase()}</span>
            <span class="cai-suggestion-text">${item.suggestion}</span>
          </div>
          <div class="cai-suggestion-impact">💡 ${item.impact}</div>
        </div>
      `).join('');
        }

        // Update CTR prediction
        const ctrValue = document.getElementById('cai-ctr-value');
        const ctrComparison = document.getElementById('cai-ctr-comparison');
        if (ctrValue) ctrValue.textContent = `${analysis.ctr.estimated}%`;
        if (ctrComparison) {
            ctrComparison.textContent = analysis.ctr.comparison;
            ctrComparison.className = `cai-ctr-comparison cai-ctr-${analysis.ctr.comparison.toLowerCase().replace(' ', '-')}`;
        }

        resultsContainer.style.display = 'block';
    }

    updateScoreBar(type, score) {
        const bar = document.getElementById(`cai-score-${type}`);
        const value = document.getElementById(`cai-score-${type}-value`);

        if (bar) {
            bar.style.width = `${score}%`;
            bar.className = `cai-score-bar-fill cai-score-${this.getScoreClass(score)}`;
        }
        if (value) value.textContent = `${score}/100`;
    }

    getScoreClass(score) {
        if (score >= 80) return 'excellent';
        if (score >= 60) return 'good';
        if (score >= 40) return 'fair';
        return 'poor';
    }

    getScoreRating(score) {
        if (score >= 80) return { text: 'Excellent ✓', class: 'excellent' };
        if (score >= 60) return { text: 'Good', class: 'good' };
        if (score >= 40) return { text: 'Fair', class: 'fair' };
        return { text: 'Needs Work', class: 'poor' };
    }

    getStatusIcon(status) {
        const icons = {
            good: '✅',
            warning: '⚠️',
            error: '❌'
        };
        return icons[status] || 'ℹ️';
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `cai-toast cai-toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }
}

// Make sure class is available globally
window.ThumbnailAnalyzer = ThumbnailAnalyzer;

// Export for CommonJS if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThumbnailAnalyzer;
}

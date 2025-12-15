// CreatorAI Studio - Shorts Optimizer Module
// Optimize content for YouTube Shorts

class ShortsOptimizer {
    constructor(apiClient) {
        this.apiClient = apiClient;
        this.container = null;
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
        if (document.querySelector('.cai-shorts-optimizer')) return;

        const metadataEditor = document.querySelector('ytcp-video-metadata-editor');
        if (!metadataEditor) return;

        this.container = document.createElement('div');
        this.container.className = 'cai-shorts-optimizer';
        this.container.innerHTML = this.getHTML();

        // Insert after description
        const descSection = document.querySelector('ytcp-video-description');
        if (descSection) {
            descSection.parentNode.insertBefore(this.container, descSection.nextSibling);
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
            <span>🎬 Shorts Optimizer</span>
            <span class="cai-badge cai-badge-new">NEW</span>
          </div>
          <button class="cai-toggle-btn" data-action="toggle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 9l6 6 6-6"/>
            </svg>
          </button>
        </div>

        <div class="cai-panel-content" style="display: none;">
          <div class="cai-shorts-tabs">
            <button class="cai-tab active" data-tab="extract">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 13h6m-3-3v6m5 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z"/>
              </svg>
              <span>Extract Clips</span>
            </button>
            <button class="cai-tab" data-tab="generate">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 3a9 9 0 0 1 9 9"/>
                <path d="M12 3v9l3.5 3.5"/>
              </svg>
              <span>Generate Ideas</span>
            </button>
            <button class="cai-tab" data-tab="optimize">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
              </svg>
              <span>Optimize Existing</span>
            </button>
          </div>

          <!-- Extract Clips Tab -->
          <div class="cai-tab-content active" data-content="extract">
            <p class="cai-tab-description">
              AI will analyze your video and suggest the best moments for Shorts
            </p>

            <div class="cai-form-group">
              <label class="cai-label">Video URL or ID</label>
              <input 
                type="text" 
                class="cai-input" 
                id="cai-shorts-video-url"
                placeholder="e.g., dQw4w9WgXcQ or full YouTube URL"
              >
            </div>

            <div class="cai-form-row">
              <div class="cai-form-group">
                <label class="cai-label">Clip Duration</label>
                <select class="cai-select" id="cai-shorts-duration">
                  <option value="15">15 seconds</option>
                  <option value="30">30 seconds</option>
                  <option value="45">45 seconds</option>
                  <option value="60" selected>60 seconds</option>
                </select>
              </div>

              <div class="cai-form-group">
                <label class="cai-label">Number of Clips</label>
                <select class="cai-select" id="cai-shorts-count">
                  <option value="3" selected>3 clips</option>
                  <option value="5">5 clips</option>
                  <option value="10">10 clips</option>
                </select>
              </div>
            </div>

            <button class="cai-btn-primary" id="cai-find-clips">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
              <span>Find Best Moments</span>
            </button>

            <div class="cai-clips-results" id="cai-clips-results" style="display: none;">
              <h4 class="cai-results-title">Suggested Clips:</h4>
              <div id="cai-clips-list"></div>
            </div>
          </div>

          <!-- Generate Ideas Tab -->
          <div class="cai-tab-content" data-content="generate">
            <p class="cai-tab-description">
              Generate viral Shorts ideas based on trending topics
            </p>

            <div class="cai-form-group">
              <label class="cai-label">Your Niche/Topic</label>
              <input 
                type="text" 
                class="cai-input" 
                id="cai-shorts-niche"
                placeholder="e.g., Tech reviews, Cooking, Gaming"
              >
            </div>

            <div class="cai-form-group">
              <label class="cai-label">Content Style</label>
              <select class="cai-select" id="cai-shorts-style">
                <option value="educational">Educational</option>
                <option value="entertaining">Entertaining</option>
                <option value="motivational">Motivational</option>
                <option value="tutorial">Quick Tutorial</option>
                <option value="trending">Trending/Viral</option>
              </select>
            </div>

            <button class="cai-btn-primary" id="cai-generate-ideas">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 3a9 9 0 0 1 9 9"/>
              </svg>
              <span>Generate Ideas</span>
            </button>

            <div class="cai-ideas-results" id="cai-ideas-results" style="display: none;">
              <h4 class="cai-results-title">Shorts Ideas:</h4>
              <div id="cai-ideas-list"></div>
            </div>
          </div>

          <!-- Optimize Existing Tab -->
          <div class="cai-tab-content" data-content="optimize">
            <p class="cai-tab-description">
              Optimize your Shorts title, description, and hashtags for maximum reach
            </p>

            <div class="cai-form-group">
              <label class="cai-label">Current Title</label>
              <input 
                type="text" 
                class="cai-input" 
                id="cai-shorts-current-title"
                placeholder="Enter your current Shorts title"
              >
            </div>

            <div class="cai-form-group">
              <label class="cai-label">Video Topic/Description</label>
              <textarea 
                class="cai-input" 
                id="cai-shorts-topic"
                rows="3"
                placeholder="Brief description of what your Short is about"
              ></textarea>
            </div>

            <button class="cai-btn-primary" id="cai-optimize-shorts">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
              </svg>
              <span>Optimize for Viral</span>
            </button>

            <div class="cai-optimize-results" id="cai-optimize-results" style="display: none;">
              <div class="cai-optimize-section">
                <h4 class="cai-results-title">🎯 Optimized Title:</h4>
                <div class="cai-optimized-content">
                  <div id="cai-optimized-title" class="cai-optimized-text"></div>
                  <button class="cai-btn-icon cai-copy-btn" data-copy="title">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                    </svg>
                  </button>
                </div>
              </div>

              <div class="cai-optimize-section">
                <h4 class="cai-results-title">📝 Optimized Description:</h4>
                <div class="cai-optimized-content">
                  <div id="cai-optimized-description" class="cai-optimized-text"></div>
                  <button class="cai-btn-icon cai-copy-btn" data-copy="description">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                    </svg>
                  </button>
                </div>
              </div>

              <div class="cai-optimize-section">
                <h4 class="cai-results-title">#️⃣ Trending Hashtags:</h4>
                <div id="cai-optimized-hashtags" class="cai-hashtags-list"></div>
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

        // Tab switching
        this.container.querySelectorAll('.cai-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.currentTarget.dataset.tab;
                this.switchTab(tabName);
            });
        });

        // Find clips button
        const findClipsBtn = this.container.querySelector('#cai-find-clips');
        findClipsBtn?.addEventListener('click', () => this.findBestClips());

        // Generate ideas button
        const generateIdeasBtn = this.container.querySelector('#cai-generate-ideas');
        generateIdeasBtn?.addEventListener('click', () => this.generateIdeas());

        // Optimize button
        const optimizeBtn = this.container.querySelector('#cai-optimize-shorts');
        optimizeBtn?.addEventListener('click', () => this.optimizeShorts());

        // Copy buttons (delegated)
        this.container.addEventListener('click', (e) => {
            const copyBtn = e.target.closest('.cai-copy-btn');
            if (copyBtn) {
                const type = copyBtn.dataset.copy;
                this.copyOptimizedContent(type);
            }
        });
    }

    switchTab(tabName) {
        // Update tab buttons
        this.container.querySelectorAll('.cai-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });

        // Update tab content
        this.container.querySelectorAll('.cai-tab-content').forEach(content => {
            content.classList.toggle('active', content.dataset.content === tabName);
        });
    }

    async findBestClips() {
        const videoUrl = document.getElementById('cai-shorts-video-url')?.value.trim();
        const duration = document.getElementById('cai-shorts-duration')?.value;
        const count = document.getElementById('cai-shorts-count')?.value;

        if (!videoUrl) {
            this.showToast('Please enter a video URL or ID', 'error');
            return;
        }

        const btn = document.getElementById('cai-find-clips');
        const originalHTML = btn.innerHTML;

        try {
            btn.disabled = true;
            btn.innerHTML = '<svg class="cai-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a9 9 0 0 1 9 9"/></svg><span>Analyzing...</span>';

            const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
            if (!geminiApiKey) {
                throw new Error('Please set your Gemini API key first');
            }

            const prompt = `Analyze this YouTube video and suggest ${count} best moments for creating ${duration}-second Shorts clips:

Video: ${videoUrl}

For each clip, provide:
1. Start timestamp (MM:SS format)
2. End timestamp
3. Why this moment is engaging
4. Suggested title for the Short
5. Hook potential (1-5 stars)

Return as JSON:
{
  "clips": [
    {
      "start": "1:23",
      "end": "2:03",
      "reason": "High energy moment with clear value",
      "title": "Suggested Short title",
      "hookScore": 5,
      "description": "What makes this clip viral-worthy"
    }
  ]
}

Focus on:
- High engagement moments
- Clear hooks in first 3 seconds
- Standalone value
- Emotional peaks
- Surprising or educational moments`;

            const response = await this.apiClient.generateContent(prompt, geminiApiKey);
            const text = response.candidates[0].content.parts[0].text;
            const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
            const result = JSON.parse(cleanText);

            this.displayClips(result.clips);

        } catch (error) {
            console.error('Clip finding error:', error);
            this.showToast(error.message || 'Failed to find clips', 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = originalHTML;
        }
    }

    displayClips(clips) {
        const resultsContainer = document.getElementById('cai-clips-results');
        const clipsList = document.getElementById('cai-clips-list');

        if (!resultsContainer || !clipsList) return;

        const html = clips.map((clip, index) => `
      <div class="cai-clip-card">
        <div class="cai-clip-header">
          <span class="cai-clip-number">#${index + 1}</span>
          <span class="cai-clip-time">${clip.start} - ${clip.end}</span>
          <span class="cai-clip-score">${'⭐'.repeat(clip.hookScore)}</span>
        </div>
        <div class="cai-clip-title">${clip.title}</div>
        <div class="cai-clip-reason">${clip.reason}</div>
        <div class="cai-clip-description">${clip.description}</div>
      </div>
    `).join('');

        clipsList.innerHTML = html;
        resultsContainer.style.display = 'block';
    }

    async generateIdeas() {
        const niche = document.getElementById('cai-shorts-niche')?.value.trim();
        const style = document.getElementById('cai-shorts-style')?.value;

        if (!niche) {
            this.showToast('Please enter your niche/topic', 'error');
            return;
        }

        const btn = document.getElementById('cai-generate-ideas');
        const originalHTML = btn.innerHTML;

        try {
            btn.disabled = true;
            btn.innerHTML = '<svg class="cai-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a9 9 0 0 1 9 9"/></svg><span>Generating...</span>';

            const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
            if (!geminiApiKey) {
                throw new Error('Please set your Gemini API key first');
            }

            const prompt = `Generate 10 viral YouTube Shorts ideas for the ${niche} niche with ${style} style.

For each idea provide:
1. Catchy title (with emoji)
2. Hook (first 3 seconds)
3. Main content outline
4. Viral potential score (1-5)
5. Trending hashtags

Return as JSON:
{
  "ideas": [
    {
      "title": "Title with emoji",
      "hook": "First 3 seconds script",
      "outline": "Brief content outline",
      "viralScore": 5,
      "hashtags": ["#tag1", "#tag2", "#tag3"]
    }
  ]
}

Make ideas:
- Attention-grabbing
- Trend-aware
- Easy to execute
- High shareability`;

            const response = await this.apiClient.generateContent(prompt, geminiApiKey);
            const text = response.candidates[0].content.parts[0].text;
            const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
            const result = JSON.parse(cleanText);

            this.displayIdeas(result.ideas);

        } catch (error) {
            console.error('Ideas generation error:', error);
            this.showToast(error.message || 'Failed to generate ideas', 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = originalHTML;
        }
    }

    displayIdeas(ideas) {
        const resultsContainer = document.getElementById('cai-ideas-results');
        const ideasList = document.getElementById('cai-ideas-list');

        if (!resultsContainer || !ideasList) return;

        const html = ideas.map((idea, index) => `
      <div class="cai-idea-card">
        <div class="cai-idea-header">
          <span class="cai-idea-number">#${index + 1}</span>
          <span class="cai-idea-score">${'🔥'.repeat(idea.viralScore)}</span>
        </div>
        <div class="cai-idea-title">${idea.title}</div>
        <div class="cai-idea-hook"><strong>Hook:</strong> ${idea.hook}</div>
        <div class="cai-idea-outline">${idea.outline}</div>
        <div class="cai-idea-hashtags">
          ${idea.hashtags.map(tag => `<span class="cai-hashtag">${tag}</span>`).join('')}
        </div>
      </div>
    `).join('');

        ideasList.innerHTML = html;
        resultsContainer.style.display = 'block';
    }

    async optimizeShorts() {
        const currentTitle = document.getElementById('cai-shorts-current-title')?.value.trim();
        const topic = document.getElementById('cai-shorts-topic')?.value.trim();

        if (!currentTitle || !topic) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        const btn = document.getElementById('cai-optimize-shorts');
        const originalHTML = btn.innerHTML;

        try {
            btn.disabled = true;
            btn.innerHTML = '<svg class="cai-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a9 9 0 0 1 9 9"/></svg><span>Optimizing...</span>';

            const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
            if (!geminiApiKey) {
                throw new Error('Please set your Gemini API key first');
            }

            const prompt = `Optimize this YouTube Short for maximum viral potential:

Current Title: "${currentTitle}"
Topic/Content: ${topic}

Provide:
1. Optimized title (max 100 chars, attention-grabbing, with emoji)
2. Optimized description (engaging, with CTA, 2-3 lines)
3. 10 trending hashtags (mix of broad and niche)

Return as JSON:
{
  "title": "Optimized title with emoji",
  "description": "Engaging description with CTA",
  "hashtags": ["#tag1", "#tag2", ...]
}

Optimization criteria:
- Hook in first 3 words
- Use power words
- Include numbers if relevant
- Emotional trigger
- Curiosity gap
- Trending format`;

            const response = await this.apiClient.generateContent(prompt, geminiApiKey);
            const text = response.candidates[0].content.parts[0].text;
            const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
            const result = JSON.parse(cleanText);

            this.displayOptimizedContent(result);

        } catch (error) {
            console.error('Optimization error:', error);
            this.showToast(error.message || 'Failed to optimize', 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = originalHTML;
        }
    }

    displayOptimizedContent(data) {
        const resultsContainer = document.getElementById('cai-optimize-results');
        const titleEl = document.getElementById('cai-optimized-title');
        const descEl = document.getElementById('cai-optimized-description');
        const hashtagsEl = document.getElementById('cai-optimized-hashtags');

        if (!resultsContainer) return;

        if (titleEl) titleEl.textContent = data.title;
        if (descEl) descEl.textContent = data.description;
        if (hashtagsEl) {
            hashtagsEl.innerHTML = data.hashtags.map(tag =>
                `<span class="cai-hashtag">${tag}</span>`
            ).join('');
        }

        resultsContainer.style.display = 'block';

        // Store for copying
        this.optimizedData = data;
    }

    copyOptimizedContent(type) {
        if (!this.optimizedData) return;

        let text = '';
        switch (type) {
            case 'title':
                text = this.optimizedData.title;
                break;
            case 'description':
                text = this.optimizedData.description;
                break;
        }

        if (text) {
            navigator.clipboard.writeText(text).then(() => {
                this.showToast('Copied to clipboard!', 'success');
            });
        }
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `cai-toast cai-toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ShortsOptimizer;
}

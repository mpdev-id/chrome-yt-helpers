// CreatorAI Studio - Content Repurposing Module
// Repurpose YouTube content for multiple platforms

class ContentRepurposer {
    constructor(apiClient) {
        this.apiClient = apiClient;
        this.container = null;
        this.generatedContent = {};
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
        if (document.querySelector('.cai-content-repurposer')) return;

        const metadataEditor = document.querySelector('ytcp-video-metadata-editor');
        if (!metadataEditor) return;

        this.container = document.createElement('div');
        this.container.className = 'cai-content-repurposer';
        this.container.innerHTML = this.getHTML();

        metadataEditor.appendChild(this.container);
        this.attachEvents();
    }

    getHTML() {
        return `
      <div class="cai-panel">
        <div class="cai-panel-header">
          <div class="cai-panel-title">
            <span>📱 Content Repurposing Hub</span>
            <span class="cai-badge cai-badge-hot">HOT</span>
          </div>
          <button class="cai-toggle-btn" data-action="toggle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 9l6 6 6-6"/>
            </svg>
          </button>
        </div>

        <div class="cai-panel-content" style="display: none;">
          <p class="cai-tab-description">
            Transform your YouTube video into engaging content for all major platforms
          </p>

          <!-- Platform Selection -->
          <div class="cai-platform-grid">
            <label class="cai-platform-card">
              <input type="checkbox" name="platform" value="twitter" checked>
              <div class="cai-platform-icon" style="background: #1DA1F2;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                  <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/>
                </svg>
              </div>
              <span class="cai-platform-name">Twitter Thread</span>
            </label>

            <label class="cai-platform-card">
              <input type="checkbox" name="platform" value="instagram" checked>
              <div class="cai-platform-icon" style="background: linear-gradient(45deg, #f09433 0%,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888 100%);">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                </svg>
              </div>
              <span class="cai-platform-name">Instagram</span>
            </label>

            <label class="cai-platform-card">
              <input type="checkbox" name="platform" value="linkedin" checked>
              <div class="cai-platform-icon" style="background: #0077B5;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                  <rect x="2" y="9" width="4" height="12"/>
                  <circle cx="4" cy="4" r="2"/>
                </svg>
              </div>
              <span class="cai-platform-name">LinkedIn</span>
            </label>

            <label class="cai-platform-card">
              <input type="checkbox" name="platform" value="tiktok">
              <div class="cai-platform-icon" style="background: #000000;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                  <path d="M9 12a4 4 0 1 0 4 4V6a5 5 0 0 0 5 5"/>
                </svg>
              </div>
              <span class="cai-platform-name">TikTok</span>
            </label>

            <label class="cai-platform-card">
              <input type="checkbox" name="platform" value="facebook">
              <div class="cai-platform-icon" style="background: #1877F2;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                </svg>
              </div>
              <span class="cai-platform-name">Facebook</span>
            </label>

            <label class="cai-platform-card">
              <input type="checkbox" name="platform" value="blog">
              <div class="cai-platform-icon" style="background: #FF6B6B;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                  <polyline points="10 9 9 9 8 9"/>
                </svg>
              </div>
              <span class="cai-platform-name">Blog Post</span>
            </label>
          </div>

          <!-- Video Info Input -->
          <div class="cai-form-group">
            <label class="cai-label">Video Summary (Optional)</label>
            <textarea 
              class="cai-input" 
              id="cai-video-summary"
              rows="3"
              placeholder="Brief summary of your video content (or leave empty to auto-extract from title/description)"
            ></textarea>
          </div>

          <div class="cai-form-row">
            <div class="cai-form-group">
              <label class="cai-label">Content Style</label>
              <select class="cai-select" id="cai-content-style">
                <option value="professional">Professional</option>
                <option value="casual" selected>Casual</option>
                <option value="humorous">Humorous</option>
                <option value="educational">Educational</option>
                <option value="inspirational">Inspirational</option>
              </select>
            </div>

            <div class="cai-form-group">
              <label class="cai-label">Include</label>
              <select class="cai-select" id="cai-include-options">
                <option value="all" selected>Hashtags + CTA</option>
                <option value="hashtags">Hashtags Only</option>
                <option value="cta">CTA Only</option>
                <option value="none">Content Only</option>
              </select>
            </div>
          </div>

          <button class="cai-btn-primary" id="cai-generate-all">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 3a9 9 0 0 1 9 9"/>
            </svg>
            <span>Generate Content for Selected Platforms</span>
          </button>

          <!-- Results -->
          <div class="cai-repurpose-results" id="cai-repurpose-results" style="display: none;">
            <h4 class="cai-section-title">✨ Generated Content</h4>
            <div id="cai-content-list" class="cai-content-list"></div>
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

        // Generate button
        const generateBtn = this.container.querySelector('#cai-generate-all');
        generateBtn?.addEventListener('click', () => this.generateContent());

        // Copy buttons (delegated)
        this.container.addEventListener('click', (e) => {
            const copyBtn = e.target.closest('.cai-copy-content-btn');
            if (copyBtn) {
                const platform = copyBtn.dataset.platform;
                this.copyContent(platform);
            }
        });
    }

    async generateContent() {
        const selectedPlatforms = Array.from(
            this.container.querySelectorAll('input[name="platform"]:checked')
        ).map(cb => cb.value);

        if (selectedPlatforms.length === 0) {
            this.showToast('Please select at least one platform', 'error');
            return;
        }

        const summary = document.getElementById('cai-video-summary')?.value.trim();
        const style = document.getElementById('cai-content-style')?.value;
        const includeOptions = document.getElementById('cai-include-options')?.value;

        // Get video info from page
        const videoTitle = document.querySelector('#textbox[aria-label*="title" i]')?.textContent?.trim() || '';
        const videoDesc = document.querySelector('#textbox[aria-label*="description" i]')?.textContent?.trim() || '';

        if (!videoTitle && !summary) {
            this.showToast('Please add a video title or summary', 'error');
            return;
        }

        const btn = document.getElementById('cai-generate-all');
        const originalHTML = btn.innerHTML;

        try {
            btn.disabled = true;
            btn.innerHTML = '<svg class="cai-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a9 9 0 0 1 9 9"/></svg><span>Generating...</span>';

            const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
            if (!geminiApiKey) {
                throw new Error('Please set your Gemini API key first');
            }

            // Generate content for each platform
            for (const platform of selectedPlatforms) {
                const content = await this.generateForPlatform(
                    platform,
                    videoTitle,
                    videoDesc,
                    summary,
                    style,
                    includeOptions,
                    geminiApiKey
                );
                this.generatedContent[platform] = content;
            }

            this.displayResults();

        } catch (error) {
            console.error('Content generation error:', error);
            this.showToast(error.message || 'Failed to generate content', 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = originalHTML;
        }
    }

    async generateForPlatform(platform, title, description, summary, style, includeOptions, apiKey) {
        const videoInfo = summary || `Title: ${title}\n\nDescription: ${description}`;

        const prompts = {
            twitter: `Create an engaging Twitter thread (8-10 tweets) based on this YouTube video:

${videoInfo}

Requirements:
- First tweet: Hook with video link placeholder [VIDEO_LINK]
- Break down key points into digestible tweets
- Use ${style} tone
- ${includeOptions === 'all' || includeOptions === 'hashtags' ? 'Include 2-3 relevant hashtags per tweet' : 'No hashtags'}
- ${includeOptions === 'all' || includeOptions === 'cta' ? 'End with CTA to watch full video' : 'No CTA'}
- Each tweet max 280 characters
- Number tweets (1/10, 2/10, etc.)

Return as JSON:
{
  "thread": [
    {"number": "1/10", "text": "Tweet text with #hashtags"},
    ...
  ]
}`,

            instagram: `Create Instagram post content for this YouTube video:

${videoInfo}

Requirements:
- Engaging caption (max 2200 chars)
- ${style} tone
- ${includeOptions === 'all' || includeOptions === 'hashtags' ? '20-30 relevant hashtags' : 'No hashtags'}
- ${includeOptions === 'all' || includeOptions === 'cta' ? 'CTA to link in bio' : 'No CTA'}
- Line breaks for readability
- Emoji usage

Return as JSON:
{
  "caption": "Full caption text",
  "hashtags": ["#tag1", "#tag2", ...],
  "cta": "Call to action text"
}`,

            linkedin: `Create a professional LinkedIn post for this YouTube video:

${videoInfo}

Requirements:
- Professional ${style} tone
- 1300-1500 characters
- Value-focused opening
- Key insights/takeaways
- ${includeOptions === 'all' || includeOptions === 'hashtags' ? '3-5 professional hashtags' : 'No hashtags'}
- ${includeOptions === 'all' || includeOptions === 'cta' ? 'Professional CTA' : 'No CTA'}

Return as JSON:
{
  "post": "Full LinkedIn post",
  "hashtags": ["#tag1", ...],
  "cta": "CTA text"
}`,

            tiktok: `Create TikTok video description for this YouTube content:

${videoInfo}

Requirements:
- Short, punchy description (max 150 chars)
- ${style} tone
- ${includeOptions === 'all' || includeOptions === 'hashtags' ? '5-8 trending hashtags' : 'No hashtags'}
- Hook in first line
- ${includeOptions === 'all' || includeOptions === 'cta' ? 'CTA' : 'No CTA'}

Return as JSON:
{
  "description": "TikTok description",
  "hashtags": ["#tag1", ...],
  "hook": "First line hook"
}`,

            facebook: `Create Facebook post for this YouTube video:

${videoInfo}

Requirements:
- Engaging ${style} tone
- 500-800 characters
- Conversational style
- ${includeOptions === 'all' || includeOptions === 'hashtags' ? '3-5 hashtags' : 'No hashtags'}
- ${includeOptions === 'all' || includeOptions === 'cta' ? 'CTA to watch video' : 'No CTA'}

Return as JSON:
{
  "post": "Facebook post text",
  "hashtags": ["#tag1", ...],
  "cta": "CTA text"
}`,

            blog: `Create a blog post outline based on this YouTube video:

${videoInfo}

Requirements:
- Catchy title
- Introduction (2-3 paragraphs)
- 5-7 main sections with bullet points
- Conclusion
- ${style} tone
- ${includeOptions === 'all' || includeOptions === 'cta' ? 'CTA to watch video' : 'No CTA'}

Return as JSON:
{
  "title": "Blog post title",
  "introduction": "Intro paragraphs",
  "sections": [
    {"heading": "Section title", "points": ["point 1", "point 2"]}
  ],
  "conclusion": "Conclusion text",
  "cta": "CTA text"
}`
        };

        const response = await this.apiClient.generateContent(prompts[platform], apiKey);
        const text = response.candidates[0].content.parts[0].text;
        const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(cleanText);
    }

    displayResults() {
        const resultsContainer = document.getElementById('cai-repurpose-results');
        const contentList = document.getElementById('cai-content-list');

        if (!resultsContainer || !contentList) return;

        const platformNames = {
            twitter: '🐦 Twitter Thread',
            instagram: '📸 Instagram',
            linkedin: '💼 LinkedIn',
            tiktok: '🎵 TikTok',
            facebook: '👥 Facebook',
            blog: '📝 Blog Post'
        };

        const html = Object.entries(this.generatedContent).map(([platform, content]) => {
            return `
        <div class="cai-platform-content">
          <div class="cai-platform-content-header">
            <span class="cai-platform-content-title">${platformNames[platform]}</span>
            <button class="cai-btn-icon cai-copy-content-btn" data-platform="${platform}" title="Copy content">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
              </svg>
            </button>
          </div>
          <div class="cai-platform-content-body">
            ${this.formatPlatformContent(platform, content)}
          </div>
        </div>
      `;
        }).join('');

        contentList.innerHTML = html;
        resultsContainer.style.display = 'block';
    }

    formatPlatformContent(platform, content) {
        switch (platform) {
            case 'twitter':
                return content.thread.map(tweet =>
                    `<div class="cai-tweet"><span class="cai-tweet-number">${tweet.number}</span> ${tweet.text}</div>`
                ).join('');

            case 'instagram':
                return `
          <div class="cai-ig-caption">${content.caption}</div>
          ${content.hashtags ? `<div class="cai-hashtags">${content.hashtags.join(' ')}</div>` : ''}
          ${content.cta ? `<div class="cai-cta">${content.cta}</div>` : ''}
        `;

            case 'linkedin':
                return `
          <div class="cai-li-post">${content.post}</div>
          ${content.hashtags ? `<div class="cai-hashtags">${content.hashtags.join(' ')}</div>` : ''}
        `;

            case 'tiktok':
                return `
          <div class="cai-tt-hook"><strong>Hook:</strong> ${content.hook}</div>
          <div class="cai-tt-desc">${content.description}</div>
          ${content.hashtags ? `<div class="cai-hashtags">${content.hashtags.join(' ')}</div>` : ''}
        `;

            case 'facebook':
                return `
          <div class="cai-fb-post">${content.post}</div>
          ${content.hashtags ? `<div class="cai-hashtags">${content.hashtags.join(' ')}</div>` : ''}
        `;

            case 'blog':
                return `
          <div class="cai-blog-title"><strong>${content.title}</strong></div>
          <div class="cai-blog-intro">${content.introduction}</div>
          <div class="cai-blog-sections">
            ${content.sections.map(section => `
              <div class="cai-blog-section">
                <strong>${section.heading}</strong>
                <ul>${section.points.map(point => `<li>${point}</li>`).join('')}</ul>
              </div>
            `).join('')}
          </div>
          <div class="cai-blog-conclusion">${content.conclusion}</div>
        `;

            default:
                return JSON.stringify(content, null, 2);
        }
    }

    copyContent(platform) {
        const content = this.generatedContent[platform];
        if (!content) return;

        let text = '';
        switch (platform) {
            case 'twitter':
                text = content.thread.map(t => `${t.number} ${t.text}`).join('\n\n');
                break;
            case 'instagram':
                text = `${content.caption}\n\n${content.hashtags ? content.hashtags.join(' ') : ''}`;
                break;
            case 'linkedin':
                text = `${content.post}\n\n${content.hashtags ? content.hashtags.join(' ') : ''}`;
                break;
            case 'tiktok':
                text = `${content.description}\n\n${content.hashtags ? content.hashtags.join(' ') : ''}`;
                break;
            case 'facebook':
                text = `${content.post}\n\n${content.hashtags ? content.hashtags.join(' ') : ''}`;
                break;
            case 'blog':
                text = `${content.title}\n\n${content.introduction}\n\n${content.sections.map(s => `${s.heading}\n${s.points.map(p => `- ${p}`).join('\n')}`).join('\n\n')}\n\n${content.conclusion}`;
                break;
        }

        navigator.clipboard.writeText(text).then(() => {
            this.showToast('Content copied to clipboard!', 'success');
        });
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
window.ContentRepurposer = ContentRepurposer;

// Export for CommonJS if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ContentRepurposer;
}

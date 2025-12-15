// CreatorAI Studio - Thumbnail Generator Module
// AI-powered thumbnail generation and preview

class ThumbnailGenerator {
    constructor(apiClient) {
        this.apiClient = apiClient;
        this.container = null;
        this.canvas = null;
        this.ctx = null;
    }

    init() {
        if (!this.isVideoPage()) return;

        this.waitForElement('ytcp-video-metadata-editor', () => {
            this.injectUI();
            this.initCanvas();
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
        if (document.querySelector('.cai-thumbnail-generator')) return;

        const metadataEditor = document.querySelector('ytcp-video-metadata-editor');
        if (!metadataEditor) return;

        this.container = document.createElement('div');
        this.container.className = 'cai-thumbnail-generator';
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
            <span>🎨 AI Thumbnail Generator</span>
            <span class="cai-badge cai-badge-hot">HOT</span>
          </div>
          <button class="cai-toggle-btn" data-action="toggle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 9l6 6 6-6"/>
            </svg>
          </button>
        </div>

        <div class="cai-panel-content" style="display: none;">
          <!-- Generator Tabs -->
          <div class="cai-generator-tabs">
            <button class="cai-gen-tab active" data-tab="text">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 7h16M4 12h16M4 17h7"/>
              </svg>
              <span>Text Overlay</span>
            </button>
            <button class="cai-gen-tab" data-tab="template">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>
              </svg>
              <span>Templates</span>
            </button>
            <button class="cai-gen-tab" data-tab="ai">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 3a9 9 0 0 1 9 9"/>
              </svg>
              <span>AI Generate</span>
            </button>
          </div>

          <!-- Text Overlay Tab -->
          <div class="cai-gen-tab-content active" data-content="text">
            <div class="cai-form-group">
              <label class="cai-label">Main Text</label>
              <input 
                type="text" 
                class="cai-input" 
                id="cai-thumb-text"
                placeholder="e.g., How to Use AI"
                maxlength="50"
              >
            </div>

            <div class="cai-form-row">
              <div class="cai-form-group">
                <label class="cai-label">Font Size</label>
                <input type="range" class="cai-slider" id="cai-font-size" min="40" max="120" value="80">
                <span id="cai-font-size-value">80px</span>
              </div>

              <div class="cai-form-group">
                <label class="cai-label">Text Color</label>
                <input type="color" class="cai-color-input" id="cai-text-color" value="#ffffff">
              </div>
            </div>

            <div class="cai-form-group">
              <label class="cai-label">Background</label>
              <select class="cai-select" id="cai-bg-type">
                <option value="gradient">Gradient</option>
                <option value="solid">Solid Color</option>
                <option value="image">Upload Image</option>
              </select>
            </div>

            <div id="cai-gradient-options">
              <div class="cai-form-row">
                <div class="cai-form-group">
                  <label class="cai-label">Color 1</label>
                  <input type="color" class="cai-color-input" id="cai-grad-color1" value="#6366f1">
                </div>
                <div class="cai-form-group">
                  <label class="cai-label">Color 2</label>
                  <input type="color" class="cai-color-input" id="cai-grad-color2" value="#8b5cf6">
                </div>
              </div>
            </div>

            <button class="cai-btn-primary" id="cai-generate-text-thumb">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 3a9 9 0 0 1 9 9"/>
              </svg>
              <span>Generate Preview</span>
            </button>
          </div>

          <!-- Template Tab -->
          <div class="cai-gen-tab-content" data-content="template">
            <p class="cai-tab-description">Choose from pre-made templates</p>
            
            <div class="cai-template-grid">
              <div class="cai-template-card" data-template="modern">
                <div class="cai-template-preview" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                  <span>Modern</span>
                </div>
              </div>

              <div class="cai-template-card" data-template="bold">
                <div class="cai-template-preview" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
                  <span>Bold</span>
                </div>
              </div>

              <div class="cai-template-card" data-template="minimal">
                <div class="cai-template-preview" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
                  <span>Minimal</span>
                </div>
              </div>

              <div class="cai-template-card" data-template="dark">
                <div class="cai-template-preview" style="background: linear-gradient(135deg, #434343 0%, #000000 100%);">
                  <span>Dark</span>
                </div>
              </div>
            </div>

            <div class="cai-form-group">
              <label class="cai-label">Your Text</label>
              <input 
                type="text" 
                class="cai-input" 
                id="cai-template-text"
                placeholder="Enter your text"
              >
            </div>

            <button class="cai-btn-primary" id="cai-apply-template">
              <span>Apply Template</span>
            </button>
          </div>

          <!-- AI Generate Tab -->
          <div class="cai-gen-tab-content" data-content="ai">
            <p class="cai-tab-description">Let AI design your thumbnail</p>

            <div class="cai-form-group">
              <label class="cai-label">Video Topic</label>
              <input 
                type="text" 
                class="cai-input" 
                id="cai-ai-topic"
                placeholder="e.g., How to use AI for content creation"
              >
            </div>

            <div class="cai-form-group">
              <label class="cai-label">Style</label>
              <select class="cai-select" id="cai-ai-style">
                <option value="modern">Modern & Clean</option>
                <option value="bold">Bold & Eye-catching</option>
                <option value="minimal">Minimal & Professional</option>
                <option value="vibrant">Vibrant & Colorful</option>
                <option value="dark">Dark & Mysterious</option>
              </select>
            </div>

            <button class="cai-btn-primary" id="cai-ai-generate">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 3a9 9 0 0 1 9 9"/>
              </svg>
              <span>Generate with AI</span>
            </button>
          </div>

          <!-- Canvas Preview -->
          <div class="cai-canvas-container" id="cai-canvas-container" style="display: none;">
            <h4 class="cai-section-title">Preview (1280x720)</h4>
            <canvas id="cai-thumbnail-canvas" width="1280" height="720"></canvas>
            
            <div class="cai-canvas-actions">
              <button class="cai-btn-secondary" id="cai-download-thumb">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                <span>Download</span>
              </button>

              <button class="cai-btn-secondary" id="cai-upload-to-youtube">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                <span>Set as Thumbnail</span>
              </button>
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
        this.container.querySelectorAll('.cai-gen-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.currentTarget.dataset.tab;
                this.switchTab(tabName);
            });
        });

        // Font size slider
        const fontSizeSlider = document.getElementById('cai-font-size');
        const fontSizeValue = document.getElementById('cai-font-size-value');
        fontSizeSlider?.addEventListener('input', (e) => {
            fontSizeValue.textContent = `${e.target.value}px`;
        });

        // Generate text thumbnail
        const generateTextBtn = document.getElementById('cai-generate-text-thumb');
        generateTextBtn?.addEventListener('click', () => this.generateTextThumbnail());

        // Apply template
        const applyTemplateBtn = document.getElementById('cai-apply-template');
        applyTemplateBtn?.addEventListener('click', () => this.applyTemplate());

        // Template selection
        this.container.querySelectorAll('.cai-template-card').forEach(card => {
            card.addEventListener('click', (e) => {
                this.container.querySelectorAll('.cai-template-card').forEach(c => c.classList.remove('selected'));
                e.currentTarget.classList.add('selected');
            });
        });

        // AI generate
        const aiGenerateBtn = document.getElementById('cai-ai-generate');
        aiGenerateBtn?.addEventListener('click', () => this.aiGenerateThumbnail());

        // Download
        const downloadBtn = document.getElementById('cai-download-thumb');
        downloadBtn?.addEventListener('click', () => this.downloadThumbnail());

        // Upload to YouTube
        const uploadBtn = document.getElementById('cai-upload-to-youtube');
        uploadBtn?.addEventListener('click', () => this.uploadToYouTube());
    }

    switchTab(tabName) {
        this.container.querySelectorAll('.cai-gen-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });

        this.container.querySelectorAll('.cai-gen-tab-content').forEach(content => {
            content.classList.toggle('active', content.dataset.content === tabName);
        });
    }

    initCanvas() {
        this.canvas = document.getElementById('cai-thumbnail-canvas');
        if (this.canvas) {
            this.ctx = this.canvas.getContext('2d');
        }
    }

    generateTextThumbnail() {
        const text = document.getElementById('cai-thumb-text')?.value.trim();
        if (!text) {
            window.CAIErrorHandler?.showWarning('Please enter some text');
            return;
        }

        const fontSize = document.getElementById('cai-font-size')?.value || 80;
        const textColor = document.getElementById('cai-text-color')?.value || '#ffffff';
        const bgType = document.getElementById('cai-bg-type')?.value;
        const gradColor1 = document.getElementById('cai-grad-color1')?.value || '#6366f1';
        const gradColor2 = document.getElementById('cai-grad-color2')?.value || '#8b5cf6';

        // Show canvas
        const canvasContainer = document.getElementById('cai-canvas-container');
        if (canvasContainer) canvasContainer.style.display = 'block';

        // Clear canvas
        this.ctx.clearRect(0, 0, 1280, 720);

        // Draw background
        if (bgType === 'gradient') {
            const gradient = this.ctx.createLinearGradient(0, 0, 1280, 720);
            gradient.addColorStop(0, gradColor1);
            gradient.addColorStop(1, gradColor2);
            this.ctx.fillStyle = gradient;
        } else {
            this.ctx.fillStyle = gradColor1;
        }
        this.ctx.fillRect(0, 0, 1280, 720);

        // Draw text
        this.ctx.fillStyle = textColor;
        this.ctx.font = `bold ${fontSize}px Inter, Arial, sans-serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        // Add text shadow for better readability
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        this.ctx.shadowBlur = 20;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 4;

        // Word wrap
        const words = text.split(' ');
        const lines = [];
        let currentLine = words[0];

        for (let i = 1; i < words.length; i++) {
            const testLine = currentLine + ' ' + words[i];
            const metrics = this.ctx.measureText(testLine);
            if (metrics.width > 1100) {
                lines.push(currentLine);
                currentLine = words[i];
            } else {
                currentLine = testLine;
            }
        }
        lines.push(currentLine);

        // Draw lines
        const lineHeight = parseInt(fontSize) * 1.2;
        const startY = 360 - ((lines.length - 1) * lineHeight) / 2;

        lines.forEach((line, index) => {
            this.ctx.fillText(line, 640, startY + (index * lineHeight));
        });

        window.CAIErrorHandler?.showSuccess('Thumbnail generated!');
    }

    applyTemplate() {
        const selectedTemplate = this.container.querySelector('.cai-template-card.selected');
        if (!selectedTemplate) {
            window.CAIErrorHandler?.showWarning('Please select a template');
            return;
        }

        const text = document.getElementById('cai-template-text')?.value.trim();
        if (!text) {
            window.CAIErrorHandler?.showWarning('Please enter text');
            return;
        }

        const template = selectedTemplate.dataset.template;
        const templates = {
            modern: { bg1: '#667eea', bg2: '#764ba2', textColor: '#ffffff', fontSize: 90 },
            bold: { bg1: '#f093fb', bg2: '#f5576c', textColor: '#ffffff', fontSize: 100 },
            minimal: { bg1: '#4facfe', bg2: '#00f2fe', textColor: '#ffffff', fontSize: 80 },
            dark: { bg1: '#434343', bg2: '#000000', textColor: '#ffffff', fontSize: 85 }
        };

        const config = templates[template];

        // Show canvas
        const canvasContainer = document.getElementById('cai-canvas-container');
        if (canvasContainer) canvasContainer.style.display = 'block';

        // Clear and draw
        this.ctx.clearRect(0, 0, 1280, 720);

        const gradient = this.ctx.createLinearGradient(0, 0, 1280, 720);
        gradient.addColorStop(0, config.bg1);
        gradient.addColorStop(1, config.bg2);
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, 1280, 720);

        this.ctx.fillStyle = config.textColor;
        this.ctx.font = `bold ${config.fontSize}px Inter, Arial, sans-serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        this.ctx.shadowBlur = 20;
        this.ctx.fillText(text, 640, 360);

        window.CAIErrorHandler?.showSuccess('Template applied!');
    }

    async aiGenerateThumbnail() {
        const topic = document.getElementById('cai-ai-topic')?.value.trim();
        const style = document.getElementById('cai-ai-style')?.value;

        if (!topic) {
            window.CAIErrorHandler?.showWarning('Please enter a video topic');
            return;
        }

        const btn = document.getElementById('cai-ai-generate');
        const originalHTML = btn.innerHTML;

        try {
            btn.disabled = true;
            btn.innerHTML = '<svg class="cai-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a9 9 0 0 1 9 9"/></svg><span>Generating...</span>';

            const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
            if (!geminiApiKey) {
                throw new Error('Please set your Gemini API key first');
            }

            const prompt = `Design a YouTube thumbnail for: "${topic}"

Style: ${style}

Provide:
1. Main text (max 6 words, attention-grabbing)
2. Background gradient colors (2 hex codes)
3. Text color (hex code)
4. Font size (60-100)

Return as JSON:
{
  "text": "Main thumbnail text",
  "bgColor1": "#hex",
  "bgColor2": "#hex",
  "textColor": "#hex",
  "fontSize": 80
}`;

            const response = await this.apiClient.generateContent(prompt, geminiApiKey);
            const text = response.candidates[0].content.parts[0].text;
            const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
            const design = JSON.parse(cleanText);

            this.renderAIDesign(design);

        } catch (error) {
            console.error('AI generation error:', error);
            window.CAIErrorHandler?.showError(error, { feature: 'Thumbnail Generator' });
        } finally {
            btn.disabled = false;
            btn.innerHTML = originalHTML;
        }
    }

    renderAIDesign(design) {
        const canvasContainer = document.getElementById('cai-canvas-container');
        if (canvasContainer) canvasContainer.style.display = 'block';

        this.ctx.clearRect(0, 0, 1280, 720);

        const gradient = this.ctx.createLinearGradient(0, 0, 1280, 720);
        gradient.addColorStop(0, design.bgColor1);
        gradient.addColorStop(1, design.bgColor2);
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, 1280, 720);

        this.ctx.fillStyle = design.textColor;
        this.ctx.font = `bold ${design.fontSize}px Inter, Arial, sans-serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        this.ctx.shadowBlur = 20;
        this.ctx.fillText(design.text, 640, 360);

        window.CAIErrorHandler?.showSuccess('AI thumbnail generated!');
    }

    downloadThumbnail() {
        if (!this.canvas) return;

        this.canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `thumbnail-${Date.now()}.png`;
            a.click();
            URL.revokeObjectURL(url);

            window.CAIErrorHandler?.showSuccess('Thumbnail downloaded!');
        });
    }

    uploadToYouTube() {
        window.CAIErrorHandler?.showWarning('Upload feature coming soon! For now, download and upload manually.');
    }
}

// Make sure class is available globally
window.ThumbnailGenerator = ThumbnailGenerator;

// Export for CommonJS if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThumbnailGenerator;
}

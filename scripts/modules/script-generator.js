// CreatorAI Studio - Script Generator Module
// Generates full video scripts with AI

class ScriptGenerator {
    constructor(apiClient) {
        this.apiClient = apiClient;
        this.container = null;
    }

    // Initialize script generator in YouTube Studio
    init() {
        // Check if we're on video upload/edit page
        if (!this.isVideoPage()) return;

        // Wait for page to load
        this.waitForElement('ytcp-video-metadata-editor', () => {
            this.injectUI();
        });
    }

    isVideoPage() {
        return window.location.href.includes('studio.youtube.com/video/') ||
            window.location.href.includes('studio.youtube.com/channel/');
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
        // Find insertion point (after description)
        const descriptionContainer = document.querySelector('ytcp-video-description');
        if (!descriptionContainer || document.querySelector('.cai-script-generator')) return;

        // Create container
        this.container = document.createElement('div');
        this.container.className = 'cai-script-generator';
        this.container.innerHTML = this.getHTML();

        // Insert after description
        descriptionContainer.parentNode.insertBefore(
            this.container,
            descriptionContainer.nextSibling
        );

        // Attach event listeners
        this.attachEvents();
    }

    getHTML() {
        return `
      <div class="cai-panel">
        <div class="cai-panel-header">
          <div class="cai-panel-title">
            <img src="${chrome.runtime.getURL('assets/icon48.png')}" width="20" height="20" alt="CreatorAI">
            <span>📝 AI Script Generator</span>
          </div>
          <button class="cai-toggle-btn" data-action="toggle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 9l6 6 6-6"/>
            </svg>
          </button>
        </div>

        <div class="cai-panel-content" style="display: none;">
          <div class="cai-form-group">
            <label class="cai-label">
              <span>Video Topic</span>
              <span class="cai-required">*</span>
            </label>
            <input 
              type="text" 
              class="cai-input" 
              id="cai-script-topic"
              placeholder="e.g., How to use AI for content creation"
            >
          </div>

          <div class="cai-form-row">
            <div class="cai-form-group">
              <label class="cai-label">Duration</label>
              <select class="cai-select" id="cai-script-duration">
                <option value="5">5 minutes</option>
                <option value="10" selected>10 minutes</option>
                <option value="15">15 minutes</option>
                <option value="20">20 minutes</option>
                <option value="30">30 minutes</option>
              </select>
            </div>

            <div class="cai-form-group">
              <label class="cai-label">Style</label>
              <select class="cai-select" id="cai-script-style">
                <option value="casual">Casual</option>
                <option value="professional">Professional</option>
                <option value="educational">Educational</option>
                <option value="entertaining">Entertaining</option>
              </select>
            </div>

            <div class="cai-form-group">
              <label class="cai-label">Audience</label>
              <select class="cai-select" id="cai-script-audience">
                <option value="general">General</option>
                <option value="beginners">Beginners</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          <button class="cai-btn-primary" id="cai-generate-script">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 3a9 9 0 0 1 9 9"/>
            </svg>
            <span>Generate Script</span>
          </button>

          <div class="cai-script-output" id="cai-script-output" style="display: none;">
            <div class="cai-output-header">
              <span>Generated Script</span>
              <div class="cai-output-actions">
                <button class="cai-btn-icon" data-action="copy" title="Copy to clipboard">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                  </svg>
                </button>
                <button class="cai-btn-icon" data-action="download" title="Download as text">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/>
                    <line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                </button>
              </div>
            </div>
            <div class="cai-script-content" id="cai-script-content"></div>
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

        // Generate script
        const generateBtn = this.container.querySelector('#cai-generate-script');
        generateBtn?.addEventListener('click', () => this.generateScript());

        // Copy script
        const copyBtn = this.container.querySelector('[data-action="copy"]');
        copyBtn?.addEventListener('click', () => this.copyScript());

        // Download script
        const downloadBtn = this.container.querySelector('[data-action="download"]');
        downloadBtn?.addEventListener('click', () => this.downloadScript());
    }

    async generateScript() {
        const topic = document.getElementById('cai-script-topic')?.value.trim();
        const duration = document.getElementById('cai-script-duration')?.value;
        const style = document.getElementById('cai-script-style')?.value;
        const audience = document.getElementById('cai-script-audience')?.value;

        if (!topic) {
            this.showError('Please enter a video topic');
            return;
        }

        const generateBtn = this.container.querySelector('#cai-generate-script');
        const originalHTML = generateBtn.innerHTML;

        try {
            // Show loading
            generateBtn.disabled = true;
            generateBtn.innerHTML = `
        <svg class="cai-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 3a9 9 0 0 1 9 9"/>
        </svg>
        <span>Generating...</span>
      `;

            // Get API key
            const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
            if (!geminiApiKey) {
                throw new Error('Please set your Gemini API key first');
            }

            // Generate script
            const prompt = this.buildPrompt(topic, duration, style, audience);
            const response = await this.apiClient.generateContent(prompt, geminiApiKey);

            // Parse and display
            const scriptData = this.parseResponse(response);
            this.displayScript(scriptData);

        } catch (error) {
            console.error('Script generation error:', error);
            this.showError(error.message || 'Failed to generate script');
        } finally {
            generateBtn.disabled = false;
            generateBtn.innerHTML = originalHTML;
        }
    }

    buildPrompt(topic, duration, style, audience) {
        return `Generate a detailed YouTube video script for:

Topic: "${topic}"
Duration: ${duration} minutes
Style: ${style}
Target Audience: ${audience}

Create a structured script with:

1. INTRO (0:00-0:30):
   - Strong hook to grab attention
   - Brief topic introduction
   - Value proposition (what viewers will learn)

2. MAIN CONTENT (0:30-${duration - 0.5}:00):
   - Break into 3-5 clear sections
   - Each section with:
     * Timestamp
     * Main point/topic
     * Detailed explanation
     * Examples or demonstrations
     * Transition to next section

3. OUTRO (${duration - 0.5}:00-${duration}:00):
   - Quick recap of key points
   - Call-to-action
   - Subscribe reminder
   - Next video teaser

Requirements:
- Use conversational, ${style} tone
- Appropriate for ${audience} level
- Include pattern interrupts every 2-3 minutes
- Add engagement cues (questions, prompts)
- Suggest B-roll or visual elements
- Natural transitions between sections

Format as JSON:
{
  "title": "Suggested video title",
  "hook": "Opening hook text",
  "intro": {
    "timestamp": "0:00-0:30",
    "content": "Full intro script",
    "visuals": "Suggested visuals"
  },
  "sections": [
    {
      "number": 1,
      "title": "Section title",
      "timestamp": "0:30-X:XX",
      "content": "Full section script",
      "keyPoints": ["point 1", "point 2"],
      "visuals": "Suggested B-roll",
      "transition": "Transition to next section"
    }
  ],
  "outro": {
    "timestamp": "X:XX-${duration}:00",
    "recap": "Key points recap",
    "cta": "Call to action",
    "closing": "Final words"
  }
}`;
    }

    parseResponse(response) {
        try {
            const text = response.candidates[0].content.parts[0].text;
            // Remove markdown code blocks if present
            const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
            return JSON.parse(cleanText);
        } catch (error) {
            console.error('Parse error:', error);
            throw new Error('Failed to parse AI response');
        }
    }

    displayScript(scriptData) {
        const output = this.container.querySelector('#cai-script-output');
        const content = this.container.querySelector('#cai-script-content');

        let html = `
      <div class="cai-script-section">
        <h3 class="cai-section-title">📺 Suggested Title</h3>
        <p class="cai-script-text">${this.escapeHtml(scriptData.title)}</p>
      </div>

      <div class="cai-script-section">
        <h3 class="cai-section-title">🎬 INTRO ${scriptData.intro.timestamp}</h3>
        <p class="cai-script-text"><strong>Hook:</strong> ${this.escapeHtml(scriptData.hook)}</p>
        <p class="cai-script-text">${this.escapeHtml(scriptData.intro.content)}</p>
        ${scriptData.intro.visuals ? `<p class="cai-visuals">🎥 Visuals: ${this.escapeHtml(scriptData.intro.visuals)}</p>` : ''}
      </div>
    `;

        // Add main sections
        scriptData.sections.forEach((section, index) => {
            html += `
        <div class="cai-script-section">
          <h3 class="cai-section-title">📚 SECTION ${section.number}: ${this.escapeHtml(section.title)} ${section.timestamp}</h3>
          <p class="cai-script-text">${this.escapeHtml(section.content)}</p>
          ${section.keyPoints ? `
            <div class="cai-key-points">
              <strong>Key Points:</strong>
              <ul>
                ${section.keyPoints.map(point => `<li>${this.escapeHtml(point)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
          ${section.visuals ? `<p class="cai-visuals">🎥 B-roll: ${this.escapeHtml(section.visuals)}</p>` : ''}
          ${section.transition ? `<p class="cai-transition">➡️ ${this.escapeHtml(section.transition)}</p>` : ''}
        </div>
      `;
        });

        // Add outro
        html += `
      <div class="cai-script-section">
        <h3 class="cai-section-title">🎯 OUTRO ${scriptData.outro.timestamp}</h3>
        <p class="cai-script-text"><strong>Recap:</strong> ${this.escapeHtml(scriptData.outro.recap)}</p>
        <p class="cai-script-text"><strong>CTA:</strong> ${this.escapeHtml(scriptData.outro.cta)}</p>
        <p class="cai-script-text"><strong>Closing:</strong> ${this.escapeHtml(scriptData.outro.closing)}</p>
      </div>
    `;

        content.innerHTML = html;
        output.style.display = 'block';

        // Store for copy/download
        this.currentScript = scriptData;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    copyScript() {
        if (!this.currentScript) return;

        const text = this.formatScriptAsText(this.currentScript);
        navigator.clipboard.writeText(text).then(() => {
            this.showSuccess('Script copied to clipboard!');
        }).catch(err => {
            console.error('Copy failed:', err);
            this.showError('Failed to copy script');
        });
    }

    downloadScript() {
        if (!this.currentScript) return;

        const text = this.formatScriptAsText(this.currentScript);
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `script-${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);

        this.showSuccess('Script downloaded!');
    }

    formatScriptAsText(scriptData) {
        let text = `VIDEO SCRIPT\n`;
        text += `${'='.repeat(50)}\n\n`;
        text += `TITLE: ${scriptData.title}\n\n`;
        text += `${'='.repeat(50)}\n\n`;

        text += `INTRO ${scriptData.intro.timestamp}\n`;
        text += `${'-'.repeat(50)}\n`;
        text += `Hook: ${scriptData.hook}\n\n`;
        text += `${scriptData.intro.content}\n\n`;
        if (scriptData.intro.visuals) {
            text += `Visuals: ${scriptData.intro.visuals}\n\n`;
        }

        scriptData.sections.forEach(section => {
            text += `\nSECTION ${section.number}: ${section.title} ${section.timestamp}\n`;
            text += `${'-'.repeat(50)}\n`;
            text += `${section.content}\n\n`;
            if (section.keyPoints) {
                text += `Key Points:\n`;
                section.keyPoints.forEach(point => text += `  • ${point}\n`);
                text += `\n`;
            }
            if (section.visuals) {
                text += `B-roll: ${section.visuals}\n\n`;
            }
            if (section.transition) {
                text += `Transition: ${section.transition}\n\n`;
            }
        });

        text += `\nOUTRO ${scriptData.outro.timestamp}\n`;
        text += `${'-'.repeat(50)}\n`;
        text += `Recap: ${scriptData.outro.recap}\n\n`;
        text += `CTA: ${scriptData.outro.cta}\n\n`;
        text += `Closing: ${scriptData.outro.closing}\n`;

        return text;
    }

    showError(message) {
        // Simple toast notification
        const toast = document.createElement('div');
        toast.className = 'cai-toast cai-toast-error';
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    showSuccess(message) {
        const toast = document.createElement('div');
        toast.className = 'cai-toast cai-toast-success';
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }
}

// Export for use in main content script
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ScriptGenerator;
}

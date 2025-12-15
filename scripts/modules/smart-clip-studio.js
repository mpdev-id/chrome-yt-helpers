// CreatorAI Studio - Smart Clip Studio Module
// AI-powered clip extraction with multi-language captions

class SmartClipStudio {
  constructor(apiClient) {
    this.apiClient = apiClient;
    this.container = null;
    this.videoData = null;
    this.clips = [];
    this.captions = null;
  }

  init() {
    if (!this.isWatchPage()) return;

    this.waitForElement('#secondary', () => {
      this.injectUI();
      this.loadVideoData();
    });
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

  injectUI() {
    if (document.querySelector('.cai-clip-studio')) return;

    const secondary = document.querySelector('#secondary');
    if (!secondary) return;

    this.container = document.createElement('div');
    this.container.className = 'cai-clip-studio';
    this.container.innerHTML = this.getHTML();

    // Insert after video stats (if exists) or at top
    const statsPanel = document.querySelector('.cai-video-stats');
    if (statsPanel) {
      statsPanel.parentNode.insertBefore(this.container, statsPanel.nextSibling);
    } else {
      secondary.insertBefore(this.container, secondary.firstChild);
    }

    this.attachEvents();
  }

  getHTML() {
    return `
      <div class="cai-clip-panel">
        <div class="cai-clip-header">
          <div class="cai-clip-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 13h6m-3-3v6m5 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z"/>
            </svg>
            <span>🎬 Smart Clip Studio</span>
            <span class="cai-badge cai-badge-pro">PRO</span>
          </div>
          <button class="cai-toggle-btn" id="cai-toggle-clips">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 9l6 6 6-6"/>
            </svg>
          </button>
        </div>

        <div class="cai-clip-content" style="display: none;">
          <!-- Quick Actions -->
          <div class="cai-clip-actions">
            <button class="cai-btn-primary" id="cai-analyze-clips">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 3a9 9 0 0 1 9 9"/>
              </svg>
              <span>Find Best Clips</span>
            </button>

            <select class="cai-select-small" id="cai-clip-count">
              <option value="3">3 clips</option>
              <option value="5" selected>5 clips</option>
              <option value="10">10 clips</option>
            </select>
          </div>

          <!-- Clips List -->
          <div class="cai-clips-list" id="cai-clips-list" style="display: none;">
            <div class="cai-clips-header">
              <h4 class="cai-section-title">🎯 Suggested Clips</h4>
              <div class="cai-clips-actions">
                <button class="cai-btn-icon" id="cai-export-all" title="Export All">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/>
                    <line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                </button>
              </div>
            </div>
            <div id="cai-clips-container"></div>
          </div>

          <!-- Translation Section -->
          <div class="cai-translation-section" id="cai-translation-section" style="display: none;">
            <h4 class="cai-section-title">🌍 Auto Translation</h4>
            
            <div class="cai-form-group">
              <label class="cai-label">Target Languages</label>
              <div class="cai-language-grid">
                <label class="cai-lang-checkbox">
                  <input type="checkbox" value="id" checked>
                  <span>🇮🇩 Indonesian</span>
                </label>
                <label class="cai-lang-checkbox">
                  <input type="checkbox" value="en">
                  <span>🇺🇸 English</span>
                </label>
                <label class="cai-lang-checkbox">
                  <input type="checkbox" value="es">
                  <span>🇪🇸 Spanish</span>
                </label>
                <label class="cai-lang-checkbox">
                  <input type="checkbox" value="pt">
                  <span>🇧🇷 Portuguese</span>
                </label>
                <label class="cai-lang-checkbox">
                  <input type="checkbox" value="fr">
                  <span>🇫🇷 French</span>
                </label>
                <label class="cai-lang-checkbox">
                  <input type="checkbox" value="de">
                  <span>🇩🇪 German</span>
                </label>
                <label class="cai-lang-checkbox">
                  <input type="checkbox" value="ja">
                  <span>🇯🇵 Japanese</span>
                </label>
                <label class="cai-lang-checkbox">
                  <input type="checkbox" value="ko">
                  <span>🇰🇷 Korean</span>
                </label>
              </div>
            </div>

            <button class="cai-btn-primary" id="cai-generate-captions">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 3a9 9 0 0 1 9 9"/>
              </svg>
              <span>Generate Captions</span>
            </button>

            <div id="cai-captions-result" style="display: none; margin-top: 12px;">
              <div class="cai-caption-files" id="cai-caption-files"></div>
            </div>
          </div>

          <!-- Download Guide -->
          <div class="cai-download-guide">
            <h4 class="cai-section-title">📥 Download Guide</h4>
            <div class="cai-guide-tabs">
              <button class="cai-guide-tab active" data-tab="ytdlp">yt-dlp</button>
              <button class="cai-guide-tab" data-tab="manual">Manual</button>
            </div>

            <div class="cai-guide-content active" data-content="ytdlp">
              <p class="cai-guide-desc">Copy command untuk download clips:</p>
              <div class="cai-code-block" id="cai-ytdlp-commands">
                <code>Select clips first to generate commands</code>
              </div>
              <button class="cai-btn-secondary" id="cai-copy-commands">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                </svg>
                <span>Copy Commands</span>
              </button>
            </div>

            <div class="cai-guide-content" data-content="manual">
              <ol class="cai-guide-steps">
                <li>Install yt-dlp: <code>pip install yt-dlp</code></li>
                <li>Copy commands dari tab "yt-dlp"</li>
                <li>Paste di terminal/command prompt</li>
                <li>Videos akan di-download dan di-trim otomatis</li>
                <li>Add captions dengan FFmpeg (optional)</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  attachEvents() {
    // Toggle panel
    const toggleBtn = document.getElementById('cai-toggle-clips');
    const content = this.container.querySelector('.cai-clip-content');
    toggleBtn?.addEventListener('click', () => {
      const isVisible = content.style.display !== 'none';
      content.style.display = isVisible ? 'none' : 'block';
      toggleBtn.classList.toggle('expanded', !isVisible);
    });

    // Analyze clips
    const analyzeBtn = document.getElementById('cai-analyze-clips');
    analyzeBtn?.addEventListener('click', () => this.analyzeClips());

    // Generate captions
    const captionsBtn = document.getElementById('cai-generate-captions');
    captionsBtn?.addEventListener('click', () => this.generateCaptions());

    // Export all
    const exportBtn = document.getElementById('cai-export-all');
    exportBtn?.addEventListener('click', () => this.exportAllClips());

    // Copy commands
    const copyBtn = document.getElementById('cai-copy-commands');
    copyBtn?.addEventListener('click', () => this.copyCommands());

    // Guide tabs
    this.container.querySelectorAll('.cai-guide-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        const tabName = e.currentTarget.dataset.tab;
        this.switchGuideTab(tabName);
      });
    });
  }

  loadVideoData() {
    const videoId = new URLSearchParams(window.location.search).get('v');
    const titleElement = document.querySelector('h1.ytd-watch-metadata yt-formatted-string');
    const durationElement = document.querySelector('.ytp-time-duration');

    this.videoData = {
      videoId: videoId,
      title: titleElement?.textContent?.trim() || '',
      duration: durationElement?.textContent?.trim() || '',
      url: window.location.href
    };
  }

  async analyzeClips() {
    const clipCount = document.getElementById('cai-clip-count')?.value || 5;
    const btn = document.getElementById('cai-analyze-clips');
    const originalHTML = btn.innerHTML;

    try {
      btn.disabled = true;
      btn.innerHTML = '<svg class="cai-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a9 9 0 0 1 9 9"/></svg><span>Analyzing...</span>';

      const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
      if (!geminiApiKey) {
        throw new Error('Please set your Gemini API key first');
      }

      const prompt = `Analyze this YouTube video and suggest ${clipCount} best moments for creating Shorts clips:

Video Title: ${this.videoData.title}
Duration: ${this.videoData.duration}
Video ID: ${this.videoData.videoId}

For each clip, provide:
1. Start time (MM:SS format)
2. End time (MM:SS format, max 60 seconds from start)
3. Clip title (catchy, max 60 chars)
4. Why this moment is engaging
5. Viral potential score (1-100)
6. Hook description (first 3 seconds)
7. Suggested caption text

Return as JSON:
{
  "clips": [
    {
      "startTime": "1:23",
      "endTime": "2:23",
      "title": "Catchy clip title",
      "reason": "Why engaging",
      "viralScore": 85,
      "hook": "Hook description",
      "caption": "Caption text for overlay"
    }
  ]
}

Focus on:
- High engagement moments
- Clear standalone value
- Strong hooks
- Emotional peaks
- Educational/entertaining content`;

      const response = await this.apiClient.generateContent(prompt, geminiApiKey);
      const text = response.candidates[0].content.parts[0].text;
      const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
      const result = JSON.parse(cleanText);

      this.clips = result.clips;
      this.displayClips(result.clips);

      // Show translation section
      const translationSection = document.getElementById('cai-translation-section');
      if (translationSection) translationSection.style.display = 'block';

      // Generate download commands
      this.generateDownloadCommands();

    } catch (error) {
      console.error('Clip analysis error:', error);
      window.CAIErrorHandler?.showError(error, { feature: 'Smart Clip Studio' });
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalHTML;
    }
  }

  displayClips(clips) {
    const container = document.getElementById('cai-clips-container');
    const listSection = document.getElementById('cai-clips-list');

    if (!container || !listSection) return;

    const html = clips.map((clip, index) => `
      <div class="cai-clip-card">
        <div class="cai-clip-card-header">
          <div class="cai-clip-number">#${index + 1}</div>
          <div class="cai-clip-score">
            <span class="cai-viral-score" style="color: ${this.getScoreColor(clip.viralScore)}">
              ${clip.viralScore}
            </span>
            <span class="cai-score-label">Viral Score</span>
          </div>
        </div>

        <div class="cai-clip-card-body">
          <div class="cai-clip-title">${clip.title}</div>
          
          <div class="cai-clip-time">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            <span>${clip.startTime} - ${clip.endTime}</span>
          </div>

          <div class="cai-clip-hook">
            <strong>Hook:</strong> ${clip.hook}
          </div>

          <div class="cai-clip-reason">${clip.reason}</div>

          <div class="cai-clip-caption">
            <strong>Caption:</strong> ${clip.caption}
          </div>
        </div>

        <div class="cai-clip-card-footer">
          <button class="cai-btn-icon" onclick="window.open('${this.getYouTubeClipUrl(clip)}', '_blank')" title="Open YouTube Clip">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
              <polyline points="15 3 21 3 21 9"/>
              <line x1="10" y1="14" x2="21" y2="3"/>
            </svg>
          </button>
          <button class="cai-btn-icon" data-clip-index="${index}" onclick="navigator.clipboard.writeText('${this.getYouTubeClipUrl(clip)}').then(() => window.CAIErrorHandler?.showSuccess('Clip URL copied!'))" title="Copy Clip URL">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
            </svg>
          </button>
        </div>
      </div>
    `).join('');

    container.innerHTML = html;
    listSection.style.display = 'block';
  }

  getYouTubeClipUrl(clip) {
    const startSeconds = this.timeToSeconds(clip.startTime);
    const endSeconds = this.timeToSeconds(clip.endTime);
    return `https://www.youtube.com/clip/Ugkx${this.videoData.videoId}?si=clip&t=${startSeconds}&end=${endSeconds}`;
  }

  timeToSeconds(timeStr) {
    const parts = timeStr.split(':').map(p => parseInt(p) || 0);
    if (parts.length === 2) {
      return parts[0] * 60 + parts[1];
    } else if (parts.length === 3) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    return 0;
  }

  getScoreColor(score) {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#3b82f6';
    if (score >= 40) return '#f59e0b';
    return '#ef4444';
  }

  async generateCaptions() {
    const selectedLangs = Array.from(
      this.container.querySelectorAll('.cai-lang-checkbox input:checked')
    ).map(cb => cb.value);

    if (selectedLangs.length === 0) {
      window.CAIErrorHandler?.showWarning('Please select at least one language');
      return;
    }

    if (this.clips.length === 0) {
      window.CAIErrorHandler?.showWarning('Please analyze clips first');
      return;
    }

    const btn = document.getElementById('cai-generate-captions');
    const originalHTML = btn.innerHTML;

    try {
      btn.disabled = true;
      btn.innerHTML = '<svg class="cai-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a9 9 0 0 1 9 9"/></svg><span>Translating...</span>';

      const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
      if (!geminiApiKey) {
        throw new Error('Please set your Gemini API key first');
      }

      const captions = {};

      for (const lang of selectedLangs) {
        const langName = this.getLanguageName(lang);
        const translations = [];

        for (const clip of this.clips) {
          const prompt = `Translate this caption to ${langName} for a YouTube Short:

Original: "${clip.caption}"

Requirements:
- Keep it concise (max 100 chars)
- Natural and engaging
- Suitable for ${langName} audience

Return only the translated text, no explanations.`;

          const response = await this.apiClient.generateContent(prompt, geminiApiKey);
          const translated = response.candidates[0].content.parts[0].text.trim();

          translations.push({
            clipIndex: this.clips.indexOf(clip),
            original: clip.caption,
            translated: translated,
            startTime: clip.startTime,
            endTime: clip.endTime
          });
        }

        captions[lang] = translations;
      }

      this.captions = captions;
      this.displayCaptions(captions);

    } catch (error) {
      console.error('Caption generation error:', error);
      window.CAIErrorHandler?.showError(error, { feature: 'Caption Translation' });
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalHTML;
    }
  }

  getLanguageName(code) {
    const names = {
      id: 'Indonesian',
      en: 'English',
      es: 'Spanish',
      pt: 'Portuguese',
      fr: 'French',
      de: 'German',
      ja: 'Japanese',
      ko: 'Korean'
    };
    return names[code] || code;
  }

  displayCaptions(captions) {
    const container = document.getElementById('cai-caption-files');
    const resultSection = document.getElementById('cai-captions-result');

    if (!container || !resultSection) return;

    const html = Object.entries(captions).map(([lang, translations]) => `
      <div class="cai-caption-file">
        <div class="cai-caption-file-header">
          <span>${this.getLanguageName(lang)} Captions</span>
          <button class="cai-btn-icon cai-download-srt" data-lang="${lang}" title="Download SRT">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
          </button>
        </div>
        <div class="cai-caption-preview">
          ${translations.slice(0, 2).map(t => `<div class="cai-caption-item">${t.translated}</div>`).join('')}
          ${translations.length > 2 ? `<div class="cai-caption-more">+${translations.length - 2} more</div>` : ''}
        </div>
      </div>
    `).join('');

    container.innerHTML = html;
    resultSection.style.display = 'block';

    // Attach download handlers
    container.querySelectorAll('[data-download="srt"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const lang = e.currentTarget.dataset.lang;
        this.downloadSRT(lang);
      });
    });
  }

  downloadSRT(lang) {
    const translations = this.captions[lang];
    if (!translations) return;

    let srtContent = '';
    translations.forEach((t, index) => {
      const startSRT = this.timeToSRT(t.startTime);
      const endSRT = this.timeToSRT(t.endTime);

      srtContent += `${index + 1}\n`;
      srtContent += `${startSRT} --> ${endSRT}\n`;
      srtContent += `${t.translated}\n\n`;
    });

    const blob = new Blob([srtContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.videoData.videoId}_${lang}.srt`;
    a.click();
    URL.revokeObjectURL(url);

    window.CAIErrorHandler?.showSuccess(`${this.getLanguageName(lang)} SRT downloaded!`);
  }

  timeToSRT(timeStr) {
    const seconds = this.timeToSeconds(timeStr);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')},000`;
  }

  generateDownloadCommands() {
    if (this.clips.length === 0) return;

    const commands = this.clips.map((clip, index) => {
      const startSeconds = this.timeToSeconds(clip.startTime);
      const endSeconds = this.timeToSeconds(clip.endTime);
      const duration = endSeconds - startSeconds;

      return `# Clip ${index + 1}: ${clip.title}
yt-dlp -f "best[height<=1080]" --external-downloader ffmpeg --external-downloader-args "ffmpeg_i:-ss ${startSeconds} -t ${duration}" -o "clip_${index + 1}_%(title)s.%(ext)s" "${this.videoData.url}"`;
    }).join('\n\n');

    const commandsBlock = document.getElementById('cai-ytdlp-commands');
    if (commandsBlock) {
      commandsBlock.innerHTML = `<code>${commands}</code>`;
    }
  }

  copyCommands() {
    const commandsBlock = document.getElementById('cai-ytdlp-commands');
    if (!commandsBlock) return;

    const text = commandsBlock.textContent;
    navigator.clipboard.writeText(text).then(() => {
      window.CAIErrorHandler?.showSuccess('Commands copied to clipboard!');
    });
  }

  exportAllClips() {
    if (this.clips.length === 0) {
      window.CAIErrorHandler?.showWarning('No clips to export');
      return;
    }

    const exportData = {
      video: this.videoData,
      clips: this.clips,
      captions: this.captions,
      generatedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `clips_${this.videoData.videoId}.json`;
    a.click();
    URL.revokeObjectURL(url);

    window.CAIErrorHandler?.showSuccess('Clips data exported!');
  }

  switchGuideTab(tabName) {
    this.container.querySelectorAll('.cai-guide-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.tab === tabName);
    });

    this.container.querySelectorAll('.cai-guide-content').forEach(content => {
      content.classList.toggle('active', content.dataset.content === tabName);
    });
  }
}

// Make sure class is available globally
window.SmartClipStudio = SmartClipStudio;

// Export for CommonJS if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SmartClipStudio;
}

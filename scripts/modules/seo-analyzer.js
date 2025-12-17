// CreatorAI Studio - SEO Score Analyzer Module
// Real-time SEO analysis for YouTube videos

class SEOAnalyzer {
    constructor() {
        this.container = null;
        this.score = 0;
        this.suggestions = [];
        this.titleInput = null;
        this.descriptionInput = null;
        this.tagsContainer = null;
    }

    init() {
        if (!this.isVideoPage()) return;

        this.waitForElement('ytcp-video-metadata-editor', () => {
            this.findInputs();
            this.injectUI();
            this.attachListeners();
            this.analyze(); // Initial analysis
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


    findInputs() {
        // Find title input
        this.titleInput = document.querySelector('#textbox[aria-label*="title" i], #textbox[aria-label*="judul" i]');

        // Find description - try multiple selectors
        this.descriptionInput = document.querySelector('#textbox[aria-label*="description" i], #textbox[aria-label*="deskripsi" i]') ||
            document.querySelector('ytcp-social-suggestions-textbox[label-text*="escription" i] #textbox') ||
            document.querySelector('[id="description-textarea"] #textbox');

        // Debug logging
        console.log('[SEO Analyzer] Title input found:', !!this.titleInput);
        console.log('[SEO Analyzer] Description input found:', !!this.descriptionInput);
        if (this.descriptionInput) {
            console.log('[SEO Analyzer] Description element:', this.descriptionInput);
            console.log('[SEO Analyzer] Description innerText:', this.descriptionInput.innerText?.length || 0);
            console.log('[SEO Analyzer] Description textContent:', this.descriptionInput.textContent?.length || 0);
        }

        // Find tags container
        this.tagsContainer = document.querySelector('ytcp-form-input-container[label*="tag" i]');
    }

    injectUI() {
        // Check if already injected
        if (document.querySelector('.cai-seo-analyzer')) return;

        // Find insertion point (top of metadata editor)
        const metadataEditor = document.querySelector('ytcp-video-metadata-editor');
        if (!metadataEditor) return;

        // Create container
        this.container = document.createElement('div');
        this.container.className = 'cai-seo-analyzer';
        this.container.innerHTML = this.getHTML();

        // Insert at top
        metadataEditor.insertBefore(this.container, metadataEditor.firstChild);
    }

    getHTML() {
        return `
      <div class="cai-seo-panel">
        <div class="cai-seo-header">
          <div class="cai-seo-score-circle" id="cai-seo-score">
            <svg width="80" height="80" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="35" fill="none" stroke="#2d2d2d" stroke-width="6"/>
              <circle 
                id="cai-score-progress" 
                cx="40" 
                cy="40" 
                r="35" 
                fill="none" 
                stroke="#6366f1" 
                stroke-width="6"
                stroke-dasharray="220"
                stroke-dashoffset="220"
                transform="rotate(-90 40 40)"
                style="transition: stroke-dashoffset 0.5s ease"
              />
              <text x="40" y="40" text-anchor="middle" dy="0.3em" class="cai-score-text">
                <tspan id="cai-score-value" font-size="24" font-weight="bold">0</tspan>
                <tspan font-size="12" fill="#888">/100</tspan>
              </text>
            </svg>
          </div>
          
          <div class="cai-seo-info">
            <h3 class="cai-seo-title">
              <span>🎯 SEO Score</span>
              <span id="cai-seo-rating" class="cai-rating">Analyzing...</span>
            </h3>
            <p class="cai-seo-subtitle">Real-time optimization analysis</p>
            <div class="cai-quick-stats">
              <span class="cai-stat" id="cai-stat-title">Title: -</span>
              <span class="cai-stat" id="cai-stat-desc">Description: -</span>
              <span class="cai-stat" id="cai-stat-tags">Tags: -</span>
            </div>
          </div>
        </div>

        <div class="cai-seo-details" id="cai-seo-details">
          <div class="cai-analysis-section">
            <h4 class="cai-section-title">📝 Title Analysis</h4>
            <div id="cai-title-checks" class="cai-checks"></div>
          </div>

          <div class="cai-analysis-section">
            <h4 class="cai-section-title">📄 Description Analysis</h4>
            <div id="cai-desc-checks" class="cai-checks"></div>
          </div>

          <div class="cai-analysis-section">
            <h4 class="cai-section-title">🏷️ Tags Analysis</h4>
            <div id="cai-tags-checks" class="cai-checks"></div>
          </div>

          <div class="cai-suggestions-section" id="cai-suggestions">
            <h4 class="cai-section-title">💡 Quick Fixes</h4>
            <div id="cai-suggestions-list" class="cai-suggestions-list"></div>
          </div>
        </div>
      </div>
    `;
    }

    attachListeners() {
        // Listen to title changes
        if (this.titleInput) {
            this.titleInput.addEventListener('input', () => this.debounce(() => this.analyze(), 500));
            this.titleInput.addEventListener('blur', () => this.analyze());
        }

        // Listen to description changes
        if (this.descriptionInput) {
            this.descriptionInput.addEventListener('input', () => this.debounce(() => this.analyze(), 500));
            this.descriptionInput.addEventListener('blur', () => this.analyze());
        }

        // Listen to tags changes (use MutationObserver)
        if (this.tagsContainer) {
            const observer = new MutationObserver(() => this.debounce(() => this.analyze(), 500));
            observer.observe(this.tagsContainer, { childList: true, subtree: true });
        }
    }

    debounceTimer = null;
    debounce(func, wait) {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(func, wait);
    }

    analyze() {
        console.log('[SEO Analyzer] ========== analyze() CALLED ==========');

        // Get values with multiple fallback methods
        const title = this.titleInput?.textContent?.trim() || '';
        console.log('[SEO Analyzer] Title length:', title.length);

        // For description, try multiple methods
        let description = '';
        if (this.descriptionInput) {
            description = this.descriptionInput.innerText?.trim() ||
                this.descriptionInput.textContent?.trim() ||
                this.descriptionInput.value?.trim() || '';
        }
        console.log('[SEO Analyzer] Description length:', description.length);

        const tags = this.getTags();
        console.log('[SEO Analyzer] Tags returned:', tags.length);

        // Calculate score
        const titleScore = this.analyzeTitleScore(title);
        const descScore = this.analyzeDescriptionScore(description);
        const tagsScore = this.analyzeTagsScore(tags);

        this.score = Math.round((titleScore.score + descScore.score + tagsScore.score) / 3);
        this.suggestions = [
            ...titleScore.suggestions,
            ...descScore.suggestions,
            ...tagsScore.suggestions
        ];

        // Update UI
        this.updateScoreDisplay();
        this.updateTitleChecks(titleScore.checks);
        this.updateDescriptionChecks(descScore.checks);
        this.updateTagsChecks(tagsScore.checks);
        this.updateSuggestions();
    }

    getTags() {
        // Find the chip-bar container first
        const chipBar = document.querySelector('ytcp-chip-bar#chip-bar');

        if (!chipBar) {
            console.log('[SEO Analyzer] ytcp-chip-bar not found - tags section may not be loaded');
            return [];
        }

        // Query ytcp-chip elements inside the chip-bar
        const chipElements = chipBar.querySelectorAll('ytcp-chip');
        console.log('[SEO Analyzer] Found ytcp-chip elements:', chipElements.length);

        if (chipElements.length === 0) {
            console.log('[SEO Analyzer] No chips found - user may need to expand tags section');
            return [];
        }

        // Extract text from each chip
        const tags = Array.from(chipElements).map(chip => {
            // Try to get #chip-text div, fallback to textContent
            const textDiv = chip.querySelector('#chip-text');
            const text = textDiv ? textDiv.textContent.trim() : chip.textContent.trim();
            console.log('[SEO Analyzer] Tag:', text);
            return text;
        }).filter(tag => tag && tag.length > 0);

        console.log('[SEO Analyzer] Total tags extracted:', tags.length);
        console.log('[SEO Analyzer] Tags:', tags);

        return tags;
    }

    analyzeTitleScore(title) {
        const checks = [];
        const suggestions = [];
        let score = 0;

        // Length check (60-70 optimal)
        const length = title.length;
        if (length >= 60 && length <= 70) {
            checks.push({ status: 'success', text: `Length: ${length} chars (optimal)` });
            score += 15;
        } else if (length >= 50 && length < 60) {
            checks.push({ status: 'warning', text: `Length: ${length} chars (could be longer)` });
            suggestions.push({
                text: `Add ${60 - length} more characters to title`,
                impact: '+5 SEO score',
                action: 'optimize_title',
                params: { type: 'extend_length', targetLength: 60, currentTitle: title }
            });
            score += 10;
        } else if (length > 70 && length <= 80) {
            checks.push({ status: 'warning', text: `Length: ${length} chars (a bit long)` });
            suggestions.push({
                text: `Shorten title by ${length - 70} characters`,
                impact: '+5 SEO score',
                action: 'optimize_title',
                params: { type: 'shorten_length', targetLength: 70, currentTitle: title }
            });
            score += 10;
        } else {
            checks.push({ status: 'error', text: `Length: ${length} chars (not optimal)` });
            suggestions.push({
                text: `Adjust title to 60-70 characters`,
                impact: '+15 SEO score',
                action: 'optimize_title',
                params: { type: 'adjust_length', targetLength: 65, currentTitle: title }
            });
            score += 0;
        }

        // Numbers check
        if (/\d/.test(title)) {
            checks.push({ status: 'success', text: 'Contains numbers ✓' });
            score += 10;
        } else {
            checks.push({ status: 'warning', text: 'No numbers found' });
            suggestions.push({
                text: 'Add numbers (e.g., "5 Tips", "2024")',
                impact: '+10 SEO score',
                action: 'optimize_title',
                params: { type: 'add_numbers', currentTitle: title }
            });
        }

        // Power words check
        const powerWords = ['best', 'top', 'ultimate', 'complete', 'guide', 'how to', 'easy', 'simple', 'quick', 'amazing', 'incredible', 'proven'];
        const hasPowerWord = powerWords.some(word => title.toLowerCase().includes(word));
        if (hasPowerWord) {
            checks.push({ status: 'success', text: 'Contains power words ✓' });
            score += 10;
        } else {
            checks.push({ status: 'warning', text: 'No power words detected' });
            suggestions.push({
                text: 'Add power words (Best, Ultimate, Complete)',
                impact: '+10 SEO score',
                action: 'optimize_title',
                params: { type: 'add_power_words', currentTitle: title }
            });
        }

        // Keyword position (first 50 chars)
        if (title.length > 0) {
            checks.push({ status: 'success', text: 'Title exists ✓' });
            score += 5;
        }

        // Capitalization check
        const words = title.split(' ');
        const capitalizedWords = words.filter(w => w.length > 0 && w[0] === w[0].toUpperCase());
        if (capitalizedWords.length >= words.length * 0.5) {
            checks.push({ status: 'success', text: 'Good capitalization ✓' });
            score += 5;
        } else {
            checks.push({ status: 'info', text: 'Consider title case capitalization' });
        }

        // Brackets/parentheses (can boost CTR)
        if (/[\[\(].*[\]\)]/.test(title)) {
            checks.push({ status: 'success', text: 'Uses brackets/parentheses ✓' });
            score += 5;
        }

        return { score: Math.min(score, 40), checks, suggestions };
    }

    analyzeDescriptionScore(description) {
        const checks = [];
        const suggestions = [];
        let score = 0;

        // Length check (400+ optimal)
        const length = description.length;
        if (length >= 400) {
            checks.push({ status: 'success', text: `Length: ${length} chars (good)` });
            score += 10;
        } else if (length >= 200) {
            checks.push({ status: 'warning', text: `Length: ${length} chars (could be longer)` });
            suggestions.push({
                text: `Add ${400 - length} more characters`,
                impact: '+5 SEO score',
                action: 'enhance_description',
                params: { type: 'extend_length', targetLength: 400, currentDescription: description }
            });
            score += 5;
        } else {
            checks.push({ status: 'error', text: `Length: ${length} chars (too short)` });
            suggestions.push({
                text: 'Write at least 400 characters',
                impact: '+10 SEO score',
                action: 'enhance_description',
                params: { type: 'write_minimum', targetLength: 400, currentDescription: description }
            });
        }

        // Timestamps check
        const hasTimestamps = /\d{1,2}:\d{2}/.test(description);
        if (hasTimestamps) {
            checks.push({ status: 'success', text: 'Contains timestamps ✓' });
            score += 10;
        } else {
            checks.push({ status: 'warning', text: 'No timestamps found' });
            suggestions.push({
                text: 'Add chapter timestamps (0:00, 1:23)',
                impact: '+10 SEO score',
                action: 'enhance_description',
                params: { type: 'add_timestamps', currentDescription: description }
            });
        }

        // Links check
        const hasLinks = /https?:\/\//.test(description);
        if (hasLinks) {
            checks.push({ status: 'success', text: 'Contains links ✓' });
            score += 5;
        } else {
            checks.push({ status: 'info', text: 'Consider adding social media links' });
            suggestions.push({ text: 'Add links to social media/website', impact: '+5 SEO score' });
        }

        // Hashtags check
        const hashtags = description.match(/#\w+/g);
        if (hashtags && hashtags.length >= 3) {
            checks.push({ status: 'success', text: `${hashtags.length} hashtags found ✓` });
            score += 5;
        } else if (hashtags && hashtags.length > 0) {
            checks.push({ status: 'warning', text: `Only ${hashtags.length} hashtags` });
            suggestions.push({ text: 'Add more hashtags (3-5 recommended)', impact: '+3 SEO score' });
            score += 2;
        } else {
            checks.push({ status: 'warning', text: 'No hashtags found' });
            suggestions.push({ text: 'Add 3-5 relevant hashtags', impact: '+5 SEO score' });
        }

        // Call-to-action check
        const ctaWords = ['subscribe', 'like', 'comment', 'share', 'follow', 'check out'];
        const hasCTA = ctaWords.some(word => description.toLowerCase().includes(word));
        if (hasCTA) {
            checks.push({ status: 'success', text: 'Has call-to-action ✓' });
            score += 5;
        } else {
            checks.push({ status: 'info', text: 'No clear call-to-action' });
        }

        // First 150 chars (shown in search)
        if (length > 0) {
            const first150 = description.substring(0, 150);
            if (first150.length >= 100) {
                checks.push({ status: 'success', text: 'Good opening (first 150 chars)' });
                score += 5;
            }
        }

        return { score: Math.min(score, 30), checks, suggestions };
    }

    analyzeTagsScore(tags) {
        const checks = [];
        const suggestions = [];
        let score = 0;

        // Number of tags (10-15 optimal)
        const tagCount = tags.length;
        if (tagCount >= 10 && tagCount <= 15) {
            checks.push({ status: 'success', text: `${tagCount} tags (optimal)` });
            score += 15;
        } else if (tagCount >= 5 && tagCount < 10) {
            checks.push({ status: 'warning', text: `${tagCount} tags (add more)` });
            suggestions.push({
                text: `Add ${10 - tagCount} more tags`,
                impact: '+8 SEO score',
                action: 'generate_tags',
                params: { targetCount: 10 - tagCount }
            });
            score += 8;
        } else if (tagCount > 15) {
            checks.push({ status: 'warning', text: `${tagCount} tags (too many)` });
            suggestions.push({ text: `Remove ${tagCount - 15} tags`, impact: '+5 SEO score' });
            score += 10;
        } else {
            checks.push({ status: 'error', text: `${tagCount} tags (too few)` });
            suggestions.push({
                text: 'Add at least 10 tags',
                impact: '+15 SEO score',
                action: 'generate_tags',
                params: { targetCount: 10 }
            });
        }

        // Long-tail keywords (3+ words)
        const longTailTags = tags.filter(tag => tag.split(' ').length >= 3);
        if (longTailTags.length >= 3) {
            checks.push({ status: 'success', text: `${longTailTags.length} long-tail keywords ✓` });
            score += 10;
        } else {
            checks.push({ status: 'warning', text: 'Few long-tail keywords' });
            suggestions.push({ text: 'Add 3+ word phrases as tags', impact: '+10 SEO score' });
            score += 5;
        }

        // Tag diversity
        if (tagCount > 0) {
            const avgLength = tags.reduce((sum, tag) => sum + tag.length, 0) / tagCount;
            if (avgLength >= 10 && avgLength <= 30) {
                checks.push({ status: 'success', text: 'Good tag diversity ✓' });
                score += 5;
            }
        }

        return { score: Math.min(score, 30), checks, suggestions };
    }

    updateScoreDisplay() {
        const scoreValue = document.getElementById('cai-score-value');
        const scoreProgress = document.getElementById('cai-score-progress');
        const rating = document.getElementById('cai-seo-rating');

        if (scoreValue) scoreValue.textContent = this.score;

        // Update progress circle
        if (scoreProgress) {
            const circumference = 220;
            const offset = circumference - (this.score / 100) * circumference;
            scoreProgress.style.strokeDashoffset = offset;

            // Color based on score
            if (this.score >= 80) {
                scoreProgress.style.stroke = '#10b981'; // Green
            } else if (this.score >= 60) {
                scoreProgress.style.stroke = '#f59e0b'; // Orange
            } else {
                scoreProgress.style.stroke = '#ef4444'; // Red
            }
        }

        // Update rating text
        if (rating) {
            if (this.score >= 80) {
                rating.textContent = 'Excellent ✓';
                rating.className = 'cai-rating cai-rating-excellent';
            } else if (this.score >= 60) {
                rating.textContent = 'Good';
                rating.className = 'cai-rating cai-rating-good';
            } else if (this.score >= 40) {
                rating.textContent = 'Fair';
                rating.className = 'cai-rating cai-rating-fair';
            } else {
                rating.textContent = 'Needs Work';
                rating.className = 'cai-rating cai-rating-poor';
            }
        }

        // Update quick stats
        const title = this.titleInput?.textContent?.trim() || '';

        let description = '';
        if (this.descriptionInput) {
            description = this.descriptionInput.innerText?.trim() ||
                this.descriptionInput.textContent?.trim() ||
                this.descriptionInput.value?.trim() || '';
        }

        const tags = this.getTags();

        document.getElementById('cai-stat-title').textContent = `Title: ${title.length} chars`;
        document.getElementById('cai-stat-desc').textContent = `Description: ${description.length} chars`;
        document.getElementById('cai-stat-tags').textContent = `Tags: ${tags.length}`;
    }

    updateTitleChecks(checks) {
        const container = document.getElementById('cai-title-checks');
        if (!container) return;

        container.innerHTML = checks.map(check => `
      <div class="cai-check cai-check-${check.status}">
        <span class="cai-check-icon">${this.getCheckIcon(check.status)}</span>
        <span class="cai-check-text">${check.text}</span>
      </div>
    `).join('');
    }

    updateDescriptionChecks(checks) {
        const container = document.getElementById('cai-desc-checks');
        if (!container) return;

        container.innerHTML = checks.map(check => `
      <div class="cai-check cai-check-${check.status}">
        <span class="cai-check-icon">${this.getCheckIcon(check.status)}</span>
        <span class="cai-check-text">${check.text}</span>
      </div>
    `).join('');
    }

    updateTagsChecks(checks) {
        const container = document.getElementById('cai-tags-checks');
        if (!container) return;

        container.innerHTML = checks.map(check => `
      <div class="cai-check cai-check-${check.status}">
        <span class="cai-check-icon">${this.getCheckIcon(check.status)}</span>
        <span class="cai-check-text">${check.text}</span>
      </div>
    `).join('');
    }

    updateSuggestions() {
        const container = document.getElementById('cai-suggestions-list');
        if (!container) return;

        if (this.suggestions.length === 0) {
            container.innerHTML = '<p class="cai-no-suggestions">🎉 Great job! No major issues found.</p>';
            return;
        }

        // Sort by impact (extract number)
        const sorted = this.suggestions.sort((a, b) => {
            const impactA = parseInt(a.impact.match(/\d+/)?.[0] || '0');
            const impactB = parseInt(b.impact.match(/\d+/)?.[0] || '0');
            return impactB - impactA;
        });

        container.innerHTML = sorted.map((suggestion, index) => `
      <div class="cai-suggestion">
        <span class="cai-suggestion-text">• ${suggestion.text}</span>
        <span class="cai-suggestion-impact">${suggestion.impact}</span>
        ${suggestion.action ? `
          <button class="cai-fix-btn" data-index="${index}">
            ✨ Apply Fix
          </button>
        ` : ''}
      </div>
    `).join('');

        // Add event listeners to Apply Fix buttons
        container.querySelectorAll('.cai-fix-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const index = parseInt(e.target.dataset.index);
                const suggestion = sorted[index];

                btn.disabled = true;
                btn.textContent = '⏳ Applying...';

                try {
                    await this.applyQuickFix(suggestion);
                    btn.textContent = '✅ Applied!';
                    btn.classList.add('cai-fix-btn-success');

                    // Re-analyze after 1 second
                    setTimeout(() => this.analyze(), 1000);
                } catch (error) {
                    btn.textContent = '❌ Failed';
                    btn.classList.add('cai-fix-btn-error');
                    console.error('[SEO Analyzer] Fix failed:', error);

                    // Show error to user
                    alert(`Failed to apply fix: ${error.message}`);

                    // Reset button after 2 seconds
                    setTimeout(() => {
                        btn.textContent = '✨ Apply Fix';
                        btn.disabled = false;
                        btn.classList.remove('cai-fix-btn-error');
                    }, 2000);
                }
            });
        });
    }

    // ========== AI-POWERED QUICK FIXES ==========

    async applyQuickFix(suggestion) {
        console.log('[SEO Analyzer] Applying fix:', suggestion);

        switch (suggestion.action) {
            case 'optimize_title':
                await this.optimizeTitle(suggestion.params);
                break;
            case 'enhance_description':
                await this.enhanceDescription(suggestion.params);
                break;
            case 'generate_tags':
                await this.generateTags(suggestion.params);
                break;
            default:
                throw new Error(`Unknown action: ${suggestion.action}`);
        }
    }

    async optimizeTitle(params) {
        console.log('[SEO Analyzer] Optimizing title with params:', params);

        // Get API key via message passing to avoid context invalidation
        let geminiApiKey;
        try {
            const response = await chrome.runtime.sendMessage({ action: 'getApiKey' });
            geminiApiKey = response?.apiKey;
        } catch (error) {
            console.error('[SEO Analyzer] Failed to get API key:', error);
            throw new Error('Extension context error. Please refresh the page (F5) and try again.');
        }

        if (!geminiApiKey) {
            throw new Error('Please set Gemini API key in extension settings');
        }

        // Build prompt based on type
        let prompt = '';
        const currentTitle = params.currentTitle || '';

        switch (params.type) {
            case 'extend_length':
                prompt = `Optimize this YouTube video title to be around ${params.targetLength} characters (currently ${currentTitle.length} chars). Make it more engaging and SEO-friendly while keeping the same meaning: "${currentTitle}". Return ONLY the optimized title, nothing else.`;
                break;
            case 'shorten_length':
                prompt = `Shorten this YouTube video title to around ${params.targetLength} characters (currently ${currentTitle.length} chars) while keeping it engaging and SEO-friendly: "${currentTitle}". Return ONLY the shortened title, nothing else.`;
                break;
            case 'adjust_length':
                prompt = `Optimize this YouTube video title to be around ${params.targetLength} characters for best SEO: "${currentTitle}". Make it engaging and click-worthy. Return ONLY the optimized title, nothing else.`;
                break;
            case 'add_numbers':
                prompt = `Add relevant numbers to this YouTube video title to make it more engaging (e.g., "5 Tips", "2024", "Top 10"): "${currentTitle}". Keep it under 70 characters. Return ONLY the optimized title, nothing else.`;
                break;
            case 'add_power_words':
                prompt = `Add power words (Best, Ultimate, Complete, Amazing, etc.) to this YouTube video title to make it more engaging: "${currentTitle}". Keep it under 70 characters. Return ONLY the optimized title, nothing else.`;
                break;
            default:
                prompt = `Optimize this YouTube video title for SEO and engagement: "${currentTitle}". Keep it under 70 characters. Return ONLY the optimized title, nothing else.`;
        }

        // Call Gemini API
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 100
                }
            })
        });

        if (!response.ok) {
            // Get detailed error message
            let errorMessage = `API error (${response.status} ${response.statusText})`;
            try {
                const errorData = await response.json();
                if (errorData.error) {
                    errorMessage += `: ${errorData.error.message || JSON.stringify(errorData.error)}`;
                }
            } catch (e) {
                // If can't parse error, just use status
                errorMessage += '. Please check your API key and try again.';
            }
            console.error('[SEO Analyzer] API Error:', errorMessage);
            throw new Error(errorMessage);
        }

        const data = await response.json();
        console.log('[SEO Analyzer] API Response:', data);

        const optimizedTitle = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

        if (!optimizedTitle) {
            console.error('[SEO Analyzer] No title in response:', data);
            throw new Error('Failed to generate optimized title. API returned no content.');
        }

        // Apply to title input
        if (this.titleInput) {
            this.titleInput.textContent = optimizedTitle;
            this.titleInput.dispatchEvent(new Event('input', { bubbles: true }));
            console.log('[SEO Analyzer] Title updated to:', optimizedTitle);
        } else {
            throw new Error('Title input not found');
        }
    }

    async enhanceDescription(params) {
        console.log('[SEO Analyzer] Enhancing description with params:', params);

        // Get API key
        let geminiApiKey;
        try {
            const response = await chrome.runtime.sendMessage({ action: 'getApiKey' });
            geminiApiKey = response?.apiKey;
        } catch (error) {
            console.error('[SEO Analyzer] Failed to get API key:', error);
            throw new Error('Extension context error. Please refresh the page (F5) and try again.');
        }

        if (!geminiApiKey) {
            throw new Error('Please set Gemini API key in extension settings');
        }

        // Build prompt based on type
        let prompt = '';
        const currentDescription = params.currentDescription || '';
        const title = this.titleInput?.textContent?.trim() || '';

        switch (params.type) {
            case 'extend_length':
                prompt = `Enhance this YouTube video description to be around ${params.targetLength} characters (currently ${currentDescription.length} chars). Keep the same meaning but make it more detailed and SEO-friendly. Video title: "${title}". Current description: "${currentDescription}". Return ONLY the enhanced description, nothing else.`;
                break;
            case 'write_minimum':
                prompt = `Write a comprehensive YouTube video description of at least ${params.targetLength} characters for a video titled "${title}". Current description: "${currentDescription}". Make it SEO-friendly, engaging, and informative. Return ONLY the description, nothing else.`;
                break;
            case 'add_timestamps':
                prompt = `Add chapter timestamps to this YouTube video description. Video title: "${title}". Description: "${currentDescription}". Add timestamps in format (0:00, 1:23, etc.) at the beginning. Return ONLY the enhanced description with timestamps, nothing else.`;
                break;
            default:
                prompt = `Enhance this YouTube video description for better SEO and engagement. Title: "${title}". Description: "${currentDescription}". Return ONLY the enhanced description, nothing else.`;
        }

        // Call Gemini API
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 500
                }
            })
        });

        if (!response.ok) {
            let errorMessage = `API error (${response.status} ${response.statusText})`;
            try {
                const errorData = await response.json();
                if (errorData.error) {
                    errorMessage += `: ${errorData.error.message || JSON.stringify(errorData.error)}`;
                }
            } catch (e) {
                errorMessage += '. Please check your API key and try again.';
            }
            console.error('[SEO Analyzer] API Error:', errorMessage);
            throw new Error(errorMessage);
        }

        const data = await response.json();
        console.log('[SEO Analyzer] API Response:', data);

        const enhancedDescription = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

        if (!enhancedDescription) {
            console.error('[SEO Analyzer] No description in response:', data);
            throw new Error('Failed to generate enhanced description. API returned no content.');
        }

        // Apply to description input
        if (this.descriptionInput) {
            this.descriptionInput.innerText = enhancedDescription;
            this.descriptionInput.dispatchEvent(new Event('input', { bubbles: true }));
            console.log('[SEO Analyzer] Description updated');
        } else {
            throw new Error('Description input not found');
        }
    }

    async generateTags(params) {
        console.log('[SEO Analyzer] Generating tags with params:', params);

        // Get API key
        let geminiApiKey;
        try {
            const response = await chrome.runtime.sendMessage({ action: 'getApiKey' });
            geminiApiKey = response?.apiKey;
        } catch (error) {
            console.error('[SEO Analyzer] Failed to get API key:', error);
            throw new Error('Extension context error. Please refresh the page (F5) and try again.');
        }

        if (!geminiApiKey) {
            throw new Error('Please set Gemini API key in extension settings');
        }

        // Get current video info
        const title = this.titleInput?.textContent?.trim() || '';
        const description = this.descriptionInput?.innerText?.trim() || '';
        const targetCount = params.targetCount || 10;

        // Build prompt
        const prompt = `Generate ${targetCount} relevant YouTube tags for this video. Title: "${title}". Description: "${description}". Return ONLY a comma-separated list of tags, nothing else. Make them SEO-friendly and relevant.`;

        // Call Gemini API
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 200
                }
            })
        });

        if (!response.ok) {
            let errorMessage = `API error (${response.status} ${response.statusText})`;
            try {
                const errorData = await response.json();
                if (errorData.error) {
                    errorMessage += `: ${errorData.error.message || JSON.stringify(errorData.error)}`;
                }
            } catch (e) {
                errorMessage += '. Please check your API key and try again.';
            }
            console.error('[SEO Analyzer] API Error:', errorMessage);
            throw new Error(errorMessage);
        }

        const data = await response.json();
        console.log('[SEO Analyzer] API Response:', data);

        const tagsText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

        if (!tagsText) {
            console.error('[SEO Analyzer] No tags in response:', data);
            throw new Error('Failed to generate tags. API returned no content.');
        }

        // Parse tags (comma-separated)
        const newTags = tagsText.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);

        if (newTags.length === 0) {
            throw new Error('No valid tags generated');
        }

        // Find tags input and add tags
        const tagsContainer = document.querySelector('ytcp-chip-bar#chip-bar');
        if (!tagsContainer) {
            throw new Error('Tags input not found. Please scroll to tags section.');
        }

        // Find the text input for tags
        const tagsInput = tagsContainer.querySelector('#text-input');
        if (!tagsInput) {
            throw new Error('Tags text input not found');
        }

        // Add each tag
        for (const tag of newTags) {
            tagsInput.value = tag;
            tagsInput.dispatchEvent(new Event('input', { bubbles: true }));

            // Simulate Enter key to add tag
            const enterEvent = new KeyboardEvent('keydown', {
                key: 'Enter',
                code: 'Enter',
                keyCode: 13,
                bubbles: true
            });
            tagsInput.dispatchEvent(enterEvent);

            // Small delay between tags
            await new Promise(resolve => setTimeout(resolve, 100));
        }

        console.log('[SEO Analyzer] Tags added:', newTags.length);
    }

    getCheckIcon(status) {
        const icons = {
            success: '✅',
            warning: '⚠️',
            error: '❌',
            info: 'ℹ️'
        };
        return icons[status] || 'ℹ️';
    }
}

// Make sure class is available globally
window.SEOAnalyzer = SEOAnalyzer;

// Export for CommonJS if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SEOAnalyzer;
}

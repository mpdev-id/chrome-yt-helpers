// CreatorAI Studio - Public YouTube Panel
// Unified container for all public YouTube features

class PublicYouTubePanel {
    constructor() {
        this.isOpen = false;
        this.sections = new Map();
        this.container = null;
        this.triggerButton = null;
    }

    init() {
        console.log('[CreatorAI] Initializing Public YouTube Panel...');

        // Wait for page to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }
    }

    setup() {
        this.createTriggerButton();
        this.createPanel();
        this.attachEvents();
        console.log('[CreatorAI] Public YouTube Panel ready');
    }

    createTriggerButton() {
        this.triggerButton = document.createElement('button');
        this.triggerButton.className = 'cai-youtube-trigger';
        this.triggerButton.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
        <path d="M12 2L2 7l10 5 10-5-10-5z"/>
        <path d="M2 17l10 5 10-5"/>
        <path d="M2 12l10 5 10-5"/>
      </svg>
      <span class="cai-badge">0</span>
    `;
        this.triggerButton.title = 'CreatorAI Tools';

        document.body.appendChild(this.triggerButton);
    }

    createPanel() {
        this.container = document.createElement('div');
        this.container.className = 'cai-youtube-panel';
        this.container.innerHTML = `
      <div class="cai-panel-header">
        <div class="cai-panel-title">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
            <path d="M2 17l10 5 10-5"/>
            <path d="M2 12l10 5 10-5"/>
          </svg>
          <h3>CreatorAI Tools</h3>
        </div>
        <div class="cai-panel-actions">
          <button class="cai-panel-btn" data-action="minimize" title="Minimize">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
          </button>
          <button class="cai-panel-btn" data-action="close" title="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>
      
      <div class="cai-panel-body">
        <!-- Sections will be added here -->
      </div>
    `;

        document.body.appendChild(this.container);
    }

    attachEvents() {
        // Trigger button click
        this.triggerButton.addEventListener('click', () => this.toggle());

        // Panel action buttons
        this.container.querySelector('[data-action="close"]').addEventListener('click', () => this.close());
        this.container.querySelector('[data-action="minimize"]').addEventListener('click', () => this.minimize());

        // Click outside to close
        document.addEventListener('click', (e) => {
            if (this.isOpen &&
                !this.container.contains(e.target) &&
                !this.triggerButton.contains(e.target)) {
                this.close();
            }
        });
    }

    toggle() {
        if (this.isOpen) {
            this.close();
        } else {
            this.open();
        }
    }

    open() {
        this.isOpen = true;
        this.container.classList.add('open');
        this.triggerButton.classList.add('active');
    }

    close() {
        this.isOpen = false;
        this.container.classList.remove('open');
        this.triggerButton.classList.remove('active');
    }

    minimize() {
        this.container.classList.toggle('minimized');
    }

    addSection(id, title, icon, content, options = {}) {
        const section = document.createElement('div');
        section.className = 'cai-section';
        section.dataset.section = id;

        if (options.collapsed) {
            section.classList.add('collapsed');
        }

        section.innerHTML = `
      <div class="cai-section-header">
        <div class="cai-section-title">
          <span class="cai-section-icon">${icon}</span>
          <span class="cai-section-name">${title}</span>
        </div>
        <button class="cai-section-toggle">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>
      </div>
      
      <div class="cai-section-content">
        ${content}
      </div>
    `;

        // Add toggle functionality
        const toggleBtn = section.querySelector('.cai-section-toggle');
        const header = section.querySelector('.cai-section-header');

        const toggleSection = () => {
            section.classList.toggle('collapsed');
        };

        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleSection();
        });

        header.addEventListener('click', toggleSection);

        // Add to panel
        const panelBody = this.container.querySelector('.cai-panel-body');
        panelBody.appendChild(section);

        // Store reference
        this.sections.set(id, section);

        // Update badge count
        this.updateBadge();

        return section;
    }

    removeSection(id) {
        const section = this.sections.get(id);
        if (section) {
            section.remove();
            this.sections.delete(id);
            this.updateBadge();
        }
    }

    updateSection(id, content) {
        const section = this.sections.get(id);
        if (section) {
            const contentEl = section.querySelector('.cai-section-content');
            contentEl.innerHTML = content;
        }
    }

    updateBadge() {
        const badge = this.triggerButton.querySelector('.cai-badge');
        const count = this.sections.size;
        badge.textContent = count;
        badge.style.display = count > 0 ? 'flex' : 'none';
    }

    getSectionElement(id) {
        return this.sections.get(id);
    }

    collapseAll() {
        this.sections.forEach(section => {
            section.classList.add('collapsed');
        });
    }

    expandAll() {
        this.sections.forEach(section => {
            section.classList.remove('collapsed');
        });
    }
}

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.PublicYouTubePanel = PublicYouTubePanel;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = PublicYouTubePanel;
}

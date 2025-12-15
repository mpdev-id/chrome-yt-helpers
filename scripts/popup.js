document.addEventListener('DOMContentLoaded', async () => {
    // Elements
    const apiInput = document.getElementById('gemini-api');
    const pasteApiBtn = document.getElementById('paste-api');
    const saveApiBtn = document.getElementById('save-api');
    const statusSection = document.getElementById('status-section');

    // Preferences elements
    const defaultLanguage = document.getElementById('default-language');
    const geminiModel = document.getElementById('gemini-model');
    const contentStyle = document.getElementById('content-style');
    const targetAudience = document.getElementById('target-audience');
    const videoDuration = document.getElementById('video-duration');
    const savePreferencesBtn = document.getElementById('save-preferences');

    // Action buttons
    const testFeaturesBtn = document.getElementById('test-features');
    const viewDocsBtn = document.getElementById('view-docs');
    const checkQuotaBtn = document.getElementById('check-quota');
    const resetSettingsBtn = document.getElementById('reset-settings');

    // Load API Key
    chrome.storage.sync.get(['geminiApiKey'], function (result) {
        if (result.geminiApiKey) {
            apiInput.value = result.geminiApiKey;
            if (statusSection) {
                statusSection.style.display = 'block';
            }
        }
    });

    // Load Preferences
    chrome.storage.sync.get([
        'defaultLanguage',
        'geminiModel',
        'contentStyle',
        'targetAudience',
        'videoDuration'
    ], (result) => {
        if (defaultLanguage && result.defaultLanguage) {
            defaultLanguage.value = result.defaultLanguage;
        }
        if (geminiModel && result.geminiModel) {
            geminiModel.value = result.geminiModel;
        }
        if (contentStyle && result.contentStyle) {
            contentStyle.value = result.contentStyle;
        }
        if (targetAudience && result.targetAudience) {
            targetAudience.value = result.targetAudience;
        }
        if (videoDuration && result.videoDuration) {
            videoDuration.value = result.videoDuration;
        }
    });

    // Paste API Key
    if (pasteApiBtn) {
        pasteApiBtn.addEventListener('click', async function () {
            try {
                const text = await navigator.clipboard.readText();
                apiInput.value = text.trim();
                showToast('API key pasted!', 'success');
            } catch (err) {
                showToast('Failed to paste. Please paste manually.', 'error');
            }
        });
    }

    // Save API Key
    if (saveApiBtn) {
        saveApiBtn.addEventListener('click', async function () {
            const apiKey = apiInput.value.trim();

            if (!apiKey) {
                showToast('API Key cannot be empty!', 'error');
                return;
            }

            saveApiBtn.disabled = true;
            saveApiBtn.textContent = 'Saving...';

            try {
                await chrome.storage.sync.set({ geminiApiKey: apiKey });
                showToast('API Key saved successfully!', 'success');

                if (statusSection) {
                    statusSection.style.display = 'block';
                }
            } catch (error) {
                showToast('Failed to save API Key', 'error');
                console.error('Save error:', error);
            } finally {
                saveApiBtn.disabled = false;
                saveApiBtn.textContent = 'Save API Key';
            }
        });
    }

    // Save Preferences
    if (savePreferencesBtn) {
        savePreferencesBtn.addEventListener('click', async function () {
            const preferences = {
                defaultLanguage: defaultLanguage?.value || 'id',
                geminiModel: geminiModel?.value || 'gemini-1.5-flash',
                contentStyle: contentStyle?.value || 'professional',
                targetAudience: targetAudience?.value || 'general',
                videoDuration: videoDuration?.value || 'medium'
            };

            savePreferencesBtn.disabled = true;
            savePreferencesBtn.textContent = 'Saving...';

            try {
                await chrome.storage.sync.set(preferences);
                showToast('Preferences saved successfully!', 'success');
            } catch (error) {
                showToast('Failed to save preferences', 'error');
                console.error('Save error:', error);
            } finally {
                savePreferencesBtn.disabled = false;
                savePreferencesBtn.textContent = 'Save Preferences';
            }
        });
    }

    // Test Features
    if (testFeaturesBtn) {
        testFeaturesBtn.addEventListener('click', function () {
            chrome.storage.sync.get(['geminiApiKey'], function (result) {
                if (result.geminiApiKey) {
                    showToast('✅ API Key configured! All features ready.', 'success');
                } else {
                    showToast('⚠️ Please set API Key first', 'error');
                }
            });
        });
    }

    // View Documentation
    if (viewDocsBtn) {
        viewDocsBtn.addEventListener('click', function () {
            const docsUrl = chrome.runtime.getURL('changes/NEW_FEATURES.md');
            chrome.tabs.create({ url: 'https://github.com/mpdev-id/creatorai-studio' });
        });
    }

    // Check Quota
    if (checkQuotaBtn) {
        checkQuotaBtn.addEventListener('click', function () {
            chrome.tabs.create({ url: 'https://aistudio.google.com/app/apikey' });
        });
    }

    // Reset Settings
    if (resetSettingsBtn) {
        resetSettingsBtn.addEventListener('click', async function () {
            if (confirm('Are you sure you want to reset all settings?')) {
                try {
                    await chrome.storage.sync.clear();
                    apiInput.value = '';
                    if (defaultLanguage) defaultLanguage.value = 'id';
                    if (contentStyle) contentStyle.value = 'professional';
                    if (targetAudience) targetAudience.value = 'general';
                    if (videoDuration) videoDuration.value = 'medium';
                    if (statusSection) statusSection.style.display = 'none';
                    showToast('Settings reset successfully!', 'success');
                } catch (error) {
                    showToast('Failed to reset settings', 'error');
                    console.error('Reset error:', error);
                }
            }
        });
    }

    // Tab Switching
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', function () {
            const tabName = this.dataset.tab;

            // Update tabs
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');

            // Update content
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            const targetContent = document.querySelector(`[data-content="${tabName}"]`);
            if (targetContent) {
                targetContent.classList.add('active');
            }
        });
    });

    // Toast Notification Function
    function showToast(message, type = 'success') {
        // Remove existing toast
        const existingToast = document.querySelector('.toast-notification');
        if (existingToast) {
            existingToast.remove();
        }

        const toast = document.createElement('div');
        toast.className = 'toast-notification';

        const bgColor = type === 'success'
            ? 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)'
            : 'linear-gradient(135deg, #f56565 0%, #e53e3e 100%)';

        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: ${bgColor};
            color: white;
            padding: 12px 20px;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            font-size: 13px;
            font-weight: 600;
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;

        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateY(20px);
                opacity: 0;
            }
            to {
                transform: translateY(0);
                opacity: 1;
            }
        }
        @keyframes slideOut {
            from {
                transform: translateY(0);
                opacity: 1;
            }
            to {
                transform: translateY(20px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
});
// CreatorAI Studio - Error Handler Module
// Centralized error handling with detailed alerts

class ErrorHandler {
    constructor() {
        this.errorContainer = null;
        this.initErrorContainer();
    }

    initErrorContainer() {
        // Create error container if not exists
        if (!document.querySelector('.cai-error-container')) {
            const container = document.createElement('div');
            container.className = 'cai-error-container';
            container.id = 'cai-error-container';
            document.body.appendChild(container);
            this.errorContainer = container;
        }
    }

    showError(error, context = {}) {
        const errorInfo = this.parseError(error);
        const errorElement = this.createErrorAlert(errorInfo, context);

        this.errorContainer.appendChild(errorElement);

        // Auto remove after duration
        setTimeout(() => {
            errorElement.classList.add('cai-error-fadeout');
            setTimeout(() => errorElement.remove(), 300);
        }, errorInfo.duration);
    }

    parseError(error) {
        const errorMessage = error.message || error.toString();

        // Quota/Rate limit errors
        if (errorMessage.includes('Quota') || errorMessage.includes('429') || errorMessage.includes('RESOURCE_EXHAUSTED')) {
            return {
                type: 'quota',
                title: '⏰ API Quota Limit Reached',
                message: 'You\'ve hit the daily request limit for Gemini API.',
                details: this.extractQuotaDetails(errorMessage),
                solutions: [
                    'Wait 1-2 minutes and try again',
                    'Use a different API key',
                    'Upgrade to paid tier for unlimited requests',
                    'Use SEO Analyzer (no API needed!)'
                ],
                severity: 'warning',
                duration: 10000,
                learnMoreUrl: 'https://ai.google.dev/pricing'
            };
        }

        // API Key errors
        if (errorMessage.includes('API key') || errorMessage.includes('401') || errorMessage.includes('UNAUTHENTICATED')) {
            return {
                type: 'auth',
                title: '🔑 API Key Error',
                message: 'Your Gemini API key is invalid or missing.',
                details: 'The API key you provided is not valid or has been revoked.',
                solutions: [
                    'Check your API key in the extension popup',
                    'Generate a new API key at ai.google.dev',
                    'Make sure you copied the entire key',
                    'Verify the key hasn\'t expired'
                ],
                severity: 'error',
                duration: 12000,
                learnMoreUrl: 'https://aistudio.google.com/app/apikey'
            };
        }

        // Network errors
        if (errorMessage.includes('fetch') || errorMessage.includes('network') || errorMessage.includes('Failed to fetch')) {
            return {
                type: 'network',
                title: '🌐 Network Error',
                message: 'Unable to connect to Gemini API.',
                details: 'Check your internet connection or API service status.',
                solutions: [
                    'Check your internet connection',
                    'Try refreshing the page',
                    'Check if ai.google.dev is accessible',
                    'Disable VPN if active'
                ],
                severity: 'error',
                duration: 8000
            };
        }

        // Content policy errors
        if (errorMessage.includes('SAFETY') || errorMessage.includes('blocked')) {
            return {
                type: 'safety',
                title: '🛡️ Content Policy Violation',
                message: 'Your content was blocked by safety filters.',
                details: 'The AI detected potentially harmful or inappropriate content.',
                solutions: [
                    'Rephrase your input to be more neutral',
                    'Avoid sensitive topics',
                    'Try a different approach',
                    'Review content guidelines'
                ],
                severity: 'warning',
                duration: 10000,
                learnMoreUrl: 'https://ai.google.dev/gemini-api/docs/safety-settings'
            };
        }

        // Generic errors
        return {
            type: 'generic',
            title: '❌ Error Occurred',
            message: errorMessage.substring(0, 100),
            details: errorMessage,
            solutions: [
                'Try again in a few moments',
                'Refresh the page',
                'Check browser console for details',
                'Contact support if issue persists'
            ],
            severity: 'error',
            duration: 8000
        };
    }

    extractQuotaDetails(errorMessage) {
        // Try to extract wait time from error message
        const waitMatch = errorMessage.match(/(\d+)\s*seconds?/i);
        const waitTime = waitMatch ? parseInt(waitMatch[1]) : 60;

        return `Free tier limit: 15 requests/minute, 1500 requests/day.\nPlease wait ${waitTime} seconds before retrying.`;
    }

    createErrorAlert(errorInfo, context) {
        const alert = document.createElement('div');
        alert.className = `cai-error-alert cai-error-${errorInfo.severity}`;

        alert.innerHTML = `
      <div class="cai-error-header">
        <span class="cai-error-title">${errorInfo.title}</span>
        <button class="cai-error-close" onclick="this.parentElement.parentElement.remove()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      
      <div class="cai-error-body">
        <p class="cai-error-message">${errorInfo.message}</p>
        
        ${errorInfo.details ? `
          <div class="cai-error-details">
            <strong>Details:</strong>
            <p>${errorInfo.details}</p>
          </div>
        ` : ''}
        
        ${context.feature ? `
          <div class="cai-error-context">
            <strong>Feature:</strong> ${context.feature}
          </div>
        ` : ''}
        
        <div class="cai-error-solutions">
          <strong>Solutions:</strong>
          <ul>
            ${errorInfo.solutions.map(solution => `<li>${solution}</li>`).join('')}
          </ul>
        </div>
        
        ${errorInfo.learnMoreUrl ? `
          <a href="${errorInfo.learnMoreUrl}" target="_blank" class="cai-error-link">
            Learn More →
          </a>
        ` : ''}
      </div>
    `;

        return alert;
    }

    showSuccess(message, duration = 3000) {
        const alert = document.createElement('div');
        alert.className = 'cai-error-alert cai-error-success';

        alert.innerHTML = `
      <div class="cai-error-header">
        <span class="cai-error-title">✅ Success</span>
        <button class="cai-error-close" onclick="this.parentElement.parentElement.remove()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div class="cai-error-body">
        <p class="cai-error-message">${message}</p>
      </div>
    `;

        this.errorContainer.appendChild(alert);

        setTimeout(() => {
            alert.classList.add('cai-error-fadeout');
            setTimeout(() => alert.remove(), 300);
        }, duration);
    }

    showWarning(message, duration = 5000) {
        const alert = document.createElement('div');
        alert.className = 'cai-error-alert cai-error-warning';

        alert.innerHTML = `
      <div class="cai-error-header">
        <span class="cai-error-title">⚠️ Warning</span>
        <button class="cai-error-close" onclick="this.parentElement.parentElement.remove()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div class="cai-error-body">
        <p class="cai-error-message">${message}</p>
      </div>
    `;

        this.errorContainer.appendChild(alert);

        setTimeout(() => {
            alert.classList.add('cai-error-fadeout');
            setTimeout(() => alert.remove(), 300);
        }, duration);
    }
}

// Create global instance
window.CAIErrorHandler = new ErrorHandler();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ErrorHandler;
}

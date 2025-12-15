// CreatorAI Studio - Gemini API Client
// Handles all API calls to Google Gemini

class GeminiAPIClient {
    constructor() {
        this.baseURL = 'https://generativelanguage.googleapis.com/v1beta/models';
        this.defaultModel = 'gemini-1.5-flash'; // Fallback model
        this.maxRetries = 2;
    }

    async getSelectedModel() {
        try {
            const result = await chrome.storage.sync.get('geminiModel');
            return result.geminiModel || this.defaultModel;
        } catch (error) {
            console.error('Error getting model preference:', error);
            return this.defaultModel;
        }
    }

    async generateContent(prompt, apiKey, options = {}) {
        const {
            temperature = 0.7,
            maxTokens = 8192,
            topP = 0.95,
            topK = 40
        } = options;

        // Get selected model from preferences
        const model = await this.getSelectedModel();
        const url = `${this.baseURL}/${model}:generateContent?key=${apiKey}`;

        const requestBody = {
            contents: [{
                parts: [{
                    text: prompt
                }]
            }],
            generationConfig: {
                temperature,
                maxOutputTokens: maxTokens,
                topP,
                topK
            }
        };

        // Retry logic for quota errors
        for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
            try {
                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(requestBody)
                });

                if (!response.ok) {
                    const error = await response.json();

                    // Handle quota errors specifically
                    if (error.error?.code === 429) {
                        const retryAfter = error.error?.details?.find(d => d['@type']?.includes('RetryInfo'))?.retryDelay;
                        const waitTime = retryAfter ? parseInt(retryAfter) : 60;

                        throw new Error(`⏰ API Quota Limit Reached!\n\nYou've hit the daily request limit for Gemini API.\n\nSolutions:\n1. Wait ${waitTime} seconds and try again\n2. Use a different API key\n3. Upgrade to paid tier for higher limits\n\nCurrent limit: Free tier (15 RPM, 1500 RPD)\nModel: ${this.model}\n\nLearn more: https://ai.google.dev/pricing`);
                    }

                    throw new Error(error.error?.message || `API Error: ${response.status}`);
                }

                const data = await response.json();
                return data;

            } catch (error) {
                // If quota error or last attempt, throw immediately
                if (error.message.includes('Quota') || attempt === this.maxRetries) {
                    console.error('Gemini API Error:', error);
                    throw error;
                }

                // Otherwise wait and retry
                console.log(`Retry attempt ${attempt + 1}/${this.maxRetries}...`);
                await this.sleep(1000 * (attempt + 1)); // Exponential backoff
            }
        }
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async streamContent(prompt, apiKey, onChunk, options = {}) {
        const {
            temperature = 0.7,
            maxTokens = 8192
        } = options;

        const url = `${this.baseURL}/${this.model}:streamGenerateContent?key=${apiKey}&alt=sse`;

        const requestBody = {
            contents: [{
                parts: [{
                    text: prompt
                }]
            }],
            generationConfig: {
                temperature,
                maxOutputTokens: maxTokens
            }
        };

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split('\n');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const jsonStr = line.slice(6);
                        if (jsonStr.trim()) {
                            try {
                                const data = JSON.parse(jsonStr);
                                const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
                                if (text) {
                                    onChunk(text);
                                }
                            } catch (e) {
                                console.error('Parse error:', e);
                            }
                        }
                    }
                }
            }

        } catch (error) {
            console.error('Stream Error:', error);
            throw error;
        }
    }
}

// Make sure class is available globally in browser
window.GeminiAPIClient = GeminiAPIClient;

// Also support CommonJS if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GeminiAPIClient;
}

// CreatorAI Studio - Module Loader
// Loads and initializes all feature modules

(function () {
    'use strict';

    console.log('🚀 CreatorAI Studio - Loading new features...');

    // Simple module loader since we can't use ES6 modules in content scripts
    const loadScript = (src) => {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = chrome.runtime.getURL(src);
            script.onload = resolve;
            script.onerror = reject;
            (document.head || document.documentElement).appendChild(script);
        });
    };

    // Helper to wait for a class to be defined
    const waitForClass = (className, timeout = 10000) => {
        return new Promise((resolve, reject) => {
            const startTime = Date.now();
            const checkInterval = setInterval(() => {
                if (typeof window[className] !== 'undefined') {
                    clearInterval(checkInterval);
                    console.log(`✅ ${className} is ready`);
                    resolve();
                } else if (Date.now() - startTime > timeout) {
                    clearInterval(checkInterval);
                    reject(new Error(`${className} failed to load after ${timeout}ms`));
                }
            }, 100);
        });
    };

    // Initialize modules
    async function initModules() {
        try {
            // Load Error Handler first (global utility)
            await loadScript('scripts/modules/error-handler.js');
            console.log('✅ Error Handler loaded');

            // Load API client
            await loadScript('scripts/modules/api-client.js');
            console.log('✅ API Client script loaded');

            // Wait for GeminiAPIClient class to be defined
            let apiClient;
            try {
                await waitForClass('GeminiAPIClient');
                apiClient = new GeminiAPIClient();
                console.log('✅ API Client instance created');
            } catch (error) {
                console.error('❌ Failed to initialize GeminiAPIClient:', error);
                // Create a dummy client to prevent errors
                apiClient = {
                    generateContent: async () => {
                        throw new Error('API Client not available. Please reload the page.');
                    }
                };
            }

            // Detect current page
            const isStudioPage = window.location.href.includes('studio.youtube.com');
            const isVideoEditPage = window.location.href.includes('studio.youtube.com/video/');
            const isDashboardPage = window.location.href.includes('studio.youtube.com/channel/');

            if (isStudioPage) {
                console.log('📺 YouTube Studio detected');

                // Load Performance Dashboard on main dashboard
                if (isDashboardPage && !isVideoEditPage) {
                    await loadScript('scripts/modules/performance-dashboard.js');
                    console.log('✅ Performance Dashboard script loaded');

                    await waitForClass('PerformanceDashboard');
                    const dashboard = new PerformanceDashboard(apiClient);
                    dashboard.init();
                    console.log('📊 Performance Dashboard initialized');
                }

                // Load SEO Analyzer for video edit pages
                if (isVideoEditPage) {
                    await loadScript('scripts/modules/seo-analyzer.js');
                    console.log('✅ SEO Analyzer script loaded');

                    await waitForClass('SEOAnalyzer');
                    const seoAnalyzer = new SEOAnalyzer();
                    seoAnalyzer.init();
                    console.log('🎯 SEO Analyzer initialized');

                    // Load Shorts Optimizer
                    await loadScript('scripts/modules/shorts-optimizer.js');
                    console.log('✅ Shorts Optimizer script loaded');

                    await waitForClass('ShortsOptimizer');
                    const shortsOptimizer = new ShortsOptimizer(apiClient);
                    shortsOptimizer.init();
                    console.log('🎬 Shorts Optimizer initialized');

                    // Load Thumbnail Analyzer
                    await loadScript('scripts/modules/thumbnail-analyzer.js');
                    console.log('✅ Thumbnail Analyzer script loaded');

                    await waitForClass('ThumbnailAnalyzer');
                    const thumbnailAnalyzer = new ThumbnailAnalyzer(apiClient);
                    thumbnailAnalyzer.init();
                    console.log('🎨 Thumbnail Analyzer initialized');

                    // Load Content Repurposer
                    await loadScript('scripts/modules/content-repurposer.js');
                    console.log('✅ Content Repurposer script loaded');

                    await waitForClass('ContentRepurposer');
                    const contentRepurposer = new ContentRepurposer(apiClient);
                    contentRepurposer.init();
                    console.log('📱 Content Repurposer initialized');

                    // Load Thumbnail Generator
                    await loadScript('scripts/modules/thumbnail-generator.js');
                    console.log('✅ Thumbnail Generator script loaded');

                    await waitForClass('ThumbnailGenerator');
                    const thumbnailGenerator = new ThumbnailGenerator(apiClient);
                    thumbnailGenerator.init();
                    console.log('🎨 Thumbnail Generator initialized');
                }

                // Load Script Generator (available on all Studio pages)
                await loadScript('scripts/modules/script-generator.js');
                console.log('✅ Script Generator script loaded');

                await waitForClass('ScriptGenerator');
                const scriptGenerator = new ScriptGenerator(apiClient);
                scriptGenerator.init();
                console.log('📝 Script Generator initialized');
            }

            // Load Video Stats Overlay for public YouTube watch pages
            const isWatchPage = window.location.href.includes('youtube.com/watch');
            if (isWatchPage && !isStudioPage) {
                await loadScript('scripts/modules/video-stats-overlay.js');
                console.log('✅ Video Stats Overlay script loaded');

                await waitForClass('VideoStatsOverlay');
                const videoStats = new VideoStatsOverlay(apiClient);
                videoStats.init();
                console.log('📊 Video Stats Overlay initialized');

                // Load Smart Clip Studio
                await loadScript('scripts/modules/smart-clip-studio.js');
                console.log('✅ Smart Clip Studio script loaded');

                await waitForClass('SmartClipStudio');
                const clipStudio = new SmartClipStudio(apiClient);
                clipStudio.init();
                console.log('🎬 Smart Clip Studio initialized');
            }

            // Load Video Score Cards for all public YouTube pages (not watch page, not studio)
            if (!isStudioPage && !isWatchPage) {
                await loadScript('scripts/modules/video-score-cards.js');
                console.log('✅ Video Score Cards script loaded');

                await waitForClass('VideoScoreCards');
                const scoreCards = new VideoScoreCards();
                scoreCards.init();
                console.log('🎯 Video Score Cards initialized');
            }

            console.log('🎉 CreatorAI Studio - All modules loaded successfully!');

        } catch (error) {
            console.error('❌ Module loading error:', error);
        }
    }

    // Wait for page to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initModules);
    } else {
        // DOM already loaded
        setTimeout(initModules, 1000); // Small delay to ensure YouTube's scripts are loaded
    }

    // Re-initialize on navigation (YouTube is SPA)
    let lastUrl = location.href;
    new MutationObserver(() => {
        const url = location.href;
        if (url !== lastUrl) {
            lastUrl = url;
            console.log('🔄 Page changed, reinitializing modules...');
            setTimeout(initModules, 1500);
        }
    }).observe(document, { subtree: true, childList: true });

})();

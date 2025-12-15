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

    // Initialize modules
    async function initModules() {
        try {
            // Load Error Handler first (global utility)
            await loadScript('scripts/modules/error-handler.js');
            console.log('✅ Error Handler loaded');

            // Load API client
            await loadScript('scripts/modules/api-client.js');
            console.log('✅ API Client loaded');

            // Wait for GeminiAPIClient to be defined
            await new Promise((resolve) => {
                const checkInterval = setInterval(() => {
                    if (typeof GeminiAPIClient !== 'undefined') {
                        clearInterval(checkInterval);
                        resolve();
                    }
                }, 50);
                // Timeout after 5 seconds
                setTimeout(() => {
                    clearInterval(checkInterval);
                    resolve();
                }, 5000);
            });

            // Create API client instance
            const apiClient = new GeminiAPIClient();

            // Detect current page
            const isStudioPage = window.location.href.includes('studio.youtube.com');
            const isVideoEditPage = window.location.href.includes('studio.youtube.com/video/');
            const isDashboardPage = window.location.href.includes('studio.youtube.com/channel/');

            if (isStudioPage) {
                console.log('📺 YouTube Studio detected');

                // Load Performance Dashboard on main dashboard
                if (isDashboardPage && !isVideoEditPage) {
                    await loadScript('scripts/modules/performance-dashboard.js');
                    console.log('✅ Performance Dashboard loaded');

                    const dashboard = new PerformanceDashboard(apiClient);
                    dashboard.init();
                    console.log('📊 Performance Dashboard initialized');
                }

                // Load SEO Analyzer for video edit pages
                if (isVideoEditPage) {
                    await loadScript('scripts/modules/seo-analyzer.js');
                    console.log('✅ SEO Analyzer loaded');

                    const seoAnalyzer = new SEOAnalyzer();
                    seoAnalyzer.init();
                    console.log('🎯 SEO Analyzer initialized');

                    // Load Shorts Optimizer
                    await loadScript('scripts/modules/shorts-optimizer.js');
                    console.log('✅ Shorts Optimizer loaded');

                    const shortsOptimizer = new ShortsOptimizer(apiClient);
                    shortsOptimizer.init();
                    console.log('🎬 Shorts Optimizer initialized');

                    // Load Thumbnail Analyzer
                    await loadScript('scripts/modules/thumbnail-analyzer.js');
                    console.log('✅ Thumbnail Analyzer loaded');

                    const thumbnailAnalyzer = new ThumbnailAnalyzer(apiClient);
                    thumbnailAnalyzer.init();
                    console.log('🎨 Thumbnail Analyzer initialized');

                    // Load Content Repurposer
                    await loadScript('scripts/modules/content-repurposer.js');
                    console.log('✅ Content Repurposer loaded');

                    const contentRepurposer = new ContentRepurposer(apiClient);
                    contentRepurposer.init();
                    console.log('📱 Content Repurposer initialized');

                    // Load Thumbnail Generator
                    await loadScript('scripts/modules/thumbnail-generator.js');
                    console.log('✅ Thumbnail Generator loaded');

                    const thumbnailGenerator = new ThumbnailGenerator(apiClient);
                    thumbnailGenerator.init();
                    console.log('🎨 Thumbnail Generator initialized');
                }

                // Load Script Generator (available on all Studio pages)
                await loadScript('scripts/modules/script-generator.js');
                console.log('✅ Script Generator loaded');

                const scriptGenerator = new ScriptGenerator(apiClient);
                scriptGenerator.init();
                console.log('📝 Script Generator initialized');
            }

            // Load Video Stats Overlay for public YouTube watch pages
            const isWatchPage = window.location.href.includes('youtube.com/watch');
            if (isWatchPage && !isStudioPage) {
                await loadScript('scripts/modules/video-stats-overlay.js');
                console.log('✅ Video Stats Overlay loaded');

                const videoStats = new VideoStatsOverlay(apiClient);
                videoStats.init();
                console.log('📊 Video Stats Overlay initialized');

                // Load Smart Clip Studio
                await loadScript('scripts/modules/smart-clip-studio.js');
                console.log('✅ Smart Clip Studio loaded');

                const clipStudio = new SmartClipStudio(apiClient);
                clipStudio.init();
                console.log('🎬 Smart Clip Studio initialized');
            }

            // Load Video Score Cards for all public YouTube pages (not watch page, not studio)
            if (!isStudioPage && !isWatchPage) {
                await loadScript('scripts/modules/video-score-cards.js');
                console.log('✅ Video Score Cards loaded');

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

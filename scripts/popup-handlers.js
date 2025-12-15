// CreatorAI Studio - Popup Feature Card Handlers
// Handles click events for feature cards in Features tab

document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit for DOM to be fully ready
    setTimeout(() => {
        attachFeatureCardHandlers();
    }, 100);
});

function attachFeatureCardHandlers() {
    // Get all feature cards
    const featureCards = document.querySelectorAll('.feature-item');

    if (featureCards.length === 0) {
        console.log('[CreatorAI] No feature cards found yet');
        return;
    }

    console.log(`[CreatorAI] Attaching handlers to ${featureCards.length} feature cards`);

    // Feature URLs mapping
    const featureUrls = {
        0: 'https://studio.youtube.com',  // Script Generator
        1: 'https://studio.youtube.com',  // SEO Analyzer
        2: 'https://studio.youtube.com/channel/',  // Performance Dashboard
        3: 'https://studio.youtube.com',  // Shorts Optimizer
        4: 'https://studio.youtube.com',  // Thumbnail Analyzer
        5: 'https://studio.youtube.com',  // Thumbnail Generator
        6: 'https://studio.youtube.com',  // Content Repurposing
        7: 'https://youtube.com/watch',   // Video Stats Overlay
        8: 'https://youtube.com',         // Video Score Cards
        9: 'https://youtube.com/watch'    // Smart Clip Studio
    };

    // Attach click handlers
    featureCards.forEach((card, index) => {
        card.style.cursor = 'pointer';
        card.addEventListener('click', () => {
            const url = featureUrls[index] || 'https://youtube.com';
            chrome.tabs.create({ url: url });
        });
    });
}

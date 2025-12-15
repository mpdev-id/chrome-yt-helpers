// QUICK DEBUG TEST - Paste ini di Console (F12)
// Untuk cek apakah extension ter-load dengan benar

console.log('='.repeat(50));
console.log('🔍 CREATORAI STUDIO - QUICK DEBUG TEST');
console.log('='.repeat(50));

// Test 1: Cek apakah classes ter-define
console.log('\n📦 TEST 1: Checking Global Classes...');
const classes = [
    'GeminiAPIClient',
    'PerformanceDashboard',
    'SEOAnalyzer',
    'ShortsOptimizer',
    'ThumbnailAnalyzer',
    'ContentRepurposer',
    'ThumbnailGenerator',
    'ScriptGenerator',
    'VideoStatsOverlay',
    'SmartClipStudio',
    'VideoScoreCards'
];

let definedCount = 0;
classes.forEach(className => {
    const isDefined = typeof window[className] !== 'undefined';
    const status = isDefined ? '✅' : '❌';
    console.log(`${status} window.${className}: ${isDefined ? 'DEFINED' : 'UNDEFINED'}`);
    if (isDefined) definedCount++;
});

console.log(`\n📊 Result: ${definedCount}/${classes.length} classes defined`);

// Test 2: Cek apakah dashboard element ada
console.log('\n🎯 TEST 2: Checking DOM Elements...');
const elements = {
    'Dashboard': '.cai-dashboard',
    'SEO Panel': '.cai-seo-analyzer',
    'Shorts Panel': '.cai-shorts-optimizer',
    'Script Generator': '.cai-script-generator'
};

let foundCount = 0;
Object.entries(elements).forEach(([name, selector]) => {
    const element = document.querySelector(selector);
    const status = element ? '✅' : '❌';
    console.log(`${status} ${name} (${selector}): ${element ? 'FOUND' : 'NOT FOUND'}`);
    if (element) foundCount++;
});

console.log(`\n📊 Result: ${foundCount}/${Object.keys(elements).length} elements found`);

// Test 3: Cek extension context
console.log('\n🔌 TEST 3: Checking Extension Context...');
try {
    const testUrl = chrome.runtime.getURL('manifest.json');
    console.log('✅ Extension context: VALID');
    console.log(`   Extension ID: ${chrome.runtime.id}`);
} catch (e) {
    console.log('❌ Extension context: INVALID');
    console.log('   Error:', e.message);
}

// Test 4: Cek current page
console.log('\n📍 TEST 4: Checking Current Page...');
console.log(`   URL: ${window.location.href}`);
console.log(`   Is Studio: ${window.location.href.includes('studio.youtube.com')}`);
console.log(`   Is Dashboard: ${window.location.href.includes('studio.youtube.com/channel/')}`);
console.log(`   Is Video Edit: ${window.location.href.includes('studio.youtube.com/video/')}`);

// Final Summary
console.log('\n' + '='.repeat(50));
console.log('📋 SUMMARY:');
console.log('='.repeat(50));

if (definedCount === classes.length && foundCount > 0) {
    console.log('✅ ALL TESTS PASSED!');
    console.log('   Extension is working correctly!');
} else if (definedCount === 0) {
    console.log('❌ CRITICAL: No classes defined!');
    console.log('   → Extension not loaded or context invalidated');
    console.log('   → SOLUTION: Close all YouTube tabs, reload extension, open new tab');
} else if (definedCount > 0 && foundCount === 0) {
    console.log('⚠️  Classes defined but elements not found');
    console.log('   → Modules loaded but not initialized');
    console.log('   → Check if you\'re on the right page');
} else {
    console.log('⚠️  PARTIAL LOAD');
    console.log(`   → ${definedCount}/${classes.length} classes loaded`);
    console.log(`   → ${foundCount}/${Object.keys(elements).length} elements found`);
    console.log('   → Try reloading the page');
}

console.log('\n💡 Next Steps:');
if (definedCount === 0) {
    console.log('   1. Close ALL YouTube tabs');
    console.log('   2. Go to chrome://extensions/');
    console.log('   3. Click RELOAD on CreatorAI Studio');
    console.log('   4. Open NEW YouTube Studio tab');
    console.log('   5. Run this test again');
} else if (foundCount === 0) {
    console.log('   1. Make sure you\'re on YouTube Studio Dashboard');
    console.log('   2. Refresh the page (Ctrl+R)');
    console.log('   3. Wait 3 seconds');
    console.log('   4. Run this test again');
} else {
    console.log('   ✅ Everything looks good!');
    console.log('   Dashboard should be visible at the top of the page');
}

console.log('\n' + '='.repeat(50));

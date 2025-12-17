chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.tabs.create({
      url: chrome.runtime.getURL('welcome.html')
    });
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'openExtension') {
    chrome.action.openPopup();
  }

  // Handle API key request from content scripts
  if (message.action === 'getApiKey') {
    chrome.storage.sync.get('geminiApiKey', (result) => {
      sendResponse({ apiKey: result.geminiApiKey });
    });
    return true; // Keep message channel open for async response
  }
});


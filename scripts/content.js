var cachedTranscript = {
  videoId: null,
  text: ""
};

var cachedSummary = {
  videoId: null,
  summary: ""
};
function getCurrentVideoId() {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('v');
}
function getExtensionURL(path) {
  return chrome.runtime.getURL(path);
}

async function showApiKeyAlert() {
  alert('Please set your Gemini API key first');
  try {
    await chrome.runtime.sendMessage({ action: 'openExtension' });
  } catch (error) {
    console.log('Could not open extension popup:', error);
  }
}
if (typeof window.spamDetectorEnabled === 'undefined') {
  window.spamDetectorEnabled = false;
}
async function checkSpamDetectorStatus() {
  try {
    const result = await chrome.storage.sync.get('spamDetectorEnabled');
    window.spamDetectorEnabled = result.spamDetectorEnabled ?? false;
  } catch (error) {
    console.error('Error checking spam detector status:', error);
    window.spamDetectorEnabled = false;
  }
}
(function () {
  if (!window.btTranscriptStyleHelpersInitialized) {
    window.btTranscriptStyleHelpersInitialized = true;
    window.btTranscriptHideStyleEl = null;

    window.applyTranscriptHideStyle = function () {
      try {
        if (!window.btTranscriptHideStyleEl || !document.head.contains(window.btTranscriptHideStyleEl)) {
          const style = document.createElement('style');
          style.className = 'bt-transcript-hide-style';
          style.textContent = 'ytd-engagement-panel-section-list-renderer.style-scope.ytd-watch-flexy { display: none !important; }';
          document.head.appendChild(style);
          window.btTranscriptHideStyleEl = style;
        }
      } catch (e) {
      }
    };

    window.removeTranscriptHideStyle = function () {
      try {
        const style = document.querySelector('style.bt-transcript-hide-style');
        if (style) style.remove();
        window.btTranscriptHideStyleEl = null;
      } catch (e) {
      }
    };
  }
})();
function addAIReplyButton(replyButton) {
  if (replyButton.nextElementSibling?.classList.contains("ai-reply-button")) {
    return;
  }
  const aiReplyButton = document.createElement("button");
  aiReplyButton.classList.add("ai-reply-button", "enabled");
  aiReplyButton.innerHTML = `
    <span>AI Reply</span>
  `;
  replyButton.parentNode.insertBefore(aiReplyButton, replyButton.nextSibling);

  const aiReplyIcon = document.createElement('img');
  aiReplyIcon.src = chrome.runtime.getURL('assets/icon48.png');
  aiReplyIcon.width = 16;
  aiReplyIcon.height = 16;
  aiReplyIcon.alt = 'icon';
  aiReplyIcon.className = 'ai-reply-icon';
  aiReplyIcon.style.marginRight = '4px';
  aiReplyButton.insertBefore(aiReplyIcon, aiReplyButton.firstChild);
  aiReplyButton.addEventListener('click', async () => {
    try {
      const { autoLove } = await chrome.storage.sync.get('autoLove');
      aiReplyButton.classList.add('loading');
      const originalContent = aiReplyButton.innerHTML;
      aiReplyButton.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ai-reply-icon">
          <path d="M12 3a9 9 0 0 1 9 9" />
        </svg>
        <span>Generating...</span>
      `;
      const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
      if (!geminiApiKey) {
        await showApiKeyAlert();
        return;
      }
      const commentContainer = replyButton.closest('ytcp-comment');
      if (!commentContainer) {
        throw new Error('Could not find comment container');
      }
      const commentElement = commentContainer.querySelector('#content-text');
      const titleElement = document.querySelector('ytcp-comment-video-thumbnail yt-formatted-string');
      let videoTitle = titleElement?.textContent?.trim();
      if (!videoTitle) {
        const entityNameElement = document.querySelector('#entity-name.entity-name');
        videoTitle = entityNameElement?.textContent?.trim();
      }
      const commentText = commentElement?.textContent?.trim();
      if (!commentText || !videoTitle) {
        throw new Error('Could not find comment text or video title');
      }
      const originalButton = replyButton.querySelector('button');
      originalButton?.click();
      if (autoLove) {
        setTimeout(() => {
          const commentContainer = replyButton.closest('ytcp-comment');
          if (commentContainer) {
            const heartButton = commentContainer.querySelector('#creator-heart-button ytcp-icon-button');
            if (heartButton && !heartButton.hasAttribute('active')) {
              heartButton.dispatchEvent(new MouseEvent('mousedown', {
                bubbles: true,
                cancelable: true,
                view: window
              }));
              heartButton.dispatchEvent(new MouseEvent('mouseup', {
                bubbles: true,
                cancelable: true,
                view: window
              }));
              heartButton.dispatchEvent(new MouseEvent('click', {
                bubbles: true,
                cancelable: true,
                view: window,
                detail: 1
              }));
            }
          }
        }, 1000);
      }
      await new Promise(resolve => setTimeout(resolve, 500));
      const activeTextarea = commentContainer.querySelector('textarea#textarea');
      if (!activeTextarea) {
        throw new Error('Could not find textarea');
      }
      activeTextarea.value = 'Generating AI response...';
      activeTextarea.disabled = true;
      const { languageStyle } = await chrome.storage.sync.get('languageStyle');
      const styleText = languageStyle || 'standar';
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Bantu balas komentar ini "${commentText}" dari judul video "${videoTitle}".
              Requirements:
              - Pastikan gunakan bahasa mengikuti bahasa pada komentar tersebut, jika Indonesia balas Indonesia jika Inggris bala Inggis dan bahasa lainnya.
              - Gaya bahasa: ${styleText === 'standar' ? 'standar' :
                  styleText === 'santai' ? 'santai dan tidak kaku' :
                    styleText === 'gaul' ? 'gaul' :
                      styleText === 'jaksel' ? 'gaul anak jaksel (campur inggris dan Indonesia)' :
                        'formal dan kaku'}
              - Jangan gunakan emoji dan tanda " di awal dan akhir komentar
              - Langsung kirimkan rekomendasi balasan tanpa penjelasan apapun`
            }]
          }],
          generationConfig: {
            temperature: 1.0,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
            "thinkingConfig": {
              "thinkingBudget": 0,
            }
          }
        })
      });
      if (!response.ok) {
        throw new Error('Failed to get AI response');
      }
      const data = await response.json();
      const aiReply = data.candidates[0].content.parts[0].text.trim();
      activeTextarea.value = aiReply;
      activeTextarea.disabled = false;
      const event = new Event('input', { bubbles: true });
      activeTextarea.dispatchEvent(event);
      activeTextarea.focus();
      aiReplyButton.classList.remove('loading');
      aiReplyButton.innerHTML = originalContent;
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to generate AI response. Please try again.');
      aiReplyButton.classList.remove('loading');
      aiReplyButton.innerHTML = originalContent;
    }
  });
}
function addAIReplyPublicButton(replyButtonEnd) {
  const creatorHeart = document.querySelector('#creator-heart-button');
  if (!creatorHeart) {
    return;
  }
  if (replyButtonEnd.nextElementSibling?.classList.contains("ai-reply-public-button")) {
    return;
  }
  const aiReplyPublicButton = document.createElement("button");
  aiReplyPublicButton.classList.add("ai-reply-public-button", "enabled");
  aiReplyPublicButton.innerHTML = `
    <span>AI Reply</span>
  `;
  replyButtonEnd.parentNode.insertBefore(aiReplyPublicButton, replyButtonEnd.nextSibling);

  const aiReplyPublicIcon = document.createElement('img');
  aiReplyPublicIcon.src = chrome.runtime.getURL('assets/icon48.png');
  aiReplyPublicIcon.width = 16;
  aiReplyPublicIcon.height = 16;
  aiReplyPublicIcon.alt = 'icon';
  aiReplyPublicIcon.className = 'ai-reply-icon';
  aiReplyPublicIcon.style.marginRight = '4px';
  aiReplyPublicButton.insertBefore(aiReplyPublicIcon, aiReplyPublicButton.firstChild);
  aiReplyPublicButton.addEventListener('click', () => handleAIReplyPublic(aiReplyPublicButton));
}
async function getVideoDetails(commentContainer) {
  let commentText;
  if (commentContainer.closest('ytd-comment-replies-renderer')) {
    const commentElement = commentContainer.querySelector('#content-text');
    commentText = commentElement?.textContent?.trim();
  } else {
    const commentElement = commentContainer.querySelector('#comment yt-attributed-string#content-text');
    commentText = commentElement?.textContent?.trim();
  }
  const titleElement = document.querySelector('#title yt-formatted-string');
  const videoTitle = titleElement?.textContent?.trim();
  const descriptionElement = document.querySelector('#description ytd-text-inline-expander yt-attributed-string');
  const videoDescription = descriptionElement?.textContent?.trim();
  return { commentText, videoTitle, videoDescription };
}
async function handleAIReplyPublic(aiReplyPublicButton) {
  try {
    const originalContent = aiReplyPublicButton.innerHTML;
    aiReplyPublicButton.classList.add('loading');
    aiReplyPublicButton.innerHTML = `
      <svg class="ai-reply-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
        <path fill="currentColor" d="M12 4V2A10 10 0 0 0 2 12h2a8 8 0 0 1 8-8Z"/>
      </svg>
      <span>Generating...</span>
    `;
    const commentContainer = aiReplyPublicButton.closest('ytd-comment-view-model');
    const isSubComment = commentContainer.closest('ytd-comment-replies-renderer') !== null;
    const { commentText, videoTitle, videoDescription } = await getVideoDetails(commentContainer);
    const { geminiApiKey, languageStyle, autoLove } = await chrome.storage.sync.get(['geminiApiKey', 'languageStyle', 'autoLove']);
    if (!geminiApiKey) {
      await showApiKeyAlert();
      aiReplyPublicButton.classList.remove('loading');
      aiReplyPublicButton.innerHTML = originalContent;
      return;
    }
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Bantu balas komentar ini "${commentText}" dari video berjudul "${videoTitle}" dengan deskripsi video "${videoDescription}"
            Requirements:
            - Pastikan gunakan bahasa mengikuti bahasa pada komentar tersebut, jika Indonesia balas Indonesia jika Inggris bala Inggis dan bahasa lainnya.
            - Gaya bahasa: ${languageStyle === 'standar' ? 'standar' :
                languageStyle === 'santai' ? 'santai dan tidak kaku' :
                  languageStyle === 'gaul' ? 'gaul' :
                    languageStyle === 'jaksel' ? 'gaul anak jaksel (campur inggris dan Indonesia)' :
                      'formal dan kaku'}
            - Jangan gunakan emoji dan tanda " di awal dan akhir komentar
            - Langsung kirimkan rekomendasi balasan tanpa penjelasan apapun
            - Pastikan kasih respon sesuai bahasa komentar`
          }]
        }],
        generationConfig: {
          temperature: 1.0,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
          "thinkingConfig": {
            "thinkingBudget": 0,
          },
        }
      })
    });
    if (!response.ok) {
      throw new Error('Failed to generate AI response');
    }
    const data = await response.json();
    const aiReply = data.candidates[0].content.parts[0].text.trim();
    const replyButton = commentContainer.querySelector('#reply-button-end button');
    if (!replyButton) throw new Error('Reply button not found');
    replyButton.click();
    await new Promise(resolve => setTimeout(resolve, 1000));
    const textarea = commentContainer.querySelector('#contenteditable-root');
    if (!textarea) throw new Error('Comment textarea not found');
    textarea.textContent = aiReply;
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    if (autoLove) {
      try {
        const creatorHeartButton = commentContainer.querySelector('#creator-heart ytd-creator-heart-renderer #creator-heart-button');
        if (creatorHeartButton) {
          creatorHeartButton.click();
        }
      } catch (error) {
        console.error('Error auto-loving comment:', error);
      }
    }
    aiReplyPublicButton.classList.remove('loading');
    aiReplyPublicButton.innerHTML = originalContent;
  } catch (error) {
    console.error('Error:', error);
    alert('Failed to generate AI response. Please try again.');
    aiReplyPublicButton.classList.remove('loading');
    aiReplyPublicButton.innerHTML = originalContent;
  }
}
function createSpamAlert() {
  if (document.querySelector('.spam-alert-tab')) return;
  const tabsContainer = document.querySelector('#tabsContent');
  const mentionsTab = document.querySelector('#mentions-tab');
  if (!tabsContainer || !mentionsTab) return;
  const alertTab = document.createElement('div');
  alertTab.className = 'spam-alert-tab';
  alertTab.innerHTML = `
    <div class="alert-content">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="alert-icon">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
        <path d="M12 9v4" />
        <path d="M12 16v.01" />
      </svg>
      <div class="alert-text">
        <span class="alert-message">Ditemukan komentar spam </span>
        <span class="alert-action">
          Lihat 
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke="none" d="M0 0h24H0z" fill="none"/>
            <path d="M11 13l9 -9" />
            <path d="M15 4h5v5" />
          </svg>
        </span>
      </div>
    </div>
  `;
  mentionsTab.insertAdjacentElement('afterend', alertTab);
  alertTab.addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: 'openExtension' });
  });
}
function hasSpamCharacters(text) {
  const emojiRegex = /[\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F000}-\u{1F02F}\u{1F0A0}-\u{1F0FF}\u{1F100}-\u{1F64F}\u{1F680}-\u{1F6FF}]/u;
  const textWithoutEmoji = text.replace(emojiRegex, '');
  const nonStandardRegex = /[^\x00-\x7F\s.,!?@#$%^&*()_+=\-[\]{};:'"`~<>\/\\|a-zA-Z0-9]/;
  return nonStandardRegex.test(textWithoutEmoji);
}
function extractSuspiciousWords(text) {
  const emojiRegex = /[\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F000}-\u{1F02F}\u{1F0A0}-\u{1F0FF}\u{1F100}-\u{1F64F}\u{1F680}-\u{1F6FF}]/ug;
  const textWithoutEmoji = text.replace(emojiRegex, '');
  const words = textWithoutEmoji.split(/\s+/);
  return words.filter(word => hasSpamCharacters(word));
}
function clearSuspiciousWords() {
  chrome.storage.local.set({ suspiciousWords: [] });
}
function addGenerateTitleButton() {
  const isVideoPage = document.querySelector('ytcp-video-metadata-editor');
  if (!isVideoPage) return;
  const formInputContainer = document.querySelector('ytcp-social-suggestions-textbox div.style-scope.ytcp-form-input-container');
  const descriptionContainer = document.querySelector('ytcp-video-description');
  if (!formInputContainer || !descriptionContainer || document.querySelector('.bt-generate-title-wrapper')) {
    return;
  }
  const accordionContainer = document.createElement('div');
  accordionContainer.className = 'bt-generate-title-wrapper';
  const accordionHeader = document.createElement('div');
  accordionHeader.className = 'bt-generate-header';
  accordionHeader.innerHTML = `
    <div class="bt-generate-wrapper">
      <button class="bt-generate-title">
        <span>Generate Title</span>
      </button>
      <span class="bt-status-message"></span>
    </div>
    <div class="bt-header-controls">
      <button class="bt-settings-toggle">
        <svg xmlns="http://www.w3.org/2000/svg"  width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path stroke="none" d="M0 0h24H0z" fill="none"/>
          <path d="M14 6m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
          <path d="M4 6l8 0" /><path d="M16 6l4 0" />
          <path d="M8 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
          <path d="M4 12l2 0" /><path d="M10 12l10 0" />
          <path d="M17 18m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
          <path d="M4 18l11 0" /><path d="M19 18l1 0" />
        </svg>
      </button>
      <div class="bt-suggestions-toggle">
        <span>Rekomendasi Judul</span>
        <svg class="bt-arrow-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M6 9l6 6 6-6"/>
        </svg>
      </div>
    </div>
  `;

  function resetGenerateButton(button) {
    button.innerHTML = '';
    const newIcon = document.createElement('img');
    newIcon.src = chrome.runtime.getURL('assets/icon48.png');
    newIcon.width = 16;
    newIcon.height = 16;
    newIcon.alt = 'icon';
    const span = document.createElement('span');
    span.textContent = 'Generate Title';
    button.appendChild(newIcon);
    button.appendChild(span);
  }
  const suggestionsContent = document.createElement('div');
  suggestionsContent.className = 'bt-suggestions-content';
  suggestionsContent.style.display = 'none';
  const emptyState = document.createElement('div');
  emptyState.className = 'bt-empty-state';
  emptyState.innerHTML = `
    <div class="bt-empty-message">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="background: #7d7d7d21; padding: 10px; border-radius: 20px; width: 20px; height: 20px;">
        <path stroke="none" d="M0 0h24H0z" fill="none"/>
        <path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2"/>
        <path d="M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z"/>
        <path d="M9 12l.01 0"/><path d="M13 12l2 0"/>
        <path d="M9 16l.01 0"/><path d="M13 16l2 0"/>
      </svg>
      <span style="font-size:12px;">Klik tombol <b>Generate Title</b> untuk membuat judul baru.</span>
    </div>
  `;
  suggestionsContent.appendChild(emptyState);
  const settingsPanel = document.createElement('div');
  settingsPanel.className = 'bt-settings-panel';
  settingsPanel.style.display = 'none';
  settingsPanel.innerHTML = `
      <div class="bt-settings-row bt-compact-row">
        <div class="bt-select-group bt-compact-select">
          <span class="bt-select-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke="none" d="M0 0h24H0z" fill="none"/>
              <path d="M12 20h9"></path>
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
            </svg>
          </span>
          <select class="bt-select" id="bt-language-style">
            <option value="" disabled selected>Gaya Tulisan</option>
            <option value="normal dan tidak kaku">Standar</option>
            <option value="formal">Formal</option>
            <option value="santai, friendly dan tidak kaku">Santai</option>
            <option value="terkesan clickbait">Clickbait</option>
          </select>
        </div>
        <div class="bt-select-group bt-compact-select">
          <span class="bt-select-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </span>
          <select class="bt-select" id="bt-audience">
            <option value="" disabled selected>Audiens</option>
            <option value="semua usia">Umum</option>
            <option value="anak-anak">Anak-anak</option>
            <option value="remaja">Remaja</option>
            <option value="dewasa">Dewasa</option>
          </select>
        </div>
        <div class="bt-select-group bt-compact-select">
          <span class="bt-select-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke="none" d="M0 0h24H0z" fill="none"/>
              <path d="M4 5h7"/><path d="M9 3v2c0 4.418 -2.239 8 -5 8"/>
              <path d="M5 9c0 2.144 2.952 3.908 6.7 4"/><path d="M12 20l4 -9l4 9"/>
              <path d="M19.1 18h-6.2"/>
            </svg>
          </span>
          <select class="bt-select" id="bt-language">
            <option value="" disabled>Bahasa</option>
            <option value="arabian language">Arab</option>
            <option value="auto-detect" selected>Auto</option>
            <option value="Traditional Chinese">China</option>
            <option value="english">English</option>
            <option value="hindi">Hindi</option>
            <option value="indonesia">Indonesia</option>
            <option value="japanese">Jepang</option>
            <option value="german">Jerman</option>
            <option value="portuguese">Portugis</option>
            <option value="russian">Rusia</option>
            <option value="spanish">Spanyol</option>
            <option value="turkish">Turki</option>
          </select>
        </div>
        <div class="bt-input-keyword-group bt-compact-input">
          <span class="bt-select-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke="none" d="M0 0h24H0z" fill="none"/>
              <path d="M8 9h8"/><path d="M8 13h5"/>
              <path d="M12 21l-.5 -.5l-2.5 -2.5h-3a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v4.5"/>
              <path d="M18 18m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/>
              <path d="M20.2 20.2l1.8 1.8"/>
            </svg>
          </span>
          <input type="text" class="bt-input-keyword" id="bt-keyword" placeholder="Main Keyword">
        </div>
        <div class="bt-checkbox-wrapper">
          <label class="bt-checkbox">
            <input type="checkbox" id="bt-emoji-toggle">
            <span class="bt-checkbox-label">🔥Emoji</span>
          </label>
        </div>
      </div>
`;
  accordionContainer.appendChild(accordionHeader);
  accordionContainer.appendChild(settingsPanel);
  accordionContainer.appendChild(suggestionsContent);
  formInputContainer.appendChild(accordionContainer);
  const settingsToggle = accordionHeader.querySelector('.bt-settings-toggle');
  const suggestionsToggle = accordionHeader.querySelector('.bt-suggestions-toggle');
  settingsToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isVisible = settingsPanel.style.display === 'block';
    settingsPanel.style.display = isVisible ? 'none' : 'block';
    settingsToggle.classList.toggle('active');
  });
  suggestionsToggle.addEventListener('click', () => {
    const isExpanded = suggestionsContent.style.display === 'block';
    suggestionsContent.style.display = isExpanded ? 'none' : 'block';
    suggestionsToggle.classList.toggle('expanded');
  });
  const generateButton = accordionHeader.querySelector('.bt-generate-title');

  const icon = document.createElement('img');
  icon.src = chrome.runtime.getURL('assets/icon48.png');
  icon.width = 16;
  icon.height = 16;
  icon.alt = 'icon';
  generateButton.insertBefore(icon, generateButton.firstChild);
  async function sendPromptToGemini(prompt, apiKey, retryCount = 0, maxRetries = 3) {
    const statusMessage = document.querySelector('.bt-status-message');
    try {
      if (retryCount > 0) {
        statusMessage.textContent = `Mencoba ulang... (${retryCount}/${maxRetries})`;
        statusMessage.className = 'bt-status-message';
      }
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.8,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
            "thinkingConfig": {
              "thinkingBudget": 0,
            },
          }
        })
      });
      if (!response.ok) {
        if (retryCount < maxRetries) {
          console.log(`Retry attempt ${retryCount + 1} of ${maxRetries}`);
          await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
          return sendPromptToGemini(prompt, apiKey, retryCount + 1, maxRetries);
        }
        throw new Error('Failed after max retries');
      }
      return response.json();
    } catch (error) {
      if (retryCount < maxRetries) {
        console.log(`Retry attempt ${retryCount + 1} of ${maxRetries}`);
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
        return sendPromptToGemini(prompt, apiKey, retryCount + 1, maxRetries);
      }
      throw error;
    }
  }
  generateButton.addEventListener('click', async () => {
    try {
      const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
      if (!geminiApiKey) {
        await showApiKeyAlert();
        return;
      }
      const languageStyle = document.querySelector('#bt-language-style').value || 'jangan gunakan bahasa yang formal dan kaku, tapi gunakan bahasa yang lebih santai dan seperti percakapan di social media';
      const audience = document.querySelector('#bt-audience').value || 'semua usia';
      const keyword = document.querySelector('#bt-keyword').value;
      const language = document.querySelector('#bt-language').value || 'same as Originla Title';
      const emojiEnabled = document.querySelector('#bt-emoji-toggle').checked;
      const titleInput = document.querySelector('ytcp-social-suggestion-input[id="input"] #textbox');
      const descriptionInput = document.querySelector('ytcp-video-description ytcp-social-suggestion-input[id="input"] #textbox');
      const originalTitle = titleInput?.textContent?.trim() || '';
      const description = descriptionInput?.textContent?.trim() || '';
      if (!originalTitle) {
        const statusMessage = document.querySelector('.bt-status-message');
        statusMessage.textContent = '× Judul harus diisi terlebih dahulu';
        statusMessage.className = 'bt-status-message error';
        setTimeout(() => {
          statusMessage.textContent = '';
        }, 3000);
        return;
      }
      generateButton.classList.add('loading');
      generateButton.disabled = true;
      const originalContent = generateButton.innerHTML;
      generateButton.innerHTML = `
        <svg class="loading-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 3a9 9 0 0 1 9 9" />
        </svg>
        <span>Generating...</span>
      `;
      const generateTitlePrompt = `As a YouTube SEO Specialist, generate 5 highly optimized titles based on:
      Input Data:
      - Original Title: "${originalTitle}"
      - Description: "${description}"
      - Primary Keyword: "${keyword}"
      - Writing Style: "${languageStyle}"
      - Target Audience: "${audience}"
      - Output title in language: "${language}"
      - Emoji Usage: ${emojiEnabled ? 'Include relevant emojis' : 'No emojis'}
      Title Requirements:
      1. SEO Optimization:
      - Place primary keyword within first 50 characters
      - Include high-CTR terms
      - Optimize for YouTube search algorithm
      - Add numbers when relevant (e.g., "5 Ways", "3 Tips", etc.)
      2. Engagement Factors:
      - Create curiosity gap without being clickbait
      - Use power words to increase CTR
      - Add emotional triggers when appropriate
      - Keep length between 60-75 characters (max 90)
      3. Title Structure:
      - Start with strongest hook
      - Include benefit or value proposition
      - Add urgency/relevancy when possible
      - Avoid generic templates and repetitive patterns
      4. Format & Style:
      - Natural language flow
      - Match target audience's title style
      - Proper capitalization
      - No excessive punctuation
      Output Format:
      {
        "titles": [
          {
            "id": 1,
            "title": "Title text here",
            "characters": "character count"
          }
        ]
      }
      Ensure each title is unique and follows YouTube's best practices for maximum visibility and engagement.`;
      const data = await sendPromptToGemini(generateTitlePrompt, geminiApiKey);
      let cleanResponse = data.candidates[0].content.parts[0].text
        .replace(/```json\n|\n```/g, '')
        .replace(/,(\s*})/g, '$1');
      try {
        const titlesResponse = JSON.parse(cleanResponse);
        suggestionsContent.innerHTML = '';
        titlesResponse.titles.forEach((item, index) => {
          const suggestionItem = document.createElement('div');
          suggestionItem.className = 'bt-suggestion-item';
          suggestionItem.setAttribute('role', 'button');
          suggestionItem.setAttribute('tabindex', '0');
          suggestionItem.innerHTML = `
            <div class="bt-suggestion-text">
              <span class="bt-suggestion-number">${index + 1}</span>
              ${item.title}
            </div>
          `;
          suggestionItem.addEventListener('click', () => {
            const titleInput = document.querySelector('ytcp-social-suggestions-textbox #textbox');
            if (titleInput) {
              titleInput.textContent = item.title;
              titleInput.dispatchEvent(new Event('input', { bubbles: true }));
            }
          });
          suggestionsContent.appendChild(suggestionItem);
        });
        suggestionsContent.style.display = 'block';
        suggestionsToggle.classList.add('expanded');
        const statusMessage = document.querySelector('.bt-status-message');
        statusMessage.textContent = '✓ Berhasil generate judul';
        statusMessage.className = 'bt-status-message success';
        setTimeout(() => {
          statusMessage.classList.add('fade-out');
        }, 3000);
      } catch (parseError) {
        console.error('Error parsing JSON:', parseError);
        console.error('Raw AI response that failed JSON parsing:', cleanResponse);
        throw new Error('Failed to parse AI response');
      }
      generateButton.classList.remove('loading');
      generateButton.disabled = false;
      resetGenerateButton(generateButton);
    } catch (error) {
      console.error('Error:', error);
      const statusMessage = document.querySelector('.bt-status-message');
      statusMessage.textContent = '× Generate judul gagal, coba lagi!';
      statusMessage.className = 'bt-status-message error';
      setTimeout(() => {
        statusMessage.classList.add('fade-out');
      }, 3000);
      generateButton.classList.remove('loading');
      generateButton.disabled = false;
      resetGenerateButton(generateButton);
    }
  });
}
function addGenerateDescriptionButton() {
  if (document.querySelector('.bt-generate-description')) return;
  const descContainer = document.querySelector('ytcp-video-description ytcp-social-suggestions-textbox #container-content');
  if (!descContainer) return;
  const generatePanel = document.createElement('div');
  generatePanel.className = 'bt-generate-description-panel';
  generatePanel.innerHTML = `
    <div class="bt-generate-header">
      <div class="bt-generate-wrapper">
        <button class="bt-generate-description">
          <span>Generate Description</span>
        </button>
        <span class="bt-status-message"></span>
      </div>
      <div class="bt-description-settings">
        <div class="bt-desc-select-group">
          <span class="bt-desc-select-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
            </svg>
          </span>
          <select class="bt-desc-select" id="bt-desc-style">
            <option value="" disabled selected>Gaya Tulisan</option>
            <option value="naratif dan menarik">Storytelling</option>
            <option value="formal dan detail">Professional</option>
            <option value="promosi dan call-to-action">Promosi</option>
            <option value="ringkas dan to the point">Simple</option>
          </select>
        </div>
        <div class="bt-desc-select-group">
          <span class="bt-desc-select-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke="none" d="M0 0h24h24H0z" fill="none"/><path d="M4 8v-2a2 2 0 0 1 2 -2h2" /><path d="M4 16v2a2 2 0 0 0 2 2h2" /><path d="M16 4h2a2 2 0 0 1 2 2v2" /><path d="M16 20h2a2 2 0 0 0 2 -2v-2" /><path d="M8 12h8" /><path d="M8 9h6" /><path d="M8 15h4" />
            </svg>
          </span>
          <select class="bt-desc-select" id="bt-desc-length">
            <option value="" disabled selected>Panjang Deskripsi</option>
            <option value="100-300">Pendek</option>
            <option value="500-900">Sedang</option>
            <option value="1000-2000">Panjang</option>
          </select>
        </div>
      </div>
    </div>
  `;
  const containerBottom = descContainer.querySelector('.container-bottom');
  if (containerBottom) {
    containerBottom.insertAdjacentElement('afterend', generatePanel);
  }
  const generateButton = generatePanel.querySelector('.bt-generate-description');

  const descIcon = document.createElement('img');
  descIcon.src = chrome.runtime.getURL('assets/icon48.png');
  descIcon.width = 16;
  descIcon.height = 16;
  descIcon.alt = 'icon';
  generateButton.insertBefore(descIcon, generateButton.firstChild);

  const statusMessage = generatePanel.querySelector('.bt-status-message');
  async function sendPromptToGemini(prompt, apiKey, retryCount = 0, maxRetries = 3) {
    const statusMessage = document.querySelector('.bt-status-message');
    try {
      if (retryCount > 0) {
        statusMessage.textContent = `Mencoba ulang... (${retryCount}/${maxRetries})`;
        statusMessage.className = 'bt-status-message';
      }
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 50,
            topP: 0.85,
            maxOutputTokens: 1024,
            "thinkingConfig": {
              "thinkingBudget": 0,
            },
          }
        })
      });
      if (!response.ok) {
        if (retryCount < maxRetries) {
          console.log(`Retry attempt ${retryCount + 1} of ${maxRetries}`);
          await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
          return sendPromptToGemini(prompt, apiKey, retryCount + 1, maxRetries);
        }
        throw new Error('Failed after max retries');
      }
      return response.json();
    } catch (error) {
      if (retryCount < maxRetries) {
        console.log(`Retry attempt ${retryCount + 1} of ${maxRetries}`);
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
        return sendPromptToGemini(prompt, apiKey, retryCount + 1, maxRetries);
      }
      throw error;
    }
  }
  generateButton.addEventListener('click', async () => {
    try {
      const originalButtonContent = generateButton.innerHTML;
      const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
      if (!geminiApiKey) {
        await showApiKeyAlert();
        return;
      }
      const descStyle = document.querySelector('#bt-desc-style').value || 'naratif dan menarik';
      const descLength = document.querySelector('#bt-desc-length').value || '700';
      const titleInput = document.querySelector('ytcp-social-suggestion-input[id="input"] #textbox');
      const originalTitle = titleInput?.textContent?.trim() || '';
      if (!originalTitle) {
        statusMessage.textContent = '× Judul harus diisi terlebih dahulu';
        statusMessage.className = 'bt-status-message error';
        setTimeout(() => {
          statusMessage.textContent = '';
        }, 3000);
        return;
      }
      const titleLangStyle = document.querySelector('#bt-language-style').value || 'normal dan tidak kaku';
      const titleAudience = document.querySelector('#bt-audience').value || 'semua usia';
      const titleKeyword = document.querySelector('#bt-keyword').value || '';
      const titleEmojiEnabled = document.querySelector('#bt-emoji-toggle').checked;
      const languageTitle = document.querySelector('#bt-language').value || 'auto';
      generateButton.classList.add('loading');
      generateButton.disabled = true;
      generateButton.innerHTML = `
        <svg class="loading-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 3a9 9 0 0 1 9 9" />
        </svg>
        <span>Generating...</span>
      `;
      const generateDescriptionPrompt = `As a YouTube SEO Specialist, create an optimized description for the video titled "${originalTitle}".
      Requirements:
      1. Main Elements:
      - Primary keyword: "${titleKeyword}"
      - Writing style: ${descStyle === 'naratif dan menarik' ? 'engaging storytelling with clear flow' :
          descStyle === 'formal dan detail' ? 'professional and detailed explanation' :
            descStyle === 'promosi dan call-to-action' ? 'persuasive with strong CTAs' :
              'concise and straightforward'}
      - Target audience: ${titleAudience}
      - Length: ${descLength} characters
      - Language style: ${titleLangStyle}
      ${titleEmojiEnabled ? '- Include relevant emojis strategically' : '- No emojis'}
      2. SEO Structure:
      - First 2-3 lines: Hook and main value proposition
      - Body: Detailed content breakdown with LSI keywords
      - End section: Call-to-action and engagement prompts
      - Bottom: 5-7 relevant hashtags
      3. Must Include:
      - Primary keyword in first 100 characters
      - Related search terms and LSI keywords
      Make sure output using language same as the title language ${languageTitle}.
      Output the description directly without any explanations or prefixes.`;
      const data = await sendPromptToGemini(generateDescriptionPrompt, geminiApiKey);
      const generatedDescription = data.candidates[0].content.parts[0].text.trim();
      const descriptionInput = document.querySelector('ytcp-video-description ytcp-social-suggestion-input[id="input"] #textbox');
      if (descriptionInput) {
        descriptionInput.textContent = generatedDescription;
        descriptionInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      statusMessage.textContent = '✓ Sukses';
      statusMessage.className = 'bt-status-message success';
      setTimeout(() => {
        statusMessage.classList.add('fade-out');
      }, 3000);
      generateButton.classList.remove('loading');
      generateButton.disabled = false;
      generateButton.innerHTML = originalButtonContent;
    } catch (error) {
      console.error('Error:', error);
      statusMessage.textContent = '× Gagal';
      statusMessage.className = 'bt-status-message error';
      setTimeout(() => {
        statusMessage.classList.add('fade-out');
      }, 3000);
      generateButton.classList.remove('loading');
      generateButton.disabled = false;
      generateButton.innerHTML = originalButtonContent;
    }
  });
}
function addGenerateTagsButton() {
  const tagsContainer = document.querySelector('ytcp-form-input-container#tags-container');
  const descriptionElement = tagsContainer?.querySelector('#description');
  if (!tagsContainer || !descriptionElement || document.querySelector('.bt-generate-tags-wrapper')) {
    return;
  }
  const tagsAccordionContainer = document.createElement('div');
  tagsAccordionContainer.className = 'bt-generate-tags-wrapper';
  const tagsAccordionHeader = document.createElement('div');
  tagsAccordionHeader.className = 'bt-generate-header';
  tagsAccordionHeader.innerHTML = `
    <div class="bt-generate-wrapper">
      <button class="bt-generate-tags">
        <span>Generate Tags</span>
      </button>
      <button class="bt-add-all-tags" style="display: none;">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 5v14m-7-7h14"/>
        </svg>
        <span>Add All</span>
      </button>
      <span class="bt-status-message"></span>
    </div>
    <div class="bt-header-controls">
      <div class="bt-suggestions-toggle">
        <span>Rekomendasi Tags</span>
        <svg class="bt-arrow-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M6 9l6 6 6-6"/>
        </svg>
      </div>
    </div>
  `;
  const tagsSuggestionsContent = document.createElement('div');
  tagsSuggestionsContent.className = 'bt-suggestions-content';
  tagsSuggestionsContent.style.display = 'none';
  const emptyState = document.createElement('div');
  emptyState.className = 'bt-empty-state';
  emptyState.innerHTML = `
    <div class="bt-empty-message">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="background: #7d7d7d21; padding: 10px; border-radius: 20px; width: 20px; height: 20px;">
        <path stroke="none" d="M0 0h24H0z" fill="none"/>
        <path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2" />
        <path d="M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z" />
        <path d="M9 12l.01 0"/><path d="M13 12l2 0"/>
        <path d="M9 16l.01 0"/><path d="M13 16l2 0"/>
      </svg>
      <span style="font-size:12px;">Klik tombol <b>Generate Tags</b> untuk membuat tags baru.</span>
    </div>
  `;
  tagsSuggestionsContent.appendChild(emptyState);
  tagsAccordionContainer.appendChild(tagsAccordionHeader);
  tagsAccordionContainer.appendChild(tagsSuggestionsContent);
  descriptionElement.insertAdjacentElement('afterend', tagsAccordionContainer);
  const suggestionsToggle = tagsAccordionHeader.querySelector('.bt-suggestions-toggle');
  const generateButton = tagsAccordionHeader.querySelector('.bt-generate-tags');
  const addAllButton = tagsAccordionHeader.querySelector('.bt-add-all-tags');

  const tagsIcon = document.createElement('img');
  tagsIcon.src = chrome.runtime.getURL('assets/icon48.png');
  tagsIcon.width = 16;
  tagsIcon.height = 16;
  tagsIcon.alt = 'icon';
  generateButton.insertBefore(tagsIcon, generateButton.firstChild);
  suggestionsToggle.addEventListener('click', () => {
    const isExpanded = tagsSuggestionsContent.style.display === 'block';
    tagsSuggestionsContent.style.display = isExpanded ? 'none' : 'block';
    suggestionsToggle.classList.toggle('expanded');
  });

  addAllButton.addEventListener('click', () => {
    const tagElements = tagsSuggestionsContent.querySelectorAll('.bt-tag-item');
    if (tagElements.length === 0) return;

    let textInput = document.querySelector('ytcp-uploads-dialog ytcp-chip-bar #text-input');
    if (!textInput) {
      textInput = document.querySelector('ytcp-chip-bar #text-input');
    }

    if (textInput) {
      const currentValue = textInput.value || '';
      const allTags = Array.from(tagElements).map(tag => tag.textContent);
      const newValue = currentValue ? `${currentValue}, ${allTags.join(', ')}` : allTags.join(', ');

      textInput.value = newValue;
      textInput.dispatchEvent(new Event('input'));
      textInput.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        bubbles: true
      }));

      tagsSuggestionsContent.innerHTML = '';
      const emptyState = document.createElement('div');
      emptyState.className = 'bt-empty-state';
      emptyState.innerHTML = `
        <div class="bt-empty-message">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="background: #7d7d7d21; padding: 10px; border-radius: 20px; width: 20px; height: 20px;">
            <path stroke="none" d="M0 0h24H0z" fill="none"/>
            <path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2"/>
            <path d="M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z"/>
            <path d="M9 12l.01 0"/><path d="M13 12l2 0"/>
            <path d="M9 16l.01 0"/><path d="M13 16l2 0"/>
          </svg>
          <span style="font-size:12px;">Klik tombol <b>Generate Tags</b> untuk membuat tags baru.</span>
        </div>
      `;
      tagsSuggestionsContent.appendChild(emptyState);
      addAllButton.style.display = 'none';
    }
  });
  generateButton.addEventListener('click', async () => {
    try {
      const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
      if (!geminiApiKey) {
        await showApiKeyAlert();
        return;
      }
      const titleInput = document.querySelector('ytcp-social-suggestion-input[id="input"] #textbox');
      const descriptionInput = document.querySelector('ytcp-video-description ytcp-social-suggestion-input[id="input"] #textbox');
      const title = titleInput?.textContent?.trim() || '';
      const description = descriptionInput?.textContent?.trim() || '';
      if (!title && !description) {
        alert('Title or description must be filled first');
        return;
      }
      const chipElements = document.querySelectorAll('ytcp-chip-bar ytcp-chip .text');
      const existingTags = Array.from(chipElements)
        .map(chipText => chipText?.textContent?.trim())
        .filter(Boolean)
        .join(', ');
      generateButton.disabled = true;
      generateButton.classList.add('loading');
      const originalContent = generateButton.innerHTML;
      generateButton.innerHTML = `
        <svg class="loading-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 3a9 9 0 0 1 9 9" />
        </svg>
        <span>Generating...</span>
      `;
      const generateTagsPrompt = `As a YouTube SEO Specialist, generate 30 highly optimized tags based on:
      Input Data:
      - Video Title: "${title}"
      - Video Description: "${description}"
      - Existing Tags: "${existingTags}"
      Tag Requirements:
      1. SEO Optimization:
      - Include high-volume search terms
      - Mix of short-tail and long-tail keywords
      - Use trending/popular variations
      - Include misspellings of main keywords
      - Add related brand/person names if relevant
      2. Tag Structure:
      - Range from 2-5 words per tag
      - Include singular and plural forms
      - Mix specific and broad terms
      - Use natural language phrases
      - Include question-based tags when relevant
      3. Tag Categories:
      - Main topic keywords
      - Related subtopics
      - Target audience terms
      - Content type/format
      - Problem/solution terms
      4. Language Style:
      - Use conversational language
      - Avoid formal/stiff phrasing
      - Match viewer search patterns
      - Include common variations
      - Use natural social media language
      Note:
      - IMPORTANT: You MUST NOT include ANY tags that already exist in this list: "${existingTags}"
      - Generate completely NEW tags that are NOT in the existing tags list
      - Double-check each tag against the existing tags to avoid duplicates
      - Order tags by search volume/relevance
      - Exclude irrelevant clickbait terms
      - Keep within YouTube's tag limits
      Output Format:
      {
        "tags": [
          "tag1",
          "tag2"
        ]
      }`;
      const data = await sendPromptToGemini(generateTagsPrompt, geminiApiKey);
      let cleanResponse = data.candidates[0].content.parts[0].text
        .replace(/```json\n|\n```/g, '')
        .replace(/,(\s*})/g, '$1');
      const tagsResponse = JSON.parse(cleanResponse);

      const existingTagsArray = existingTags.toLowerCase().split(',').map(tag => tag.trim()).filter(Boolean);

      const uniqueTags = tagsResponse.tags.filter(tag => {
        const normalizedTag = tag.toLowerCase().trim();
        const isDuplicate = existingTagsArray.some(existingTag =>
          existingTag === normalizedTag ||
          existingTag.includes(normalizedTag) ||
          normalizedTag.includes(existingTag)
        );
        return !isDuplicate;
      });
      tagsSuggestionsContent.innerHTML = '';
      if (uniqueTags.length === 0) {
        const noTagsMessage = document.createElement('div');
        noTagsMessage.className = 'bt-empty-state';
        noTagsMessage.innerHTML = `
          <div class="bt-empty-message">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="background: #7d7d7d21; padding: 10px; border-radius: 20px;">
              <path d="M12 9v4m0 0v.01M12 3a9 9 0 110 18 9 9 0 010-18z"/>
            </svg>
            <span>Semua tags yang dihasilkan sudah ada.<br>Silakan generate lagi untuk mendapatkan tags baru.</span>
          </div>
        `;
        tagsSuggestionsContent.appendChild(noTagsMessage);
      } else {
        const tagsContainer = document.createElement('div');
        tagsContainer.className = 'bt-tags-container';
        uniqueTags.forEach(tag => {
          const tagElement = document.createElement('button');
          tagElement.className = 'bt-tag-item';
          tagElement.textContent = tag;
          tagElement.addEventListener('click', () => {
            let textInput = document.querySelector('ytcp-uploads-dialog ytcp-chip-bar #text-input');
            if (!textInput) {
              textInput = document.querySelector('ytcp-chip-bar #text-input');
            }
            if (textInput) {
              const currentValue = textInput.value || '';
              const newValue = currentValue ? `${currentValue}, ${tag}` : tag;
              textInput.value = newValue;
              textInput.dispatchEvent(new Event('input'));
              textInput.dispatchEvent(new KeyboardEvent('keydown', {
                key: 'Enter',
                code: 'Enter',
                keyCode: 13,
                which: 13,
                bubbles: true
              }));
              tagElement.remove();
            }
          });
          tagsContainer.appendChild(tagElement);
        });
        tagsSuggestionsContent.appendChild(tagsContainer);
        addAllButton.style.display = 'inline-flex';
      }
      tagsSuggestionsContent.style.display = 'block';
      suggestionsToggle.classList.add('expanded');
      const statusMessage = tagsAccordionHeader.querySelector('.bt-status-message');
      statusMessage.textContent = '✓ Berhasil generate tags';
      statusMessage.className = 'bt-status-message success';
      setTimeout(() => {
        statusMessage.classList.add('fade-out');
      }, 3000);
      generateButton.disabled = false;
      generateButton.classList.remove('loading');
      generateButton.innerHTML = originalContent;
    } catch (error) {
      console.error('Error:', error);
      const statusMessage = document.querySelector('.bt-status-message');
      statusMessage.textContent = '× Generate tags gagal';
      statusMessage.className = 'bt-status-message error';
      setTimeout(() => {
        statusMessage.classList.add('fade-out');
      }, 3000);
      generateButton.disabled = false;
      generateButton.classList.remove('loading');
      generateButton.innerHTML = originalContent;
    }
  });
  async function sendPromptToGemini(prompt, apiKey, retryCount = 0, maxRetries = 3) {
    const statusMessage = document.querySelector('.bt-status-message');
    try {
      if (retryCount > 0) {
        statusMessage.textContent = `Mencoba ulang... (${retryCount}/${maxRetries})`;
        statusMessage.className = 'bt-status-message';
      }
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 50,
            topP: 0.9,
            maxOutputTokens: 1024,
            "thinkingConfig": {
              "thinkingBudget": 0,
            },
          }
        })
      });
      if (!response.ok) {
        if (retryCount < maxRetries) {
          console.log(`Retry attempt ${retryCount + 1} of ${maxRetries}`);
          await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
          return sendPromptToGemini(prompt, apiKey, retryCount + 1, maxRetries);
        }
        throw new Error('Failed after max retries');
      }
      statusMessage.textContent = '✓ Berhasil generate tags';
      statusMessage.className = 'bt-status-message success';
      setTimeout(() => {
        statusMessage.classList.add('fade-out');
      }, 3000);
      return response.json();
    } catch (error) {
      if (retryCount < maxRetries) {
        console.log(`Retry attempt ${retryCount + 1} of ${maxRetries}`);
        statusMessage.textContent = `Mencoba ulang... (${retryCount + 1}/${maxRetries})`;
        statusMessage.className = 'bt-status-message';
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
        return sendPromptToGemini(prompt, apiKey, retryCount + 1, maxRetries);
      }
      statusMessage.textContent = '× Generate tags gagal';
      statusMessage.className = 'bt-status-message error';
      setTimeout(() => {
        statusMessage.classList.add('fade-out');
      }, 3000);
      throw error;
    }
  }
}
function addGeneratePlaylistDescriptionButton() {
  if (document.querySelector('.bt-generate-playlist-header')) return;
  const observer = new MutationObserver((mutations, obs) => {
    const descContainer = document.querySelector('.input-container.description.style-scope.ytcp-playlist-metadata-editor');
    const innerContainer = descContainer?.querySelector('#outer');
    const childInput = innerContainer?.querySelector('#child-input');
    const buttonExists = document.querySelector('.bt-generate-playlist-header');
    if (innerContainer && childInput && !buttonExists) {
      const generatePanel = document.createElement('div');
      generatePanel.className = 'bt-generate-playlist-header';
      generatePanel.innerHTML = `
        <div class="bt-generate-header">
          <div class="bt-generate-wrapper">
            <button class="bt-generate-playlist-description">
              <span>Generate Description</span>
            </button>
            <span class="bt-status-message"></span>
          </div>
        </div>
      `;
      childInput.insertAdjacentElement('afterend', generatePanel);
      initGeneratePlaylistDescription(generatePanel);
      obs.disconnect();
    }
  });
  const target = document.querySelector('ytcp-playlist-metadata-editor');
  if (target) {
    observer.observe(target, {
      childList: true,
      subtree: true
    });
  }
}
function initGeneratePlaylistDescription(generatePanel) {
  const generateButton = generatePanel.querySelector('.bt-generate-playlist-description');

  const playlistDescIcon = document.createElement('img');
  playlistDescIcon.src = chrome.runtime.getURL('assets/icon48.png');
  playlistDescIcon.width = 16;
  playlistDescIcon.height = 16;
  playlistDescIcon.alt = 'icon';
  generateButton.insertBefore(playlistDescIcon, generateButton.firstChild);

  const statusMessage = generatePanel.querySelector('.bt-status-message');
  async function sendPromptToGemini(prompt, apiKey, retryCount = 0, maxRetries = 3) {
    try {
      if (retryCount > 0) {
        statusMessage.textContent = `Mencoba ulang... (${retryCount}/${maxRetries})`;
        statusMessage.className = 'bt-status-message';
      }
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 1.2,
            topK: 50,
            topP: 0.92,
            maxOutputTokens: 1024,
            "thinkingConfig": {
              "thinkingBudget": 0,
            },
          }
        })
      });
      if (!response.ok) {
        if (retryCount < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
          return sendPromptToGemini(prompt, apiKey, retryCount + 1, maxRetries);
        }
        throw new Error('Failed after max retries');
      }
      return response.json();
    } catch (error) {
      if (retryCount < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
        return sendPromptToGemini(prompt, apiKey, retryCount + 1, maxRetries);
      }
      throw error;
    }
  }
  generateButton.addEventListener('click', async () => {
    try {
      const originalButtonContent = generateButton.innerHTML;
      const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
      if (!geminiApiKey) {
        showApiKeyAlert();
        return;
      }
      const titleInput = document.querySelector('.input-container.title.style-scope.ytcp-playlist-metadata-editor #textbox');
      const playlistTitle = titleInput?.textContent?.trim() || '';
      if (!playlistTitle) {
        statusMessage.textContent = '× Judul playlist harus diisi terlebih dahulu';
        statusMessage.className = 'bt-status-message error';
        setTimeout(() => {
          statusMessage.textContent = '';
        }, 3000);
        return;
      }
      generateButton.disabled = true;
      generateButton.classList.add('loading');
      generateButton.innerHTML = `
        <svg class="loading-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 3a9 9 0 0 1 9 9" />
        </svg>
        <span>Generating...</span>
      `;
      const generatePlaylistDescPrompt = `As a YouTube SEO Specialist, create an engaging and SEO-optimized description for a YouTube playlist titled "${playlistTitle}".
     SEO Structure:
      - Body: Detailed content breakdown with LSI keywords
      - End section: Call-to-action and engagement prompts
      - Bottom: 5-7 relevant hashtags
      Must Include:
      - Primary keyword in first 100 characters
      - Related search terms and LSI keywords
      - Use same language as the title
      - Dont use text with **text** or _text_ format
      Output the description directly without any explanations or additional text.`;
      const data = await sendPromptToGemini(generatePlaylistDescPrompt, geminiApiKey);
      const description = data.candidates[0].content.parts[0].text.trim();
      const descInput = document.querySelector('.input-container.description.style-scope.ytcp-playlist-metadata-editor #textbox');
      if (descInput) {
        descInput.textContent = description;
        descInput.dispatchEvent(new Event('input'));
      }
      statusMessage.textContent = '✓ Berhasil generate description';
      statusMessage.className = 'bt-status-message success';
      setTimeout(() => {
        statusMessage.textContent = '';
      }, 3000);
      generateButton.disabled = false;
      generateButton.classList.remove('loading');
      generateButton.innerHTML = originalButtonContent;
    } catch (error) {
      console.error('Error:', error);
      statusMessage.textContent = '× Generate description gagal';
      statusMessage.className = 'bt-status-message error';
      setTimeout(() => {
        statusMessage.textContent = '';
      }, 3000);
      generateButton.disabled = false;
      generateButton.classList.remove('loading');
      generateButton.innerHTML = originalButtonContent;
    }
  });
}
function addTranslateButton() {
  const observer = new MutationObserver((mutations, obs) => {
    const languageRow = document.querySelector('#language-name-row.style-scope.ytgn-metadata-editor');
    const translatedDiv = languageRow?.querySelector('.metadata-editor-translated');
    const buttonExists = document.querySelector('.bt-translate-button');
    if (translatedDiv && !buttonExists) {
      translatedDiv.style.display = 'flex';
      translatedDiv.style.alignItems = 'center';
      translatedDiv.style.gap = '8px';
      const translateButton = document.createElement('button');
      translateButton.className = 'bt-translate-button';
      translateButton.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6z"/>
        </svg>
        <span>Translate</span>
      `;
      translatedDiv.appendChild(translateButton);
      initTranslateButton(translateButton);
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}
function initTranslateButton(translateButton) {
  async function sendPromptToGemini(prompt, apiKey, retryCount = 0, maxRetries = 3) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
            "thinkingConfig": {
              "thinkingBudget": 0,
            },
          }
        })
      });
      if (!response.ok) {
        if (retryCount < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
          return sendPromptToGemini(prompt, apiKey, retryCount + 1, maxRetries);
        }
        throw new Error('Failed after max retries');
      }
      return response.json();
    } catch (error) {
      if (retryCount < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
        return sendPromptToGemini(prompt, apiKey, retryCount + 1, maxRetries);
      }
      throw error;
    }
  }
  translateButton.addEventListener('click', async () => {
    try {
      const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
      if (!geminiApiKey) {
        showApiKeyAlert();
        return;
      }
      const originalTitle = document.querySelector('#original-title textarea')?.value?.trim() || '';
      const originalDesc = document.querySelector('#original-description textarea')?.value?.trim() || '';
      const targetLang = document.querySelector('.metadata-editor-translated .language-header')?.textContent?.trim() || '';
      if (!originalTitle && !originalDesc) {
        alert('Tidak ada konten yang bisa diterjemahkan');
        return;
      }
      translateButton.disabled = true;
      const originalButtonContent = translateButton.innerHTML;
      translateButton.classList.add('loading');
      translateButton.innerHTML = `
        <svg class="loading-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 3a9 9 0 0 1 9 9" />
        </svg>
        <span>Translating...</span>
      `;
      if (originalTitle) {
        const titlePrompt = `Translatekan judul video ini "${originalTitle}" ke bahasa ${targetLang} sesuai penulisan yang benar, langsung berikan hasil translate tanpa penjelasan apapun.`;
        const titleData = await sendPromptToGemini(titlePrompt, geminiApiKey);
        const translatedTitle = titleData.candidates[0].content.parts[0].text.trim();
        const translatedTitleInput = document.querySelector('#translated-title textarea');
        if (translatedTitleInput) {
          translatedTitleInput.value = translatedTitle;
          translatedTitleInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
      if (originalDesc) {
        const descPrompt = `Translate deskripsi video ini "${originalDesc}" ke bahasa ${targetLang} sesuai penulisan yang benar dan struktur penulisan yang sama, langsung berikan hasil translate tanpa penjelasan apapun.`;
        const descData = await sendPromptToGemini(descPrompt, geminiApiKey);
        const translatedDesc = descData.candidates[0].content.parts[0].text.trim();
        const translatedDescInput = document.querySelector('#translated-description textarea');
        if (translatedDescInput) {
          translatedDescInput.value = translatedDesc;
          translatedDescInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
      translateButton.classList.remove('loading');
      translateButton.disabled = false;
      translateButton.innerHTML = originalButtonContent;
    } catch (error) {
      console.error('Translation error:', error);
      alert('Terjemahan gagal. Silakan coba lagi.');
      translateButton.classList.remove('loading');
      translateButton.disabled = false;
      translateButton.innerHTML = originalButtonContent;
    }
  });
}
var replyButtonObserver = new MutationObserver(() => {
  const replyButtons = document.querySelectorAll('ytcp-comment-button#reply-button');
  replyButtons.forEach(addAIReplyButton);
  const publicReplyButtons = document.querySelectorAll('ytd-button-renderer#reply-button-end');
  publicReplyButtons.forEach(addAIReplyPublicButton);
});
var navigationObserver = new MutationObserver(() => {
  if (navigationObserver.previousUrl !== window.location.href) {
    clearSuspiciousWords();
    navigationObserver.previousUrl = window.location.href;
  }
});
var spamDetectionObserver = new MutationObserver(() => {
  if (!spamDetectorEnabled) return;
  const comments = document.querySelectorAll('#content-text');
  let newSuspiciousWords = [];
  for (const comment of comments) {
    const text = comment.textContent;
    if (hasSpamCharacters(text)) {
      const wordsFound = extractSuspiciousWords(text);
      newSuspiciousWords.push(...wordsFound);
      createSpamAlert();
    }
  }
  if (newSuspiciousWords.length > 0) {
    chrome.storage.local.get(['suspiciousWords'], (result) => {
      const existingWords = result.suspiciousWords || [];
      const combinedWords = [...new Set([...existingWords, ...newSuspiciousWords])];
      chrome.storage.local.set({ suspiciousWords: combinedWords });
    });
  }
});
var titleObserver = new MutationObserver(() => {
  addGenerateTitleButton();
});
var descriptionObserver = new MutationObserver(() => {
  addGenerateDescriptionButton();
});
var tagsObserver = new MutationObserver(() => {
  addGenerateTagsButton();
});
var playlistDescriptionObserver = new MutationObserver(() => {
  addGeneratePlaylistDescriptionButton();
});
var publishButtonObserver = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    if (mutation.addedNodes.length) {
      const publishButton = document.querySelector('#footer-row #publish-button');
      if (publishButton && !publishButton.hasAttribute('publish-listener')) {
        publishButton.setAttribute('publish-listener', 'true');
        publishButton.addEventListener('click', () => {
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        });
      }
    }
  });
});
async function fetchTrainingData() {
  try {
    const response = await fetch('https://api.creatorai.studio/v1/extension/data', {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      mode: 'cors',
      credentials: 'omit'
    });
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    return null;
  }
}
function addVideoTrainingContainer() {
  let isProcessing = false;
  let hasFetched = false;
  const observer = new MutationObserver(async (mutations) => {
    if (isProcessing || document.querySelector('.bt-video-training-container') || hasFetched) {
      return;
    }
    const eligibilityBasics = document.querySelector('ytpp-eligibility-basics.style-scope.ytpp-signup-overview');
    const firstCard = eligibilityBasics?.querySelector('ytcp-card.style-scope.ytpp-eligibility-basics');
    if (eligibilityBasics && firstCard) {
      isProcessing = true;
      hasFetched = true;
      try {
        const data = await fetchTrainingData();
        if (!data || data.status !== 'success' || !data.data.monetization.isActive) {
          observer.disconnect();
          return;
        }
        if (!document.querySelector('.bt-video-training-container')) {
          const { monetization } = data.data;
          const trainingContainer = document.createElement('ytcp-card');
          trainingContainer.className = 'style-scope ytpp-eligibility-basics bt-video-training-container';
          trainingContainer.setAttribute('modern', '');
          trainingContainer.innerHTML = `
          <tp-yt-paper-card elevation="0" class="style-scope ytcp-card">
            <div id="container" class="style-scope ytcp-card">
              <div id="content" class="style-scope ytcp-card">
                <div class="channel-review-header style-scope ytpp-eligibility-basics" style="display: flex; justify-content: space-between; align-items: center;">
                  <div class="channel-review-section-header-text style-scope ytpp-eligibility-basics">
                    Tips YouTube
                  </div>
                  <a href="${monetization.creator_url}" target="_blank" class="bt-badge-training">by ${monetization.creator_name}</a>
                </div>
                <div class="channel-review-body style-scope ytpp-eligibility-basics" style="margin-bottom: 0px;">
                  <style>.bt-video-link-training::before {
                      height: 96%;
                  }</style>
                  <a href="${monetization.videoUrl}" target="_blank" class="bt-video-link-training">
                    <img src="${monetization.thumbnailUrl}" alt="Video Tutorial" class="bt-video-thumbnail-training">
                  </a>
                  <div class="bt-video-desc-training title">
                    ${monetization.title}
                  </div>
                  <div class="bt-video-desc-training">
                    ${monetization.description}
                  </div>
                </div>
              </div>
            </div>
          </tp-yt-paper-card>
          `;
          firstCard.insertAdjacentElement('afterend', trainingContainer);
        }
      } catch {
        observer.disconnect();
      } finally {
        isProcessing = false;
      }
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
  return () => {
    observer.disconnect();
  };
}
if (typeof window.dashboardAddProgress === 'undefined') {
  window.dashboardAddProgress = false;
}
if (typeof window.dashboardObserverInstance === 'undefined') {
  window.dashboardObserverInstance = null;
}

function addDashboardTrainingContainer() {
  if (window.dashboardObserverInstance) {
    return window.dashboardObserverInstance;
  }

  let isProcessing = false;
  let observer;
  let retryCount = 0;
  const maxRetries = 3;

  function cleanup() {
    if (observer) {
      observer.disconnect();
    }
    window.dashboardObserverInstance = null;
    window.dashboardAddProgress = false;
  }

  function waitForCards() {
    return new Promise((resolve, reject) => {
      let attempts = 0;
      const maxAttempts = 5;

      const checkCards = () => {
        attempts++;

        if (document.querySelector('.bt-dashboard-training-container')) {
          reject('Element already exists');
          return;
        }

        const dashboardColumns = document.querySelectorAll('ytcd-card-column.column.style-scope.ytcd-channel-dashboard');
        const targetColumn = dashboardColumns[2];

        if (!targetColumn) {
          console.log('Target column (3rd column) not found');
          if (attempts < maxAttempts) {
            setTimeout(checkCards, 1000);
            return;
          }
          reject('Target column (3rd column) not found after max attempts');
          return;
        }

        const allCards = targetColumn.querySelectorAll('ytcd-card.card.style-scope.ytcd-card-column:not(.bt-dashboard-training-container)');

        if (allCards.length >= 1) {
          resolve({ targetColumn, firstCard: allCards[0] });
        } else if (attempts < maxAttempts) {
          setTimeout(checkCards, 1000);
        } else {
          reject(`Only found ${allCards.length} cards in 3rd column after max attempts`);
        }
      };

      checkCards();
    });
  }

  async function checkAndInject() {
    if (window.dashboardAddProgress) {
      return;
    }

    if (isProcessing || document.querySelector('.bt-dashboard-training-container')) {
      return;
    }

    const currentPath = window.location.pathname;
    const currentSearch = window.location.search;

    const isMainDashboard = currentPath.includes('/channel/') &&
      (currentPath.endsWith('/') ||
        (currentPath.match(/\/channel\/[^\/]+$/) &&
          (currentSearch === '' || currentSearch.includes('view=analytics'))));

    if (!isMainDashboard) {
      return;
    }

    isProcessing = true;
    window.dashboardAddProgress = true;
    retryCount++;

    try {
      const { targetColumn, firstCard } = await waitForCards();

      if (document.querySelector('.bt-dashboard-training-container')) {
        return;
      }

      const data = await fetchTrainingData();

      if (!data || data.status !== 'success' || !data.data.dashboard.isActive) {
        return;
      }

      if (document.querySelector('.bt-dashboard-training-container')) {
        return;
      }

      const { dashboard } = data.data;
      const trainingCard = document.createElement('ytcd-card');
      trainingCard.className = 'card style-scope ytcd-card-column bt-dashboard-training-container';
      trainingCard.setAttribute('modern', '');
      trainingCard.innerHTML = `
        <div id="card-content" class="card style-scope ytcd-card" style="padding: 10px 0px !important;">
          <div class="header style-scope ytcd-basic-card" style="padding: 16px 24px 5px 24px;">
            <div class="title-text style-scope ytcd-basic-card">Creator Academy</div>
            <a href="${dashboard.creator_url}" target="_blank" class="bt-badge-training" style="margin-bottom: 0px !important;">by ${dashboard.creator_name}</a>
          </div>
          <div class="body style-scope ytcd-basic-card">
            <a href="${dashboard.videoUrl}" target="_blank" class="bt-video-link-training">
              <img src="${dashboard.thumbnailUrl}" alt="Video Tutorial" class="bt-video-thumbnail-training" style="max-width: 500px;">
            </a>
            <div class="bt-video-desc-training title">
              ${dashboard.title}
            </div>
            <div class="bt-video-desc-training">
              ${dashboard.description}
            </div>
          </div>
        </div>
      `;

      firstCard.insertAdjacentElement('afterend', trainingCard);

      if (isCrossDomainNavigation) {
        let stabilityCheck = 0;
        const maxStabilityChecks = 10;

        const monitorStability = () => {
          stabilityCheck++;
          const stillExists = document.querySelector('.bt-dashboard-training-container');

          if (!stillExists && stabilityCheck <= maxStabilityChecks) {
            setTimeout(() => checkAndInject(), 1000);
          } else if (stillExists && stabilityCheck <= maxStabilityChecks) {
            if (stabilityCheck < maxStabilityChecks) {
              setTimeout(monitorStability, 2000);
            }
          }
        };

        setTimeout(monitorStability, 3000);
      }

      retryCount = 0;

    } catch (error) {

      if (retryCount < maxRetries) {
        console.log(`Retrying in 2 seconds... (${retryCount}/${maxRetries})`);
        setTimeout(() => {
          isProcessing = false;
          window.dashboardAddProgress = false;
          checkAndInject();
        }, 2000);
      } else {

      }
    } finally {
      if (retryCount === 0) {
        isProcessing = false;
        window.dashboardAddProgress = false;
      }
    }
  }

  setTimeout(checkAndInject, 3000);

  setTimeout(checkAndInject, 5000);

  const isCrossDomainNavigation = document.referrer &&
    document.referrer.includes('youtube.com') &&
    !document.referrer.includes('studio.youtube.com');

  if (isCrossDomainNavigation) {
    setTimeout(checkAndInject, 7000);
    setTimeout(checkAndInject, 10000);
    setTimeout(checkAndInject, 15000);
  }

  let periodicCheckCount = 0;
  const maxPeriodicChecks = isCrossDomainNavigation ? 12 : 8;
  let isInitialLoad = true;

  const periodicCheck = () => {
    periodicCheckCount++;

    if (periodicCheckCount > maxPeriodicChecks) {
      isInitialLoad = false;
      return;
    }

    const currentPath = window.location.pathname;
    const currentSearch = window.location.search;

    const isMainDashboard = currentPath.includes('/channel/') &&
      (currentPath.endsWith('/') ||
        (currentPath.match(/\/channel\/[^\/]+$/) &&
          (currentSearch === '' || currentSearch.includes('view=analytics'))));

    if (isMainDashboard) {
      const elementExists = document.querySelector('.bt-dashboard-training-container');
      if (!elementExists && !window.dashboardAddProgress) {
        setTimeout(() => checkAndInject(), 500);
      } else if (elementExists) {
        if (periodicCheckCount >= 3) {
          isInitialLoad = false;
          return;
        }
      }
    }

    if (periodicCheckCount <= maxPeriodicChecks) {
      const nextInterval = isInitialLoad ? 3000 : 5000;
      setTimeout(periodicCheck, nextInterval);
    }
  };

  setTimeout(periodicCheck, 7000);

  if (isCrossDomainNavigation) {

    const handleVisibilityChange = () => {
      if (!document.hidden && document.visibilityState === 'visible') {
        setTimeout(() => {
          const elementExists = document.querySelector('.bt-dashboard-training-container');
          if (!elementExists && !window.dashboardAddProgress) {
            checkAndInject();
          }
        }, 1000);
      }
    };

    const handleWindowFocus = () => {
      setTimeout(() => {
        const elementExists = document.querySelector('.bt-dashboard-training-container');
        if (!elementExists && !window.dashboardAddProgress) {
          checkAndInject();
        }
      }, 1000);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleWindowFocus);

    setTimeout(() => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleWindowFocus);
    }, 30000);
  }

  observer = new MutationObserver((mutations) => {
    const currentPath = window.location.pathname;
    const currentSearch = window.location.search;

    const isMainDashboard = currentPath.includes('/channel/') &&
      (currentPath.endsWith('/') ||
        (currentPath.match(/\/channel\/[^\/]+$/) &&
          (currentSearch === '' || currentSearch.includes('view=analytics'))));

    if (!isMainDashboard) {
      return;
    }

    const elementExists = document.querySelector('.bt-dashboard-training-container');
    let needsReinjection = false;
    let columnReloaded = false;

    let cardsAdded = false;
    mutations.forEach(mutation => {
      if (mutation.addedNodes.length > 0) {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === 1) {
            if (node.matches?.('ytcd-card:not(.bt-dashboard-training-container)') ||
              node.querySelector?.('ytcd-card:not(.bt-dashboard-training-container)')) {
              cardsAdded = true;
            }
            if (node.matches?.('ytcd-card-column') ||
              node.querySelector?.('ytcd-card-column')) {
              columnReloaded = true;
            }
          }
        });
      }

      if (mutation.removedNodes.length > 0) {
        mutation.removedNodes.forEach(node => {
          if (node.nodeType === 1) {
            if (node.matches?.('.bt-dashboard-training-container') ||
              node.querySelector?.('.bt-dashboard-training-container')) {
              needsReinjection = true;
            }

            if (node.matches?.('ytcd-card-column') ||
              node.querySelector?.('ytcd-card-column')) {
              columnReloaded = true;
            }
          }
        });
      }
    });

    if (needsReinjection || (cardsAdded && !elementExists) || (columnReloaded && !elementExists)) {
      const delay = isCrossDomainNavigation ?
        (columnReloaded ? 3000 : 1500) :
        (columnReloaded ? 2000 : 1000);

      setTimeout(checkAndInject, delay);
    }

    if (!elementExists && !window.dashboardAddProgress && isInitialLoad) {
      const delay = isCrossDomainNavigation ? 2000 : 1500;
      setTimeout(checkAndInject, delay);
    }
  });

  const dashboardContainer = document.querySelector('ytcd-channel-dashboard');
  if (dashboardContainer) {
    observer.observe(dashboardContainer, {
      childList: true,
      subtree: true
    });

    const thirdColumn = dashboardContainer.querySelector('ytcd-card-column.column.style-scope.ytcd-channel-dashboard:nth-child(3)');
    if (thirdColumn) {
      const columnObserver = new MutationObserver((mutations) => {
        const elementExists = document.querySelector('.bt-dashboard-training-container');
        let columnChanged = false;

        mutations.forEach(mutation => {
          if (mutation.type === 'childList' && (mutation.addedNodes.length > 0 || mutation.removedNodes.length > 0)) {
            columnChanged = true;
          }
        });

        if (columnChanged && !elementExists && !window.dashboardAddProgress) {
          setTimeout(checkAndInject, 1500);
        }
      });

      columnObserver.observe(thirdColumn, {
        childList: true,
        subtree: true
      });
    }
  } else {
    const bodyObserver = new MutationObserver(() => {
      const dashboard = document.querySelector('ytcd-channel-dashboard');
      if (dashboard) {
        bodyObserver.disconnect();
        observer.observe(dashboard, {
          childList: true,
          subtree: true
        });
        setTimeout(checkAndInject, 1000);
      }
    });
    bodyObserver.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  let lastUrl = location.href;
  const navigationObserver = new MutationObserver(() => {
    const url = location.href;
    if (url !== lastUrl) {
      lastUrl = url;

      if (typeof window.removeTranscriptHideStyle === 'function') {
        window.removeTranscriptHideStyle();
      }

      isProcessing = false;
      retryCount = 0;
      window.dashboardAddProgress = false;

      const currentPath = new URL(url).pathname;
      const currentSearch = new URL(url).search;

      const isMainDashboardNav = currentPath.includes('/channel/') &&
        (currentPath.endsWith('/') ||
          (currentPath.match(/\/channel\/[^\/]+$/) &&
            (currentSearch === '' || currentSearch.includes('view=analytics'))));

      if (!isMainDashboardNav) {
        const existingElement = document.querySelector('.bt-dashboard-training-container');
        if (existingElement) {
          existingElement.remove();
        }
      } else {
        setTimeout(checkAndInject, 4000);
      }
    }
  });

  navigationObserver.observe(document.body, {
    childList: true,
    subtree: true
  });

  window.dashboardObserverInstance = {
    cleanup: () => {
      cleanup();
      navigationObserver.disconnect();
    }
  };

  return window.dashboardObserverInstance;
}
function addCombinedTabContainer() {
  if (document.querySelector('.bt-combined-tab-wrapper')) return;
  const secondaryInner = document.querySelector('#secondary-inner');
  const relatedContainer = document.querySelector('#related');
  if (!secondaryInner) return;
  if (!window.location.pathname.includes('/watch')) return;

  const tabContainer = document.createElement('div');
  tabContainer.className = 'bt-combined-tab-wrapper';
  tabContainer.innerHTML = `
    <div class="bt-tab-container">
      <div class="bt-tab-header">
        <div class="bt-tab-nav">
          <button class="bt-tab-button" data-tab="ai-discussion">
            <div class="bt-tab-content-wrapper">
              <img src="${getExtensionURL('assets/ai_avatar.png')}" alt="AI Assistant" class="bt-tab-icon">
              <span>AI Discussion</span>
            </div>
          </button>
          <button class="bt-tab-button" data-tab="similar-content">
            <div class="bt-tab-content-wrapper">
              <img src="${chrome.runtime.getURL('assets/icon48.png')}" alt="Similar Content" class="bt-tab-icon">
              <span>Similar Content</span>
            </div>
          </button>
        </div>
      </div>

      <div class="bt-tab-content">
        <!-- AI Discussion Tab Content -->
        <div class="bt-tab-panel" id="bt-ai-discussion-panel">
          <div class="bt-discussion-messages">
            <div class="bt-message bt-ai-message">
              <div class="bt-message-avatar">
                <img src="${getExtensionURL('assets/ai_avatar.png')}" alt="AI Assistant" class="bt-ai-avatar">
              </div>
              <div class="bt-message-content">
                <div class="bt-message-text">Hi! saya CreatorAI Assistant. Apakah ada yang mau kamu tanyakan seputar video ini?</div>
              </div>
            </div>
          </div>
          <div class="bt-discussion-input-container">
            <textarea class="bt-discussion-input" placeholder="Tulis pertanyaan di sini..."></textarea>
            <button class="bt-discussion-send">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path stroke="none" d="M0 0h24v24H0z" fill="none"></path>
                <path d="M12 5l0 14"></path>
                <path d="M18 11l-6 -6"></path>
                <path d="M6 11l6 -6"></path>
              </svg>
            </button>
          </div>
        </div>

        <!-- Similar Content Tab Content -->
        <div class="bt-tab-panel" id="bt-similar-content-panel">
          <div class="bt-similar-content-header">
            <button class="bt-generate-recommendation">
              <img src="${chrome.runtime.getURL('assets/icon48.png')}" alt="icon" style="width: 16px; height: 16px; margin-right: 4px;">
              <span>Generate Similar Content</span>
            </button>
            <span class="bt-status-message"></span>
          </div>
          <div class="bt-panel-content">
            <div class="bt-empty-state">
              <div class="bt-empty-message">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="background: #7d7d7d21; padding: 10px; border-radius: 20px; width: 20px; height: 20px;">
                  <path stroke="none" d="M0 0h24H0z" fill="none"/>
                  <path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2"/>
                  <path d="M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z"/>
                  <path d="M9 12h6"/>
                  <path d="M9 16h6"/>
                </svg>
                <span style="font-size:12px;">Klik tombol <b>Generate Similar Content</b> untuk melihat rekomendasi konten.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  if (relatedContainer) {
    relatedContainer.insertAdjacentElement('beforebegin', tabContainer);
  } else if (secondaryInner.firstChild) {
    secondaryInner.insertBefore(tabContainer, secondaryInner.firstChild);
  } else {
    secondaryInner.appendChild(tabContainer);
  }

  initCombinedTabs(tabContainer);
}

function initCombinedTabs(tabContainer) {
  const tabButtons = tabContainer.querySelectorAll('.bt-tab-button');
  const tabPanels = tabContainer.querySelectorAll('.bt-tab-panel');
  const messagesContainer = tabContainer.querySelector('.bt-discussion-messages');
  const inputField = tabContainer.querySelector('.bt-discussion-input');
  const sendButton = tabContainer.querySelector('.bt-discussion-send');
  const similarContentBtn = tabContainer.querySelector('.bt-generate-recommendation');
  const statusMessage = tabContainer.querySelector('.bt-status-message');
  const panelContent = tabContainer.querySelector('.bt-panel-content');

  tabContainer._conversationHistory = [];
  tabContainer._hasTranscriptBeenSent = false;
  tabContainer._hasClickedTranscriptButton = false;

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const targetTab = button.getAttribute('data-tab');
      const targetPanel = tabContainer.querySelector(`#bt-${targetTab}-panel`);

      if (!targetPanel) return;

      const isCurrentlyOpen = targetPanel.classList.contains('active');

      if (isCurrentlyOpen) {
        targetPanel.classList.remove('active');
        button.classList.remove('expanded');
      } else {
        tabPanels.forEach(panel => panel.classList.remove('active'));
        tabButtons.forEach(btn => btn.classList.remove('expanded'));

        targetPanel.classList.add('active');
        button.classList.add('expanded');

        if (targetTab === 'ai-discussion') {
          const currentVideoId = getCurrentVideoId();
          const isNewVideo = currentVideoId !== cachedTranscript.videoId;
          const inputField = tabContainer.querySelector('.bt-discussion-input');

          inputField.disabled = true;
          const originalPlaceholder = inputField.placeholder;
          inputField.placeholder = 'Tunggu sebentar...';
          inputField.style.opacity = '0.6';

          if (isNewVideo || !tabContainer._hasClickedTranscriptButton) {
            clickTranscriptButton();
            tabContainer._hasClickedTranscriptButton = true;
          }

          setTimeout(() => {
            inputField.disabled = false;
            inputField.placeholder = originalPlaceholder;
            inputField.style.opacity = '1';
            inputField.focus();
          }, 2000);
        }
      }
    });
  });

  function clickTranscriptButton() {
    setTimeout(async () => {
      try {
        const expandButton = document.querySelector('tp-yt-paper-button#expand:not([hidden])');
        if (expandButton) {
          expandButton.click();
          await new Promise(resolve => setTimeout(resolve, 500));
        }
        const hideStyle = document.createElement('style');
        hideStyle.textContent = `
        ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-searchable-transcript"] {
          opacity: 0 !important;
          pointer-events: none !important;
          position: fixed !important;
          z-index: -999 !important;
        }
      `;
        document.head.appendChild(hideStyle);
        let transcriptButton = Array.from(document.querySelectorAll('ytd-video-description-transcript-section-renderer button, button')).find(btn => {
          const label = (btn.getAttribute('aria-label') || '').toLowerCase();
          const text = (btn.textContent || '').trim().toLowerCase();
          return label.includes('transcript') || label.includes('transkrip') || text.includes('show transcript') || text.includes('tampilkan transkrip');
        });
        if (!transcriptButton) {
          transcriptButton =
            document.querySelector('ytd-video-description-transcript-section-renderer #primary-button ytd-button-renderer button[aria-label*="transcript" i], ytd-video-description-transcript-section-renderer #primary-button ytd-button-renderer button[aria-label*="transkrip" i]') ||
            Array.from(document.querySelectorAll('ytd-video-description-transcript-section-renderer button')).find(function (btn) {
              const label = (btn.getAttribute('aria-label') || '').toLowerCase();
              const text = (btn.textContent || '').trim().toLowerCase();
              return label.includes('transcript') || label.includes('transkrip') || text.includes('show transcript') || text.includes('tampilkan transkrip');
            }) ||
            Array.from(document.querySelectorAll('button')).find(function (btn) {
              const label = (btn.getAttribute('aria-label') || '').toLowerCase();
              const text = (btn.textContent || '').trim().toLowerCase();
              return label.includes('transcript') || label.includes('transkrip') || text.includes('show transcript') || text.includes('tampilkan transkrip');
            }) || null;
        }
        if (transcriptButton) {
          transcriptButton.click();
          await new Promise(resolve => setTimeout(resolve, 1500));
          const transcriptText = await extractTranscriptDirectly();
          const videoId = getCurrentVideoId();
          if (transcriptText && transcriptText.length > 0) {
            cachedTranscript = {
              videoId: videoId,
              text: transcriptText
            };
          } else {
            console.log('Failed to extract transcript');
          }
          const transcriptPanel = document.querySelector('ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-searchable-transcript"]');
          if (transcriptPanel) {
            const closeButton = Array.from(transcriptPanel.querySelectorAll('button'))
              .find(btn => btn.getAttribute('aria-label')?.toLowerCase().includes('tutup') ||
                btn.textContent.trim().toLowerCase().includes('tutup'));
            if (closeButton) closeButton.click();
          }
          setTimeout(() => {
            hideStyle.remove();
            if (typeof window.applyTranscriptHideStyle === 'function') {
              window.applyTranscriptHideStyle();
            }
          }, 500);
        }
      } catch (error) {
        console.error("Error handling transcript:", error);
      }
    }, 300);
  }

  async function extractTranscriptDirectly() {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      const segments = document.querySelectorAll('ytd-transcript-segment-renderer');
      if (!segments || segments.length === 0) {
        return "";
      }
      let transcriptText = "";
      segments.forEach(segment => {
        const timestampElement = segment.querySelector('.segment-timestamp');
        const textElement = segment.querySelector('.segment-text');
        if (textElement) {
          const timestamp = timestampElement ? timestampElement.textContent.trim() : "";
          const text = textElement.textContent.trim();
          if (text) {
            if (timestamp) {
              transcriptText += `[${timestamp}] ${text}\n`;
            } else {
              transcriptText += `${text}\n`;
            }
          }
        }
      });
      return transcriptText;
    } catch (error) {
      console.error("Error extracting transcript directly:", error);
      return "";
    }
  }

  sendButton.addEventListener('click', () => {
    sendMessage();
  });

  inputField.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  async function sendMessage() {
    const userMessage = inputField.value.trim();
    if (!userMessage) return;
    const userAvatar = document.querySelector('#avatar-btn img')?.src ||
      'https://yt3.ggpht.com/ytc/default_avatar.jpg';
    addMessage(userMessage, 'user', userAvatar);
    inputField.value = '';
    tabContainer._conversationHistory.push({
      role: "user",
      content: userMessage
    });
    const loadingIndicator = document.createElement('div');
    loadingIndicator.className = 'bt-loading-indicator';
    loadingIndicator.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 3a9 9 0 0 1 9 9" />
      </svg>
      <span style="font-size:13px;">Thinking...</span>
    `;
    messagesContainer.appendChild(loadingIndicator);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    try {
      const titleElement = document.querySelector('#title h1 yt-formatted-string');
      const descriptionElement = document.querySelector('#description yt-formatted-string');
      const videoTitle = titleElement?.textContent?.trim() || '';
      const videoDescription = descriptionElement?.textContent?.trim() || '';
      const videoId = getCurrentVideoId();
      let transcriptText = "";
      if (videoId !== cachedTranscript.videoId) {
        transcriptText = await getVideoTranscript();
        cachedTranscript = {
          videoId: videoId,
          text: transcriptText
        };
      } else {
        transcriptText = cachedTranscript.text;
      }
      const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
      if (!geminiApiKey) {
        messagesContainer.removeChild(loadingIndicator);
        addMessage("Please set your Gemini API key in the extension settings first.", 'ai');
        try {
          await chrome.runtime.sendMessage({ action: 'openExtension' });
        } catch (error) {
          console.log('Could not open extension popup:', error);
        }
        return;
      }
      const includeTranscript = !tabContainer._hasTranscriptBeenSent;
      const aiResponse = await getAIResponse(
        userMessage,
        videoTitle,
        videoDescription,
        geminiApiKey,
        includeTranscript ? transcriptText : "",
        tabContainer._conversationHistory
      );
      if (includeTranscript) {
        tabContainer._hasTranscriptBeenSent = true;
      }
      tabContainer._conversationHistory.push({
        role: "assistant",
        content: aiResponse
      });
      messagesContainer.removeChild(loadingIndicator);
      addMessage(aiResponse, 'ai');
    } catch (error) {
      console.error('AI Discussion error:', error);
      messagesContainer.removeChild(loadingIndicator);
      addMessage("Sorry, I couldn't process your request. Please try again.", 'ai');
    }
  }

  function addMessage(message, type, avatarSrc = null) {
    const messageElement = document.createElement('div');
    messageElement.className = `bt-message bt-${type}-message`;
    if (type === 'user') {
      messageElement.innerHTML = `
        <div class="bt-message-content">
          <div class="bt-message-text">${escapeHtml(message)}</div>
        </div>
        <div class="bt-message-avatar">
          <img src="${avatarSrc}" alt="User" class="bt-user-avatar">
        </div>
      `;
    } else {
      messageElement.innerHTML = `
        <div class="bt-message-avatar">
          <img src="${getExtensionURL('assets/ai_avatar.png')}" alt="AI Assistant" class="bt-ai-avatar">
        </div>
        <div class="bt-message-content">
          <div class="bt-message-text">${formatAIResponse(message)}</div>
        </div>
      `;
    }
    messagesContainer.appendChild(messageElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;")
      .replace(/\n/g, "<br>");
  }

  function formatAIResponse(text) {
    return text
      .replace(/\n/g, "<br>")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>");
  }

  async function sendPromptToGemini(prompt, apiKey, retryCount = 0, maxRetries = 3) {
    try {
      if (retryCount > 0) {
        statusMessage.textContent = `Mencoba ulang... (${retryCount}/${maxRetries})`;
        statusMessage.className = 'bt-status-message';
      }
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.9,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
            "thinkingConfig": {
              "thinkingBudget": 0,
            },
          }
        })
      });
      if (!response.ok) {
        if (retryCount < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
          return sendPromptToGemini(prompt, apiKey, retryCount + 1, maxRetries);
        }
        throw new Error('Failed after max retries');
      }
      return response.json();
    } catch (error) {
      if (retryCount < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
        return sendPromptToGemini(prompt, apiKey, retryCount + 1, maxRetries);
      }
      throw error;
    }
  }

  similarContentBtn.addEventListener('click', async () => {
    try {
      const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
      if (!geminiApiKey) {
        await showApiKeyAlert();
        return;
      }
      similarContentBtn.classList.add('loading');
      similarContentBtn.disabled = true;
      const originalContent = similarContentBtn.innerHTML;
      similarContentBtn.innerHTML = `
        <svg class="loading-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 3a9 9 0 0 1 9 9" />
        </svg>
        <span>Generating...</span>
      `;
      const titleElement = document.querySelector('#title h1 yt-formatted-string');
      const descriptionElement = document.querySelector('#description yt-formatted-string');
      const videoTitle = titleElement?.textContent?.trim() || '';
      const videoDescription = descriptionElement?.textContent?.trim() || '';
      if (!videoTitle) {
        statusMessage.textContent = '× Tidak dapat membaca judul video';
        statusMessage.className = 'bt-status-message error';
        setTimeout(() => {
          statusMessage.textContent = '';
        }, 3000);
        return;
      }
      const recommendationPrompt = `As a YouTube Content Strategist, suggest 5 video ideas based on this content:
      Video Title: "${videoTitle}"
      Video Description: "${videoDescription}"
      For each suggestion:
      1. Give me engaging title (max 60 chars) with casual language style
      2. Give an konsep of ​​what kind of video should be made based on this title (2-3 lines)
      3. Focus on similar topics but with unique angles
      4. Use the same language as the video Title
      Output Format:
      {
        "recommendations": [
          {
            "title": "Video title here",
            "description": "Video konsep here"
          }
        ]
      }`;
      const data = await sendPromptToGemini(recommendationPrompt, geminiApiKey);
      let cleanResponse = data.candidates[0].content.parts[0].text
        .replace(/```json\n|\n```/g, '')
        .replace(/,(\s*})/g, '$1');
      const recommendations = JSON.parse(cleanResponse);
      panelContent.innerHTML = '';
      recommendations.recommendations.forEach((item, index) => {
        const recommendationItem = document.createElement('div');
        recommendationItem.className = 'bt-recommendation-item';
        recommendationItem.innerHTML = `
          <div class="bt-recommendation-number">${index + 1}</div>
          <div class="bt-recommendation-content">
            <div class="bt-recommendation-title">${item.title}</div>
            <div class="bt-recommendation-description">${item.description}</div>
          </div>
        `;
        panelContent.appendChild(recommendationItem);
      });
      statusMessage.textContent = '✓ Sukses';
      statusMessage.className = 'bt-status-message success';
      setTimeout(() => {
        statusMessage.textContent = '';
      }, 3000);
      similarContentBtn.classList.remove('loading');
      similarContentBtn.disabled = false;
      similarContentBtn.innerHTML = originalContent;
    } catch (error) {
      statusMessage.textContent = '× Gagal, coba lagi!';
      statusMessage.className = 'bt-status-message error';
      setTimeout(() => {
        statusMessage.textContent = '';
      }, 3000);
      similarContentBtn.classList.remove('loading');
      similarContentBtn.disabled = false;
      similarContentBtn.innerHTML = originalContent;
    }
  });
}
var contentRecommendationObserver = new MutationObserver((mutations) => {
  if (window.location.pathname.includes('/watch')) {
    const secondaryInner = document.querySelector('#secondary-inner');
    if (secondaryInner && !document.querySelector('.bt-combined-tab-wrapper')) {
      setTimeout(() => {
        addCombinedTabContainer();
      }, 1000);
    }
  }
});
var aiDiscussionObserver = new MutationObserver(() => {

});
if (!window.observersInitialized) {
  replyButtonObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
  navigationObserver.observe(document.querySelector('body'), {
    childList: true,
    subtree: true
  });
  spamDetectionObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
  titleObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
  descriptionObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
  tagsObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
  playlistDescriptionObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
  publishButtonObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
  contentRecommendationObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
  aiDiscussionObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
  let lastUrl = location.href;
  new MutationObserver(() => {
    const url = location.href;
    if (url !== lastUrl) {
      lastUrl = url;

      if (typeof window.removeTranscriptHideStyle === 'function') {
        window.removeTranscriptHideStyle();
      }

      if (url.includes('/watch')) {
        const discussionMessages = document.querySelector('.bt-discussion-messages');
        const tabContainer = document.querySelector('.bt-combined-tab-wrapper');

        if (discussionMessages) {
          discussionMessages.innerHTML = `
            <div class="bt-message bt-ai-message">
              <div class="bt-message-avatar">
                <img src="${getExtensionURL('assets/ai_avatar.png')}" alt="AI Assistant" class="bt-ai-avatar">
              </div>
              <div class="bt-message-content">
                <div class="bt-message-text">Hi! saya CreatorAI Assistant. Apakah ada yang mau kamu tanyakan seputar video ini?</div>
              </div>
            </div>
          `;
        }

        if (tabContainer) {
          tabContainer._conversationHistory = [];
          tabContainer._hasTranscriptBeenSent = false;
          tabContainer._hasClickedTranscriptButton = false;

          const tabButtons = tabContainer.querySelectorAll('.bt-tab-button');
          const tabPanels = tabContainer.querySelectorAll('.bt-tab-panel');

          tabButtons.forEach(btn => btn.classList.remove('expanded'));
          tabPanels.forEach(panel => panel.classList.remove('active'));

          const similarContentPanel = tabContainer.querySelector('.bt-panel-content');
          if (similarContentPanel) {
            similarContentPanel.innerHTML = `
              <div class="bt-empty-state">
                <div class="bt-empty-message">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="background: #7d7d7d21; padding: 10px; border-radius: 20px; width: 20px; height: 20px;">
                    <path stroke="none" d="M0 0h24H0z" fill="none"/>
                    <path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2"/>
                    <path d="M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z"/>
                    <path d="M9 12h6"/>
                    <path d="M9 16h6"/>
                  </svg>
                  <span style="font-size:12px;">Klik tombol <b>Generate Similar Content</b> untuk melihat rekomendasi konten.</span>
                </div>
              </div>
            `;
          }

          const statusMessage = tabContainer.querySelector('.bt-status-message');
          if (statusMessage) {
            statusMessage.textContent = '';
            statusMessage.className = 'bt-status-message';
          }
        }

        cachedTranscript = {
          videoId: getCurrentVideoId(),
          text: ""
        };

        cachedSummary = {
          videoId: null,
          summary: ""
        };
      } else if (url.includes('/channel/')) {

        const urlObj = new URL(url);
        const currentPath = urlObj.pathname;
        const currentSearch = urlObj.search;

        const isMainDashboard = currentPath.includes('/channel/') &&
          (currentPath.endsWith('/') ||
            (currentPath.match(/\/channel\/[^\/]+$/) &&
              (currentSearch === '' || currentSearch.includes('view=analytics'))));

        if (isMainDashboard) {
          setTimeout(() => {
            if (!document.querySelector('.bt-dashboard-training-container')) {
              addDashboardTrainingContainer();
            }
          }, 2000);
        }
      }
    }
  }).observe(document, { subtree: true, childList: true });
  addVideoTrainingContainer();
  addDashboardTrainingContainer();
  addCombinedTabContainer();
  navigationObserver.previousUrl = window.location.href;
  window.observersInitialized = true;
}
checkSpamDetectorStatus();
setTimeout(() => {
  const replyButtons = document.querySelectorAll('ytcp-comment-button#reply-button');
  replyButtons.forEach(addAIReplyButton);
  const publicReplyButtons = document.querySelectorAll('ytd-button-renderer#reply-button-end');
  publicReplyButtons.forEach(addAIReplyPublicButton);
  addGenerateTitleButton();
  addGenerateDescriptionButton();
  addGenerateTagsButton();
  addGeneratePlaylistDescriptionButton();
  addTranslateButton();
  addCombinedTabContainer();

  const currentPath = window.location.pathname;
  const currentSearch = window.location.search;

  const isInitialMainDashboard = currentPath.includes('/channel/') &&
    (currentPath.endsWith('/') ||
      (currentPath.match(/\/channel\/[^\/]+$/) &&
        (currentSearch === '' || currentSearch.includes('view=analytics'))));

  if (isInitialMainDashboard) {
    setTimeout(() => {
      if (!document.querySelector('.bt-dashboard-training-container')) {
        addDashboardTrainingContainer();
      }
    }, 3000);
  }
}, 1000);
chrome.storage.onChanged.addListener((changes) => {
  if (changes.spamDetectorEnabled) {
    spamDetectorEnabled = changes.spamDetectorEnabled.newValue;
    if (!spamDetectorEnabled) {
      const existingAlert = document.querySelector('.spam-alert-tab');
      if (existingAlert) {
        existingAlert.remove();
      }
    }
  }
});
function initAIDiscussion(discussionContainer) {
  const discussionHeader = discussionContainer.querySelector('.bt-discussion-header');
  const discussionToggle = discussionContainer.querySelector('.bt-discussion-toggle');
  const panel = discussionContainer.querySelector('.bt-discussion-panel');
  const messagesContainer = discussionContainer.querySelector('.bt-discussion-messages');
  const inputField = discussionContainer.querySelector('.bt-discussion-input');
  const sendButton = discussionContainer.querySelector('.bt-discussion-send');
  let conversationHistory = [];
  let hasTranscriptBeenSent = false;
  let hasClickedTranscriptButton = false;
  discussionContainer._conversationHistory = [];
  discussionContainer._hasTranscriptBeenSent = false;
  discussionContainer._hasClickedTranscriptButton = false;
  discussionHeader.addEventListener('click', () => {
    togglePanel();
  });
  discussionToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePanel();
  });
  function togglePanel() {
    const isExpanded = panel.style.maxHeight;
    if (isExpanded) {
      panel.style.maxHeight = null;
      discussionToggle.classList.remove('expanded');
    } else {
      panel.style.maxHeight = panel.scrollHeight + "px";
      discussionToggle.classList.add('expanded');
      inputField.focus();
      const currentVideoId = getCurrentVideoId();
      const isNewVideo = currentVideoId !== cachedTranscript.videoId;
      if (isNewVideo || !discussionContainer._hasClickedTranscriptButton) {
        clickTranscriptButton();
        discussionContainer._hasClickedTranscriptButton = true;
      }
    }
  }
  function clickTranscriptButton() {
    setTimeout(async () => {
      try {
        const expandButton = document.querySelector('tp-yt-paper-button#expand:not([hidden])');
        if (expandButton) {
          expandButton.click();
          await new Promise(resolve => setTimeout(resolve, 500));
        }
        const hideStyle = document.createElement('style');
        hideStyle.textContent = `
        ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-searchable-transcript"] {
          opacity: 0 !important;
          pointer-events: none !important;
          position: fixed !important;
          z-index: -999 !important;
        }
      `;
        document.head.appendChild(hideStyle);
        let transcriptButton = Array.from(document.querySelectorAll('ytd-video-description-transcript-section-renderer button, button')).find(btn => {
          const label = (btn.getAttribute('aria-label') || '').toLowerCase();
          const text = (btn.textContent || '').trim().toLowerCase();
          return label.includes('transcript') || label.includes('transkrip') || text.includes('show transcript') || text.includes('tampilkan transkrip');
        });
        if (transcriptButton) {
          transcriptButton.click();
          await new Promise(resolve => setTimeout(resolve, 1500));
          const transcriptText = await extractTranscriptDirectly();
          const videoId = getCurrentVideoId();
          if (transcriptText && transcriptText.length > 0) {
            cachedTranscript = {
              videoId: videoId,
              text: transcriptText
            };
            console.log('[CreatorAI] Transcript cached', { videoId, length: transcriptText.length });
          } else {
            console.log("Failed to extract transcript");
          }
          const transcriptPanel = document.querySelector('ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-searchable-transcript"]');
          if (transcriptPanel) {
            const closeButton = Array.from(transcriptPanel.querySelectorAll('button'))
              .find(btn => btn.getAttribute('aria-label')?.toLowerCase().includes('tutup') ||
                btn.textContent.trim().toLowerCase().includes('tutup'));
            if (closeButton) closeButton.click();
          }
          setTimeout(() => {
            hideStyle.remove();
            if (typeof window.applyTranscriptHideStyle === 'function') {
              window.applyTranscriptHideStyle();
            }
          }, 500);
        }
      } catch (error) {
        console.error("Error handling transcript:", error);
      }
    }, 300);
  }
  async function extractTranscriptDirectly() {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      const segments = document.querySelectorAll('ytd-transcript-segment-renderer');
      if (!segments || segments.length === 0) {
        console.log("No transcript segments found");
        return "";
      }
      let transcriptText = "";
      segments.forEach(segment => {
        const timestampElement = segment.querySelector('.segment-timestamp');
        const textElement = segment.querySelector('.segment-text');
        if (textElement) {
          const timestamp = timestampElement ? timestampElement.textContent.trim() : "";
          const text = textElement.textContent.trim();
          if (text) {
            if (timestamp) {
              transcriptText += `[${timestamp}] ${text}\n`;
            } else {
              transcriptText += `${text}\n`;
            }
          }
        }
      });
      return transcriptText;
    } catch (error) {
      console.error("Error extracting transcript directly:", error);
      return "";
    }
  }
  sendButton.addEventListener('click', () => {
    sendMessage();
  });
  inputField.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });
  async function sendMessage() {
    const userMessage = inputField.value.trim();
    if (!userMessage) return;
    const userAvatar = document.querySelector('#avatar-btn img')?.src ||
      'https://yt3.ggpht.com/ytc/default_avatar.jpg';
    addMessage(userMessage, 'user', userAvatar);
    inputField.value = '';
    discussionContainer._conversationHistory.push({
      role: "user",
      content: userMessage
    });
    const loadingIndicator = document.createElement('div');
    loadingIndicator.className = 'bt-loading-indicator';
    loadingIndicator.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 3a9 9 0 0 1 9 9" />
      </svg>
      <span style="font-size:13px;">Thinking...</span>
    `;
    messagesContainer.appendChild(loadingIndicator);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    panel.style.maxHeight = panel.scrollHeight + "px";
    try {
      const titleElement = document.querySelector('#title h1 yt-formatted-string');
      const descriptionElement = document.querySelector('#description yt-formatted-string');
      const videoTitle = titleElement?.textContent?.trim() || '';
      const videoDescription = descriptionElement?.textContent?.trim() || '';
      const videoId = getCurrentVideoId();
      let transcriptText = "";
      if (videoId !== cachedTranscript.videoId) {
        transcriptText = await getVideoTranscript();
        cachedTranscript = {
          videoId: videoId,
          text: transcriptText
        };
      } else {
        transcriptText = cachedTranscript.text;
      }
      const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
      if (!geminiApiKey) {
        messagesContainer.removeChild(loadingIndicator);
        addMessage("Please set your Gemini API key in the extension settings first.", 'ai');
        try {
          await chrome.runtime.sendMessage({ action: 'openExtension' });
        } catch (error) {
          console.log('Could not open extension popup:', error);
        }
        return;
      }
      const includeTranscript = !discussionContainer._hasTranscriptBeenSent;
      const aiResponse = await getAIResponse(
        userMessage,
        videoTitle,
        videoDescription,
        geminiApiKey,
        includeTranscript ? transcriptText : "",
        discussionContainer._conversationHistory
      );
      if (includeTranscript) {
        discussionContainer._hasTranscriptBeenSent = true;
      }
      discussionContainer._conversationHistory.push({
        role: "assistant",
        content: aiResponse
      });
      messagesContainer.removeChild(loadingIndicator);
      addMessage(aiResponse, 'ai');
    } catch (error) {
      console.error('AI Discussion error:', error);
      messagesContainer.removeChild(loadingIndicator);
      addMessage("Sorry, I couldn't process your request. Please try again.", 'ai');
    }
  }
  function addMessage(message, type, avatarSrc = null) {
    const messageElement = document.createElement('div');
    messageElement.className = `bt-message bt-${type}-message`;
    if (type === 'user') {
      messageElement.innerHTML = `
        <div class="bt-message-content">
          <div class="bt-message-text">${escapeHtml(message)}</div>
        </div>
        <div class="bt-message-avatar">
          <img src="${avatarSrc}" alt="User" class="bt-user-avatar">
        </div>
      `;
    } else {
      messageElement.innerHTML = `
        <div class="bt-message-avatar">
          <img src="${getExtensionURL('assets/ai_avatar.png')}" alt="AI Assistant" class="bt-ai-avatar">
        </div>
        <div class="bt-message-content">
          <div class="bt-message-text">${formatAIResponse(message)}</div>
        </div>
      `;
    }
    messagesContainer.appendChild(messageElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    panel.style.maxHeight = panel.scrollHeight + "px";
  }
  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;")
      .replace(/\n/g, "<br>");
  }
  function formatAIResponse(text) {
    return text
      .replace(/\n/g, "<br>")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>");
  }
}
async function getAIResponse(userMessage, videoTitle, videoDescription, apiKey, transcriptText, conversationHistory = [], retryCount = 0, maxRetries = 3) {
  try {
    let isFirstMessage = conversationHistory.length <= 1;
    let promptText = "";
    if (isFirstMessage) {
      let transcriptContext = "";
      if (transcriptText) {
        const maxTranscriptLength = 12000;
        let trimmedTranscript = transcriptText.length > maxTranscriptLength ?
          transcriptText.substring(0, maxTranscriptLength) + "... [transcript truncated]" :
          transcriptText;
        transcriptContext = `\n\nVideo Transcript:\n${trimmedTranscript}`;
      }
      promptText = `You are a helpful AI assistant discussing content related to this YouTube video:
Video Title: "${videoTitle}"
Video Description: "${videoDescription}"${transcriptContext}
Please respond to the following message from the user:
${userMessage}
Requirements:
- Provide direct answers without restating the question
- Start immediately with relevant information or your answer
- Give helpful, informative responses related to the video topic when possible
- If the question is about specific parts of the video, refer to the transcript
- Be conversational and engaging
- Use the same language as the user's question
- Format important points with **bold text** if needed
- Never begin with phrases like "Certainly," "Sure," "Yes," "To answer your question," etc.`;
    } else {
      promptText = `You are a helpful AI assistant discussing a YouTube video titled "${videoTitle}".
You have already been provided with the video description and full transcript in the first message.
Please continue the conversation and respond to the user's latest message using your existing knowledge of the video.
Please respond to the following message from the user:
${userMessage}
Requirements:
- Provide direct answers without restating the question
- Start immediately with relevant information or your answer
- Give helpful, informative responses related to the video topic when possible
- If the question is about specific parts of the video, refer to the transcript you received earlier
- Be conversational and engaging
- Keep responses concise (max 1-2 paragraphs)
- Use the same language as the user's question
- Format important points with **bold text** if needed
- Never begin with phrases like "Certainly," "Sure," "Yes," "To answer your question," etc.`;
    }
    const contents = isFirstMessage ?
      [{ parts: [{ text: promptText }] }] :
      conversationHistory.slice(0, -1).map(msg => ({
        role: msg.role === "assistant" ? "model" : msg.role,
        parts: [{ text: msg.content }]
      })).concat([{
        role: "user",
        parts: [{ text: promptText }]
      }]);
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: contents,
        generationConfig: {
          temperature: 0.8,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
          "thinkingConfig": {
            "thinkingBudget": 0,
          },
        }
      })
    });
    if (!response.ok) {
      if (retryCount < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
        return getAIResponse(userMessage, videoTitle, videoDescription, apiKey, transcriptText, conversationHistory, retryCount + 1, maxRetries);
      }
      throw new Error('Failed after max retries');
    }
    const data = await response.json();
    return data.candidates[0].content.parts[0].text.trim();
  } catch (error) {
    if (retryCount < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
      return getAIResponse(userMessage, videoTitle, videoDescription, apiKey, transcriptText, conversationHistory, retryCount + 1, maxRetries);
    }
    throw error;
  }
}
async function getVideoTranscript() {
  try {
    let transcriptPanel = document.querySelector('ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-searchable-transcript"]');
    let transcriptIsVisible = transcriptPanel && transcriptPanel.hasAttribute('visibility') &&
      transcriptPanel.getAttribute('visibility') !== 'ENGAGEMENT_PANEL_VISIBILITY_HIDDEN';
    if (!transcriptIsVisible) {
      const moreActions = document.querySelector('ytd-menu-renderer yt-icon-button#button');
      if (moreActions) {
        moreActions.click();
        await new Promise(resolve => setTimeout(resolve, 300));
        const menuItems = document.querySelectorAll('ytd-menu-service-item-renderer');
        let transcriptButton;
        for (const item of menuItems) {
          const text = item.textContent.trim().toLowerCase();
          if (text.includes('transcript') || text.includes('transkrip')) {
            transcriptButton = item;
            break;
          }
        }
        if (transcriptButton) {
          transcriptButton.click();
          await new Promise(resolve => setTimeout(resolve, 1000));
        } else {
          document.body.click();
          return "";
        }
      }
    }
    const segments = document.querySelectorAll('ytd-transcript-segment-renderer');
    if (!segments.length) return "";
    let transcriptText = "";
    segments.forEach(segment => {
      const timestampElement = segment.querySelector('.segment-timestamp');
      const textElement = segment.querySelector('.segment-text');
      if (textElement) {
        const timestamp = timestampElement ? timestampElement.textContent.trim() : "";
        const text = textElement.textContent.trim();
        if (text) {
          if (timestamp) {
            transcriptText += `[${timestamp}] ${text}\n`;
          } else {
            transcriptText += `${text}\n`;
          }
        }
      }
    });
    if (!transcriptIsVisible) {
      const closeButton = document.querySelector('ytd-engagement-panel-title-header-renderer #close-button');
      if (closeButton) closeButton.click();
    }
    return transcriptText;
  } catch (error) {
    console.error("Error extracting transcript:", error);
    return "";
  }
}

function createOrGetSummaryModal() {
  let overlay = document.querySelector('.bt-summary-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'bt-summary-overlay';
    overlay.innerHTML = `
      <div class="bt-summary-dialog" role="dialog" aria-modal="true" aria-labelledby="bt-summary-title">
        <div class="bt-summary-header">
          <div class="bt-summary-header-content">
            <div class="bt-summary-icon">
              <img src="${chrome.runtime.getURL('assets/icon128.png')}" width="38" height="38" alt="Extension Icon">
            </div>
            <div class="bt-summary-title-section">
                <div class="bt-summary-title" id="bt-summary-title">Ringkasan Video</div>
                <div class="bt-summary-subtitle">Hasil ringkasan dibuat oleh AI, harap periksa kembali.</div>
            </div>
          </div>
          <button class="bt-summary-close" aria-label="Tutup">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div class="bt-summary-content">
          <div class="bt-video-info" style="display:none;">
            <div class="bt-video-thumbnail">
              <img class="bt-video-thumb-img" src="" alt="Video thumbnail">
              <div class="bt-video-duration"></div>
            </div>
            <div class="bt-video-details">
              <h3 class="bt-video-title"></h3>
              <div class="bt-video-meta">
                <div class="bt-video-channel"></div>
                <div class="bt-video-stats">
                  <span class="bt-video-date">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="3" y="4" width="18" height="15" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div class="bt-summary-loading">
            <div class="bt-loading-animation">
              <svg class="bt-spin" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 3a9 9 0 0 1 9 9"/>
              </svg>
            </div>
            <div class="bt-loading-text">
              <span class="bt-loading-title">Membuat ringkasan...</span>
              <span class="bt-loading-subtitle">Menganalisa konten & membuat ringkasan</span>
            </div>
          </div>
          <div class="bt-summary-result" style="display:none;">
            <div class="bt-summary-content-header">
              <button class="bt-copy-button" aria-label="Copy ringkasan" title="Copy ringkasan">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
              </button>
            </div>
            <div class="bt-summary-main-content"></div>
          </div>
          <div class="bt-summary-error" style="display:none;">
            <div class="bt-error-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
            </div>
            <div class="bt-error-content">
              <div class="bt-error-title">Gagal meringkas video</div>
              <div class="bt-error-message">Terjadi kesalahan saat memproses video. Silakan coba lagi.</div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const closeBtn = overlay.querySelector('.bt-summary-close');
    closeBtn.addEventListener('click', closeSummaryModal);

    const copyBtn = overlay.querySelector('.bt-copy-button');
    copyBtn.addEventListener('click', copySummaryContent);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeSummaryModal();
      }
    });
  }
  return overlay;
}

function openSummaryModal() {
  const overlay = createOrGetSummaryModal();
  const loading = overlay.querySelector('.bt-summary-loading');
  const result = overlay.querySelector('.bt-summary-result');
  const errorBox = overlay.querySelector('.bt-summary-error');
  const videoInfo = overlay.querySelector('.bt-video-info');
  const videoId = getCurrentVideoId();

  populateVideoInfo(overlay);

  if (cachedSummary.videoId === videoId && cachedSummary.summary) {
    loading.style.display = 'none';
    const mainContent = result.querySelector('.bt-summary-main-content');
    if (mainContent) {
      mainContent.innerHTML = cachedSummary.summary;
    }
    result.style.display = 'block';
    errorBox.style.display = 'none';
    videoInfo.style.display = 'flex';
    overlay.classList.add('open');
    return;
  }

  loading.style.display = 'flex';
  result.style.display = 'none';
  const mainContent = result.querySelector('.bt-summary-main-content');
  if (mainContent) {
    mainContent.innerHTML = '';
  }
  errorBox.style.display = 'none';
  videoInfo.style.display = 'flex';

  overlay.classList.add('open');

  summarizeVideo(overlay).catch(() => {
    loading.style.display = 'none';
    errorBox.style.display = 'flex';
    videoInfo.style.display = 'none';
  });
}

function closeSummaryModal() {
  const overlay = document.querySelector('.bt-summary-overlay');
  if (overlay) {
    overlay.classList.remove('open');
  }
}

function populateVideoInfo(overlay) {
  try {

    const titleElement = document.querySelector('#title h1 yt-formatted-string');
    const channelElement = document.querySelector('#owner #channel-name a');
    const dateElement = document.querySelector('#info-strings yt-formatted-string');
    const thumbnailElement = document.querySelector('video');

    const videoTitle = overlay.querySelector('.bt-video-title');
    const videoChannel = overlay.querySelector('.bt-video-channel');
    const videoDate = overlay.querySelector('.bt-video-date');
    const videoThumb = overlay.querySelector('.bt-video-thumb-img');
    const videoDuration = overlay.querySelector('.bt-video-duration');

    if (titleElement && videoTitle) {
      videoTitle.textContent = titleElement.textContent.trim();
    }

    if (channelElement && videoChannel) {
      videoChannel.textContent = channelElement.textContent.trim();
    }

    if (dateElement && videoDate) {
      const dateText = dateElement.textContent.trim();
      const svgIcon = videoDate.querySelector('svg');
      videoDate.innerHTML = '';
      if (svgIcon) {
        videoDate.appendChild(svgIcon);
      }
      const textSpan = document.createElement('span');
      textSpan.textContent = dateText;
      videoDate.appendChild(textSpan);
    }

    const videoId = getCurrentVideoId();
    if (videoId && videoThumb) {
      videoThumb.src = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
    }

    if (thumbnailElement && videoDuration) {
      const duration = thumbnailElement.duration;
      if (duration && !isNaN(duration)) {
        const minutes = Math.floor(duration / 60);
        const seconds = Math.floor(duration % 60);
        videoDuration.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      } else {
        const durationElement = document.querySelector('.ytp-time-duration');
        if (durationElement) {
          videoDuration.textContent = durationElement.textContent.trim();
        }
      }
    }
  } catch (error) {
    console.error('[CreatorAI] Error populating video info:', error);
  }
}

function addSummarizeButton() {
  try {
    if (!window.location.pathname.includes('/watch')) return;

    const topButtons = document.querySelector('#top-row #actions #actions-inner #menu #top-level-buttons-computed');
    if (!topButtons) return;

    if (document.querySelector('.bt-summarize-button')) return;

    const btn = document.createElement('button');
    btn.className = 'bt-summarize-button';
    btn.type = 'button';
    btn.innerHTML = `
      <img src="${chrome.runtime.getURL('assets/icon48.png')}" alt="icon" class="bt-summarize-icon" width="16" height="16">
      <span>Ringkas</span>
    `;

    const segmented = topButtons.querySelector('segmented-like-dislike-button-view-model, .ytSegmentedLikeDislikeButtonViewModelHost');
    if (segmented) {
      topButtons.insertBefore(btn, segmented);
    } else {
      topButtons.insertBefore(btn, topButtons.firstChild);
    }

    btn.addEventListener('click', openSummaryModal);
  } catch (e) {
    console.error('[CreatorAI] Failed to inject Ringkas Video button:', e);
  }
}

function formatSummaryResponse(text) {
  if (!text) return '';

  const lines = text.split('\n');
  let html = '';
  let inOrderedList = false;
  let inUnorderedList = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line.length === 0) {
      if (inOrderedList) {
        html += '</ol>';
        inOrderedList = false;
      }
      if (inUnorderedList) {
        html += '</ul>';
        inUnorderedList = false;
      }
      continue;
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      if (inOrderedList) {
        html += '</ol>';
        inOrderedList = false;
      }
      if (inUnorderedList) {
        html += '</ul>';
        inUnorderedList = false;
      }

      const level = headingMatch[1].length;
      const headingText = headingMatch[2]
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');
      html += `<h${level} class="bt-summary-heading">${headingText}</h${level}>`;
      continue;
    }

    const numberedMatch = line.match(/^(\d+)\.\s+(.+)$/);
    if (numberedMatch) {
      if (inUnorderedList) {
        html += '</ul>';
        inUnorderedList = false;
      }
      if (!inOrderedList) {
        html += '<ol class="bt-summary-list">';
        inOrderedList = true;
      }
      const content = numberedMatch[2]
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');
      html += `<li>${content}</li>`;
      continue;
    }

    const bulletMatch = line.match(/^[*\-•]\s+(.+)$/);
    if (bulletMatch) {
      if (inOrderedList) {
        html += '</ol>';
        inOrderedList = false;
      }
      if (!inUnorderedList) {
        html += '<ul class="bt-summary-list">';
        inUnorderedList = true;
      }
      const content = bulletMatch[1]
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');
      html += `<li>${content}</li>`;
      continue;
    }

    if (inOrderedList) {
      html += '</ol>';
      inOrderedList = false;
    }
    if (inUnorderedList) {
      html += '</ul>';
      inUnorderedList = false;
    }

    const content = line
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>');
    html += `<p>${content}</p>`;
  }

  if (inOrderedList) html += '</ol>';
  if (inUnorderedList) html += '</ul>';

  return html;
}

async function sendSummaryPromptToGemini(prompt, apiKey, retryCount = 0, maxRetries = 3) {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          role: 'user',
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
          "thinkingConfig": { "thinkingBudget": 0 }
        }
      })
    });
    if (!response.ok) {
      if (retryCount < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
        return sendSummaryPromptToGemini(prompt, apiKey, retryCount + 1, maxRetries);
      }
      throw new Error('Failed after max retries');
    }
    return response.json();
  } catch (error) {
    if (retryCount < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
      return sendSummaryPromptToGemini(prompt, apiKey, retryCount + 1, maxRetries);
    }
    throw error;
  }
}

async function fetchTranscriptWithAutoClick() {
  try {
    const expandButton = document.querySelector('tp-yt-paper-button#expand:not([hidden])');
    if (expandButton) {
      expandButton.click();
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    const hideStyle = document.createElement('style');
    hideStyle.className = 'bt-transcript-hide-temp';
    hideStyle.textContent = `
      ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-searchable-transcript"] {
        opacity: 0 !important;
        pointer-events: none !important;
        position: fixed !important;
        z-index: -999 !important;
      }
    `;
    document.head.appendChild(hideStyle);

    let transcriptButton = Array.from(document.querySelectorAll('ytd-video-description-transcript-section-renderer button, button')).find(btn => {
      const label = (btn.getAttribute('aria-label') || '').toLowerCase();
      const text = (btn.textContent || '').trim().toLowerCase();
      return label.includes('transcript') || label.includes('transkrip') ||
        text.includes('show transcript') || text.includes('tampilkan transkrip');
    });

    if (!transcriptButton) {
      transcriptButton =
        document.querySelector('ytd-video-description-transcript-section-renderer #primary-button ytd-button-renderer button[aria-label*="transcript" i], ytd-video-description-transcript-section-renderer #primary-button ytd-button-renderer button[aria-label*="transkrip" i]') ||
        Array.from(document.querySelectorAll('ytd-video-description-transcript-section-renderer button')).find(function (btn) {
          const label = (btn.getAttribute('aria-label') || '').toLowerCase();
          const text = (btn.textContent || '').trim().toLowerCase();
          return label.includes('transcript') || label.includes('transkrip') ||
            text.includes('show transcript') || text.includes('tampilkan transkrip');
        }) ||
        Array.from(document.querySelectorAll('button')).find(function (btn) {
          const label = (btn.getAttribute('aria-label') || '').toLowerCase();
          const text = (btn.textContent || '').trim().toLowerCase();
          return label.includes('transcript') || label.includes('transkrip') ||
            text.includes('show transcript') || text.includes('tampilkan transkrip');
        }) || null;
    }

    if (transcriptButton) {
      transcriptButton.click();
      await new Promise(resolve => setTimeout(resolve, 1500));

      const transcriptText = await extractTranscriptDirectlySummary();

      const transcriptPanel = document.querySelector('ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-searchable-transcript"]');
      if (transcriptPanel) {
        const closeButton = Array.from(transcriptPanel.querySelectorAll('button'))
          .find(btn => btn.getAttribute('aria-label')?.toLowerCase().includes('tutup') ||
            btn.textContent.trim().toLowerCase().includes('tutup'));
        if (closeButton) closeButton.click();
      }

      setTimeout(() => {
        hideStyle.remove();
        if (typeof window.applyTranscriptHideStyle === 'function') {
          window.applyTranscriptHideStyle();
        }
      }, 500);

      return transcriptText;
    } else {
      hideStyle.remove();
      console.log('[CreatorAI] Transcript button not found');
      return '';
    }
  } catch (error) {
    console.error('[CreatorAI] Error fetching transcript with auto-click:', error);
    const hideStyle = document.querySelector('.bt-transcript-hide-temp');
    if (hideStyle) hideStyle.remove();
    return '';
  }
}

async function extractTranscriptDirectlySummary() {
  try {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const segments = document.querySelectorAll('ytd-transcript-segment-renderer');
    if (!segments || segments.length === 0) {
      console.log('[CreatorAI] No transcript segments found');
      return '';
    }

    let transcriptText = '';
    segments.forEach(segment => {
      const timestampElement = segment.querySelector('.segment-timestamp');
      const textElement = segment.querySelector('.segment-text');
      if (textElement) {
        const timestamp = timestampElement ? timestampElement.textContent.trim() : '';
        const text = textElement.textContent.trim();
        if (text) {
          if (timestamp) {
            transcriptText += `[${timestamp}] ${text}\n`;
          } else {
            transcriptText += `${text}\n`;
          }
        }
      }
    });
    return transcriptText;
  } catch (error) {
    console.error('[CreatorAI] Error extracting transcript directly:', error);
    return '';
  }
}

async function summarizeVideo(overlay) {
  const loading = overlay.querySelector('.bt-summary-loading');
  const result = overlay.querySelector('.bt-summary-result');
  const errorBox = overlay.querySelector('.bt-summary-error');

  try {
    const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
    if (!geminiApiKey) {
      showApiKeyAlert();
      loading.style.display = 'none';
      result.style.display = 'none';
      errorBox.style.display = 'flex';
      const errorMessage = errorBox.querySelector('.bt-error-message');
      if (errorMessage) {
        errorMessage.textContent = 'API key Gemini belum diatur. Silakan atur di pengaturan ekstensi.';
      }
      return;
    }

    const titleElement = document.querySelector('#title h1 yt-formatted-string');
    const descriptionElement = document.querySelector('#description yt-formatted-string');
    const videoTitle = titleElement?.textContent?.trim() || '';
    const videoDescription = descriptionElement?.textContent?.trim() || '';
    const videoId = getCurrentVideoId();

    let transcriptText = '';
    if (cachedTranscript.videoId === videoId && cachedTranscript.text) {
      transcriptText = cachedTranscript.text;
      console.log('[CreatorAI] Using cached transcript for summary', { videoId, length: transcriptText.length });
    } else {
      transcriptText = await fetchTranscriptWithAutoClick();
      if (transcriptText && transcriptText.length > 0) {
        cachedTranscript = { videoId, text: transcriptText };
      } else {
        console.log('[CreatorAI] Transcript unavailable for summary');
      }
    }

    const maxTranscript = 15000;
    const trimmedTranscript = transcriptText
      ? (transcriptText.length > maxTranscript ? transcriptText.slice(0, maxTranscript) + '\n...[transkrip terpotong]' : transcriptText)
      : '';

    const prompt = `Ringkas konten video berikut agar terstruktur dan mudah dipahami.

Data:
- Judul: "${videoTitle}"
- Deskripsi: "${videoDescription}"
- Transkrip:
"""
${trimmedTranscript}
"""

Output:
Tampilkan ringkasan dengan struktur:
1. Ringkasan Singkat (2-3 kalimat)
2. Poin Utama (bullet list 5–10 butir)
3. Insight / Tips Penting (bullet list 3–5)
4. Kesimpulan (1 paragraf)

Ketentuan:
- Gunakan bahasa yang sama dengan mayoritas pada judul/deskripsi/transkrip.
- Jangan sertakan preface, disclaimer, atau penjelasan teknis.
- Format ringkasan agar mudah dibaca pengguna.`;

    const data = await sendSummaryPromptToGemini(prompt, geminiApiKey);
    const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';

    if (!aiText) {
      throw new Error('Empty AI response');
    }

    const html = formatSummaryResponse(aiText);
    const mainContent = result.querySelector('.bt-summary-main-content');
    if (mainContent) {
      mainContent.innerHTML = html;
    }



    result.style.display = 'block';
    loading.style.display = 'none';
    errorBox.style.display = 'none';

    cachedSummary = { videoId, summary: html };

  } catch (error) {
    console.error('[CreatorAI] Summary error:', error);
    loading.style.display = 'none';
    result.style.display = 'none';
    errorBox.style.display = 'flex';

    const errorMessage = errorBox.querySelector('.bt-error-message');
    if (errorMessage) {
      if (error.message === 'API key belum diatur') {
        errorMessage.textContent = 'API key Gemini belum diatur. Silakan atur di pengaturan ekstensi.';
      } else {
        errorMessage.textContent = 'Terjadi kesalahan saat memproses video. Silakan coba lagi.';
      }
    }
  }
}

(function initSummaryButtonObserver() {
  try {
    const observer = new MutationObserver(() => {
      if (!window.location.pathname.includes('/watch')) return;
      const topButtons = document.querySelector('#top-row #actions #actions-inner #menu #top-level-buttons-computed');
      if (topButtons && !document.querySelector('.bt-summarize-button')) {
        addSummarizeButton();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    setTimeout(addSummarizeButton, 1200);

    let lastUrlForSummary = location.href;
    new MutationObserver(() => {
      const url = location.href;
      if (url !== lastUrlForSummary) {
        lastUrlForSummary = url;
        closeSummaryModal();
        if (typeof window.removeTranscriptHideStyle === 'function') {
          window.removeTranscriptHideStyle();
        }
      }
    }).observe(document, { subtree: true, childList: true });
  } catch (e) {
    console.error('[CreatorAI] Failed to init summary button observer:', e);
  }
})();

function copySummaryContent() {
  try {
    const overlay = document.querySelector('.bt-summary-overlay');
    if (!overlay) return;

    const mainContent = overlay.querySelector('.bt-summary-main-content');
    if (!mainContent) return;

    let textContent = '';

    const walker = document.createTreeWalker(
      mainContent,
      NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
      {
        acceptNode: function (node) {
          if (node.nodeType === Node.TEXT_NODE) {
            return NodeFilter.FILTER_ACCEPT;
          }
          if (node.nodeType === Node.ELEMENT_NODE) {
            const tagName = node.tagName.toLowerCase();
            if (tagName === 'p' || tagName === 'br' || tagName === 'li' || tagName === 'ol' || tagName === 'ul') {
              return NodeFilter.FILTER_ACCEPT;
            }
          }
          return NodeFilter.FILTER_REJECT;
        }
      }
    );

    let node;
    let listCounter = 0;
    let inOrderedList = false;

    while (node = walker.nextNode()) {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent.trim();
        if (text) {
          textContent += text;
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const tagName = node.tagName.toLowerCase();
        if (tagName === 'p') {
          textContent += '\n\n';
          inOrderedList = false;
          listCounter = 0;
        } else if (tagName === 'br') {
          textContent += '\n';
        } else if (tagName === 'ol') {
          inOrderedList = true;
          listCounter = 0;
          textContent += '\n';
        } else if (tagName === 'ul') {
          inOrderedList = false;
          textContent += '\n';
        } else if (tagName === 'li') {
          if (inOrderedList) {
            listCounter++;
            textContent += `\n${listCounter}. `;
          } else {
            textContent += '\n• ';
          }
        }
      }
    }

    textContent = textContent.trim().replace(/\n{3,}/g, '\n\n');

    navigator.clipboard.writeText(textContent).then(() => {
      const copyBtn = overlay.querySelector('.bt-copy-button');
      const originalHTML = copyBtn.innerHTML;

      copyBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20,6 9,17 4,12"></polyline>
        </svg>
      `;
      copyBtn.style.color = '#22c55e';

      setTimeout(() => {
        copyBtn.innerHTML = originalHTML;
        copyBtn.style.color = '';
      }, 2000);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
      const textArea = document.createElement('textarea');
      textArea.value = textContent;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    });
  } catch (error) {
    console.error('Error copying summary content:', error);
  }
}

function addEpidemicsoundMenu() {
  if (document.querySelector('#epidemicsound-menu-item')) {
    return;
  }

  const mainMenu = document.querySelector('#main-menu');
  if (!mainMenu) {
    return;
  }

  const menuItem = document.createElement('li');
  menuItem.id = 'epidemicsound-menu-item';
  menuItem.className = 'epidemicsound-link-mounter style-scope ytcp-navigation-drawer';

  menuItem.innerHTML = `
    <ytcp-ve class="style-scope ytcp-navigation-drawer" role="none">
      <a class="menu-item-link style-scope ytcp-navigation-drawer" href="https://www.epidemicsound.com/referral/yjb1qa" target="_blank" title="Epidemicsound">
        <tp-yt-paper-icon-item class="style-scope ytcp-navigation-drawer" style-target="host" role="option" tabindex="0" aria-disabled="false">
          <div id="contentIcon" class="content-icon style-scope tp-yt-paper-icon-item"></div>
          <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 16 16" style="margin-left:-100px; fill: #0d0d0d;"><g><path d="M12 13c0 1.105-1.12 2-2.5 2S7 14.105 7 13s1.12-2 2.5-2s2.5.895 2.5 2z"/><path fill-rule="evenodd" d="M12 3v10h-1V3h1z"/><path d="M11 2.82a1 1 0 0 1 .804-.98l3-.6A1 1 0 0 1 16 2.22V4l-5 1V2.82z"/><path fill-rule="evenodd" d="M0 11.5a.5.5 0 0 1 .5-.5H4a.5.5 0 0 1 0 1H.5a.5.5 0 0 1-.5-.5zm0-4A.5.5 0 0 1 .5 7H8a.5.5 0 0 1 0 1H.5a.5.5 0 0 1-.5-.5zm0-4A.5.5 0 0 1 .5 3H8a.5.5 0 0 1 0 1H.5a.5.5 0 0 1-.5-.5z"/></g></svg>
          <div class="nav-item-text style-scope ytcp-navigation-drawer" style="margin-left: 25px;">
            Epidemicsound
          </div>
        </tp-yt-paper-icon-item>
      </a>
    </ytcp-ve>
  `;

  mainMenu.appendChild(menuItem);
}

(function initEpidemicsoundMenu() {
  try {
    const observer = new MutationObserver(() => {
      if (window.location.hostname === 'studio.youtube.com') {
        const mainMenu = document.querySelector('#main-menu');
        if (mainMenu && !document.querySelector('#epidemicsound-menu-item')) {
          addEpidemicsoundMenu();
        }
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    setTimeout(() => {
      if (window.location.hostname === 'studio.youtube.com') {
        addEpidemicsoundMenu();
      }
    }, 2000);

  } catch (error) {
    console.error('[CreatorAI] Error initializing Epidemicsound menu:', error);
  }
})();

// Initialize modules - they are now loaded via manifest.json
if (window.location.hostname === 'studio.youtube.com') {
  setTimeout(() => {
    try {
      console.log('🚀 [CreatorAI] Initializing Studio modules...');

      if (typeof window.PerformanceDashboard !== 'undefined') {
        const dashboard = new window.PerformanceDashboard(window.GeminiAPIClient ? new window.GeminiAPIClient() : null);
        dashboard.init();
        console.log('📊 [CreatorAI] Performance Dashboard initialized');
      }

      if (typeof window.SEOAnalyzer !== 'undefined') {
        const seoAnalyzer = new window.SEOAnalyzer();
        seoAnalyzer.init();
        console.log('🎯 [CreatorAI] SEO Analyzer initialized');
      }

      if (typeof window.ScriptGenerator !== 'undefined' && window.GeminiAPIClient) {
        const scriptGenerator = new window.ScriptGenerator(new window.GeminiAPIClient());
        scriptGenerator.init();
        console.log('📝 [CreatorAI] Script Generator initialized');
      }

      if (typeof window.ThumbnailAnalyzer !== 'undefined' && window.GeminiAPIClient) {
        const thumbnailAnalyzer = new window.ThumbnailAnalyzer(new window.GeminiAPIClient());
        thumbnailAnalyzer.init();
        console.log('🎨 [CreatorAI] Thumbnail Analyzer initialized');
      }

      if (typeof window.ThumbnailGenerator !== 'undefined' && window.GeminiAPIClient) {
        const thumbnailGenerator = new window.ThumbnailGenerator(new window.GeminiAPIClient());
        thumbnailGenerator.init();
        console.log('🖼️ [CreatorAI] Thumbnail Generator initialized');
      }

      if (typeof window.ContentRepurposer !== 'undefined' && window.GeminiAPIClient) {
        const contentRepurposer = new window.ContentRepurposer(new window.GeminiAPIClient());
        contentRepurposer.init();
        console.log('📱 [CreatorAI] Content Repurposer initialized');
      }

      console.log('🎉 [CreatorAI] All Studio modules initialized!');
    } catch (error) {
      console.error('❌ [CreatorAI] Module initialization error:', error);
    }
  }, 2000);
}

// Initialize public YouTube modules with unified panel
if (window.location.hostname.includes('youtube.com') && !window.location.hostname.includes('studio')) {
  setTimeout(() => {
    try {
      console.log('🚀 [CreatorAI] Initializing public YouTube panel...');

      // Create unified panel
      if (typeof window.PublicYouTubePanel !== 'undefined') {
        const panel = new window.PublicYouTubePanel();
        panel.init();

        // Store panel globally
        window.creatorAIPanel = panel;

        // Helper function to scrape video stats
        const scrapeVideoStats = () => {
          const stats = {};
          const viewsEl = document.querySelector('ytd-video-view-count-renderer .view-count');
          const likeBtn = document.querySelector('like-button-view-model button[aria-label*="like"]');
          const subsEl = document.querySelector('#owner-sub-count');

          stats.views = viewsEl?.textContent?.trim() || 'N/A';
          stats.likes = likeBtn?.getAttribute('aria-label')?.match(/[\d,]+/)?.[0] || 'N/A';
          stats.subs = subsEl?.textContent?.trim() || 'N/A';

          return stats;
        };

        // Add Video Statistics section with real data
        setTimeout(() => {
          const stats = scrapeVideoStats();
          const statsHTML = `
            <div class="cai-stat-grid">
              <div class="cai-stat-item">
                <div class="cai-stat-label">VIEWS</div>
                <div class="cai-stat-value">${stats.views}</div>
              </div>
              <div class="cai-stat-item">
                <div class="cai-stat-label">LIKES</div>
                <div class="cai-stat-value">${stats.likes}</div>
              </div>
              <div class="cai-stat-item">
                <div class="cai-stat-label">SUBSCRIBERS</div>
                <div class="cai-stat-value">${stats.subs}</div>
              </div>
            </div>
          `;

          panel.addSection('stats', 'Video Statistics', '📊', statsHTML, { collapsed: false });
        }, 1000);

        // Add Quality Score section
        const scoreHTML = `
          <div class="cai-score-badge">
            <div class="cai-score-circle">
              <span class="cai-score-value">8.5</span>
              <span class="cai-score-max">/10</span>
            </div>
            <div class="cai-score-label">Good Quality</div>
          </div>
          <div class="cai-score-breakdown">
            <div class="cai-score-bar">
              <span>Content</span>
              <div class="cai-bar"><div style="width: 85%"></div></div>
              <span>8.5</span>
            </div>
            <div class="cai-score-bar">
              <span>SEO</span>
              <div class="cai-bar"><div style="width: 70%"></div></div>
              <span>7.0</span>
            </div>
            <div class="cai-score-bar">
              <span>Engagement</span>
              <div class="cai-bar"><div style="width: 90%"></div></div>
              <span>9.0</span>
            </div>
          </div>
        `;
        panel.addSection('score', 'Quality Score', '🏆', scoreHTML, { collapsed: true });

        // Add Shorts Optimizer section
        const shortsHTML = `
          < button class="cai-btn-primary" id = "cai-shorts-btn" >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
            </svg>
            Analyze for Shorts
          </button >
          <p style="margin-top: 12px; font-size: 13px; color: #9ca3af; text-align: center;">
            Find the best moments to create viral shorts
          </p>
        `;
        panel.addSection('shorts', 'Shorts Optimizer', '🎬', shortsHTML, { collapsed: true });

        // Add Smart Clips section
        const clipsHTML = `
          < button class="cai-btn-primary" id = "cai-clips-btn" >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
            Find Best Clips
          </button >
          <p style="margin-top: 12px; font-size: 13px; color: #9ca3af; text-align: center;">
            Extract engaging clips automatically
          </p>
        `;
        panel.addSection('clips', 'Smart Clips', '✂️', clipsHTML, { collapsed: true });

        // Add event listeners for buttons
        setTimeout(() => {
          const shortsBtn = document.getElementById('cai-shorts-btn');
          const clipsBtn = document.getElementById('cai-clips-btn');

          if (shortsBtn) {
            shortsBtn.addEventListener('click', () => {
              alert('🎬 Shorts Optimizer: Analyze this video for short-form content opportunities!');
            });
          }

          if (clipsBtn) {
            clipsBtn.addEventListener('click', () => {
              alert('✂️ Smart Clips: Find viral-worthy moments in this video!');
            });
          }
        }, 500);

        console.log('🎉 [CreatorAI] Public YouTube panel ready with', panel.sections.size, 'sections!');
      }

    } catch (error) {
      console.error('❌ [CreatorAI] Panel error:', error);
    }
  }, 2000);
}

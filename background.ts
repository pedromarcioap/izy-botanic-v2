import { SessionState } from './types';
// Background Service Worker

const OFFSCREEN_DOCUMENT_PATH = 'offscreen.html';

// --- Offscreen Document Management (Audio) ---
// A global promise to avoid race conditions when creating the document.
let creating;

async function hasOffscreenDocument() {
  if (typeof clients === 'undefined') return false;
  const matchedClients = await clients.matchAll();
  for (const client of matchedClients) {
    if (client.url.endsWith(OFFSCREEN_DOCUMENT_PATH)) {
      return true;
    }
  }
  return false;
}

function sendMessageToOffscreen(message) {
    chrome.runtime.sendMessage(message).catch(err => {
        if (err.message.includes('Could not establish connection')) {
            console.info(`Offscreen document not ready for message: ${message.type}`);
        } else {
            console.warn(`Error sending message to offscreen document:`, err);
        }
    });
}

async function setupOffscreenDocument(path) {
  if (await hasOffscreenDocument()) {
    return;
  }
  if (creating) {
    await creating;
  } else {
    creating = chrome.offscreen.createDocument({
      url: path,
      reasons: ['AUDIO_PLAYBACK'],
      justification: 'Playing focus music and notification sounds',
    });
    try {
        await creating;
    } finally {
        creating = null;
    }
  }
}

async function closeOffscreenDocument() {
  if (!(await hasOffscreenDocument())) {
    return;
  }
  await chrome.offscreen.closeDocument();
}

// --- Message Handling ---
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  const handleMessage = async () => {
    if (!msg || !msg.action) return;

    try {
      switch (msg.action) {
        case 'START_MUSIC':
          await setupOffscreenDocument(OFFSCREEN_DOCUMENT_PATH);
          sendMessageToOffscreen({ target: 'offscreen', type: 'PLAY_MUSIC', url: msg.url, volume: msg.volume });
          break;
        case 'STOP_MUSIC':
          sendMessageToOffscreen({ target: 'offscreen', type: 'STOP_MUSIC' });
          break;
        case 'UPDATE_VOLUME':
          sendMessageToOffscreen({ target: 'offscreen', type: 'UPDATE_VOLUME', volume: msg.volume });
          break;
        case 'PLAY_SFX':
          await setupOffscreenDocument(OFFSCREEN_DOCUMENT_PATH);
          sendMessageToOffscreen({ target: 'offscreen', type: 'PLAY_SFX', url: msg.url });
          break;
        case 'CLOSE_OFFSCREEN':
          await closeOffscreenDocument();
          break;
        case 'PLAY_BREAK_SOUND':
          await setupOffscreenDocument(OFFSCREEN_DOCUMENT_PATH);
          sendMessageToOffscreen({ target: 'offscreen', type: 'PLAY_SFX', url: 'https://cdn.freesound.org/previews/339/339816_5121236-lq.mp3' });
          break;
      }
    } catch (err) {
      console.warn("Background message handler error:", err);
    }
  };

  handleMessage();
  return true;
});

// --- Alarms & Notifications ---
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== 'focusTimer') return;

  try {
    const result = await chrome.storage.local.get(['activeSession', 'settings']);
    const { activeSession: session, settings = {} } = result;

    if (session) {
      const titleFocus = settings.notificationTitleFocus || "Ciclo Concluído!";
      const titleBreak = settings.notificationTitleBreak || "Hora de Voltar!";
      const soundId = settings.notificationSound || 'bell';

      sendMessageToOffscreen({ target: 'offscreen', type: 'STOP_MUSIC' });

      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon.png',
        title: 'Izy Focus',
        message: session.state === SessionState.FOCUS ? titleFocus : titleBreak,
        priority: 2
      });

      if (soundId !== 'none') {
        const SOUND_URLS = {
          'bell': 'https://cdn.freesound.org/previews/339/339816_5121236-lq.mp3',
          'chime': 'https://cdn.freesound.org/previews/352/352651_4019029-lq.mp3',
          'success': 'https://cdn.freesound.org/previews/270/270404_5123851-lq.mp3'
        };
        const url = SOUND_URLS[soundId];
        if (url) {
          await setupOffscreenDocument(OFFSCREEN_DOCUMENT_PATH);
          sendMessageToOffscreen({ target: 'offscreen', type: 'PLAY_SFX', url: url });
        }
      }
    }
  } catch (err) {
    console.warn("Error in alarm handler:", err);
  }
});
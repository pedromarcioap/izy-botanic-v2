import { SessionState } from './types';
// content.ts
console.log("Izy Focus content script loaded.");

function blockAccess() {
  document.body.innerHTML = `
    <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100vh; background-color: #111827; color: #e5e7eb; font-family: sans-serif;">
      <h1 style="font-size: 2.25rem; font-weight: bold;">Site Bloqueado</h1>
      <p style="font-size: 1.25rem;">Mantenha o foco! Você está em uma sessão de trabalho.</p>
    </div>
  `;
}

chrome.storage.local.get(['activeSession', 'blockLists'], (result) => {
  const { activeSession, blockLists } = result;
  if (activeSession && activeSession.state === SessionState.FOCUS) {
    const currentBlockList = blockLists.find(list => list.id === activeSession.list.blockListId);
    if (currentBlockList) {
      const currentSite = window.location.hostname;
      const isBlocked = currentBlockList.sites.some(site => currentSite.includes(site));
      if ((currentBlockList.type === 'block' && isBlocked) || (currentBlockList.type === 'allow' && !isBlocked)) {
        blockAccess();
      }
    }
  }
});

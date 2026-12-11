import { state } from './state.js';
import { getInbox, getChatHistory, sendMessage } from '../api.js';
import { showToast } from '../utils.js';

let inboxList = null;
let messagesStream = null;
let chatHeader = null;
let activeAvatar = null;
let activeUsername = null;
let chatInput = null;
let chatSendBtn = null;

let currentChatUser = null;
let pollingInterval = null;

export function initChatControls() {
  inboxList = document.getElementById('chat-inbox-list');
  messagesStream = document.getElementById('chat-messages-stream');
  chatHeader = document.getElementById('chat-pane-header');
  activeAvatar = document.getElementById('chat-active-avatar');
  activeUsername = document.getElementById('chat-active-username');
  chatInput = document.getElementById('chat-message-input');
  chatSendBtn = document.getElementById('chat-send-btn');

  if (chatSendBtn && chatInput) {
    chatSendBtn.addEventListener('click', handleSend);
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleSend();
    });
  }
}

export async function loadInbox() {
  // Disabled per "Still in Progress" reversion
  if (inboxList) {
    inboxList.innerHTML = '<p style="padding: 1rem; color: var(--text-secondary); text-align: center;">Chat features are currently disabled.</p>';
  }
}

function renderInbox(inboxItems) {
  // Disabled
}

export async function openConversation(targetUser) {
  currentChatUser = targetUser;
  
  if (chatHeader) chatHeader.classList.remove('hidden');
  if (activeUsername) activeUsername.textContent = `@${targetUser}`;
  if (activeAvatar) activeAvatar.textContent = targetUser.substring(0, 2).toUpperCase();
  if (chatInput) {
    chatInput.disabled = true;
  }
  if (chatSendBtn) chatSendBtn.disabled = true;

  // Disabled fetching
}

async function fetchAndRenderMessages() {
  // Disabled
}

function renderMessages(messages) {
  // Disabled
}

async function handleSend() {
  showToast("Chat is currently in progress. Sorry!", "info");
}

export function startPolling() {
  // Disabled
}

export function stopPolling() {
  // Disabled
}

import { getThemePreference, saveThemePreference } from './api.js';

function getCookieValue(name) {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : '';
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

// Sync theme setup to run as early as possible
setTheme(getCookieValue('rummage_theme') || 'light');

async function syncThemeFromServer() {
  try {
    const result = await getThemePreference();
    if (result && result.theme) {
      setTheme(result.theme);
    }
  } catch {
    setTheme(getCookieValue('rummage_theme') || 'light');
  }
}

export const themeReady = syncThemeFromServer();

/**
 * Binds the theme toggle button to switch between light and dark themes
 * @param {string} buttonId - The ID of the theme toggle button element
 * @param {function} onToggleCallback - Optional callback run on theme toggle (e.g. for notifications)
 */
export function initThemeToggle(buttonId, onToggleCallback) {
  const toggleBtn = document.getElementById(buttonId);
  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    setTheme(newTheme);
    void saveThemePreference(newTheme).catch(() => {});
    
    if (onToggleCallback) {
      onToggleCallback(newTheme);
    }
  });
}

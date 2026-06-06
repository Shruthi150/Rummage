import { getThemePreference, saveThemePreference } from './api.js';

// Sync theme setup to run as early as possible
document.documentElement.setAttribute('data-theme', 'light');

async function syncThemeFromServer() {
  try {
    const result = await getThemePreference();
    if (result && result.theme) {
      document.documentElement.setAttribute('data-theme', result.theme);
    }
  } catch {
    document.documentElement.setAttribute('data-theme', 'light');
  }
}

void syncThemeFromServer();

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
    
    document.documentElement.setAttribute('data-theme', newTheme);
    void saveThemePreference(newTheme).catch(() => {});
    
    if (onToggleCallback) {
      onToggleCallback(newTheme);
    }
  });
}

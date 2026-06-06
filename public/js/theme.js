// Sync theme setup to run as early as possible
const savedTheme = localStorage.getItem('rummage_theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);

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
    localStorage.setItem('rummage_theme', newTheme);
    
    if (onToggleCallback) {
      onToggleCallback(newTheme);
    }
  });
}

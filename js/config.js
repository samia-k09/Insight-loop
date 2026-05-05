/**
 * InsightLoop — js/config.js
 * Single source of truth for all shared frontend configuration.
 * Import this file FIRST on every page before any page-specific JS.
 */

// ── App Config ──────────────────────────────────────────────────────────────
const CONFIG = {
  API_BASE:  'http://localhost:5000/api',
  TOKEN_KEY: 'insightloop_token',
  USER_KEY:  'insightloop_user',
  APP_NAME:  'InsightLoop',
};

// ── Token / Auth Helpers ─────────────────────────────────────────────────────
function getToken() {
  return localStorage.getItem(CONFIG.TOKEN_KEY);
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem(CONFIG.USER_KEY) || 'null');
  } catch {
    return null;
  }
}

function saveAuth(token, user) {
  localStorage.setItem(CONFIG.TOKEN_KEY, token);
  localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(user));
}

function clearAuth() {
  localStorage.removeItem(CONFIG.TOKEN_KEY);
  localStorage.removeItem(CONFIG.USER_KEY);
}

// ── Route Guard ──────────────────────────────────────────────────────────────
// Call at the very top of every protected page JS file.
function requireAuth() {
  if (!getToken()) {
    window.location.href = '/pages/login.html';
  }
}

// ── Universal Fetch Wrapper ──────────────────────────────────────────────────
/**
 * @param {string} endpoint  - e.g. '/auth/login'
 * @param {object} options   - standard fetch options (method, body, etc.)
 * @returns {Promise<any>}   - parsed JSON response
 * @throws {Error}           - with server message on non-2xx
 */
async function fetchAPI(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${CONFIG.API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (networkError) {
    throw new Error('Network error — is the server running?');
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || data.error || `Server error (${res.status})`);
  }

  return data;
}

// ── Toast Notification System ─────────────────────────────────────────────────
/**
 * @param {string} message
 * @param {'success'|'error'|'warning'|'info'} type
 */
function showToast(message, type = 'success') {
  // Ensure toast container exists
  let container = document.getElementById('il-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'il-toast-container';
    container.style.cssText = `
      position: fixed;
      top: 1.5rem;
      right: 1.5rem;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      pointer-events: none;
    `;
    document.body.appendChild(container);
  }

  const icons = {
    success: 'bi-check-circle-fill',
    error:   'bi-x-circle-fill',
    warning: 'bi-exclamation-triangle-fill',
    info:    'bi-info-circle-fill',
  };

  const toast = document.createElement('div');
  toast.className = `il-toast il-toast--${type}`;
  toast.innerHTML = `
    <i class="bi ${icons[type] || icons.info}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Trigger enter animation
  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('il-toast--visible'));
  });

  // Auto-remove
  setTimeout(() => {
    toast.classList.remove('il-toast--visible');
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

// ── Logout Utility ────────────────────────────────────────────────────────────
function logout() {
  clearAuth();
  window.location.href = '/pages/login.html';
}

// ── Sidebar Injection (shared across all protected pages) ─────────────────────
/**
 * Injects the shared sidebar into #sidebar-container.
 * @param {string} activePage - 'dashboard'|'forms'|'analytics'|'ai-chat'|'reports'|'profile'
 */
function injectSidebar(activePage = '') {
  const container = document.getElementById('sidebar-container');
  if (!container) return;

  const user = getUser();
  const businessName = user?.name || CONFIG.APP_NAME;
  const initial = businessName.charAt(0).toUpperCase();

  const navItems = [
    { id: 'dashboard',  icon: 'bi-speedometer2',  label: 'Dashboard',  href: '/pages/dashboard.html' },
    { id: 'forms',      icon: 'bi-ui-checks',      label: 'My Forms',   href: '/pages/forms.html' },
    { id: 'analytics',  icon: 'bi-bar-chart-line', label: 'Analytics',  href: '/pages/analytics.html' },
    { id: 'ai-chat',    icon: 'bi-robot',          label: 'AI Chat',    href: '/pages/ai-chat.html' },
    { id: 'reports',    icon: 'bi-file-earmark-text', label: 'Reports', href: '/pages/reports.html' },
    { id: 'profile',    icon: 'bi-person-gear',    label: 'Profile',    href: '/pages/profile.html' },
  ];

  const navHTML = navItems.map(item => `
    <a href="${item.href}" class="sidebar-link ${activePage === item.id ? 'active' : ''}">
      <i class="bi ${item.icon}"></i>
      <span>${item.label}</span>
    </a>
  `).join('');

  container.innerHTML = `
    <div class="il-sidebar">
      <div class="il-sidebar__brand">
        <a href="/index.html" class="il-sidebar__logo">
          <span class="il-logo-icon"><i class="bi bi-lightning-charge-fill"></i></span>
          <span class="il-logo-text">InsightLoop</span>
        </a>
      </div>

      <nav class="il-sidebar__nav">
        ${navHTML}
      </nav>

      <div class="il-sidebar__footer">
        <div class="il-sidebar__user">
          <div class="il-sidebar__avatar">${initial}</div>
          <div class="il-sidebar__user-info">
            <p class="il-sidebar__user-name">${businessName}</p>
            <p class="il-sidebar__user-role">Business Owner</p>
          </div>
        </div>
        <button class="il-sidebar__logout" onclick="logout()" title="Logout">
          <i class="bi bi-box-arrow-right"></i>
        </button>
      </div>
    </div>
  `;
}

// ── URL Param Helper ──────────────────────────────────────────────────────────
function getParam(key) {
  return new URLSearchParams(window.location.search).get(key);
}

// ── Format Helpers ────────────────────────────────────────────────────────────
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

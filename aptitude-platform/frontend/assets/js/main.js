function setTheme(theme) {
  document.documentElement.setAttribute('data-bs-theme', theme);
  localStorage.setItem('theme', theme);
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = theme === 'dark' ? 'Light' : 'Dark';
}

function initTheme() {
  const saved = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  setTheme(saved);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-bs-theme') || 'light';
  setTheme(current === 'light' ? 'dark' : 'light');
}

function navbarHtml() {
  const isAuthed = !!localStorage.getItem('token');
  return `
<nav class="navbar navbar-expand-lg ${document.documentElement.getAttribute('data-bs-theme')==='dark'?'navbar-dark bg-primary':'navbar-dark bg-primary'} sticky-top shadow-sm">
  <div class="container">
    <a class="navbar-brand fw-bold" href="/">Aptitude Hub</a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav" aria-controls="nav" aria-expanded="false" aria-label="Toggle navigation">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="nav">
      <ul class="navbar-nav me-auto mb-2 mb-lg-0">
        <li class="nav-item"><a class="nav-link" href="/pages/learn.html">Learn</a></li>
        <li class="nav-item"><a class="nav-link" href="/pages/practice.html">Practice</a></li>
        <li class="nav-item"><a class="nav-link" href="/pages/mock.html">Mock Tests</a></li>
        <li class="nav-item"><a class="nav-link" href="/pages/leaderboard.html">Leaderboard</a></li>
        <li class="nav-item"><a class="nav-link" href="/pages/forum.html">Forum</a></li>
      </ul>
      <div class="d-flex align-items-center gap-2">
        <button id="themeToggle" class="btn btn-outline-light btn-sm">Dark</button>
        ${isAuthed
          ? '<a href="/pages/profile.html" class="btn btn-light btn-sm">Profile</a><button id="btnLogout" class="btn btn-outline-light btn-sm">Logout</button>'
          : '<a href="/pages/auth.html" class="btn btn-light btn-sm">Sign In</a>'}
      </div>
    </div>
  </div>
</nav>`;
}

function footerHtml() {
  return `
<footer class="py-4 border-top bg-body">
  <div class="container d-flex flex-wrap justify-content-between align-items-center gap-3">
    <span class="text-muted">© <span id="year"></span> Aptitude Hub</span>
    <div class="d-flex gap-3 small">
      <a href="/pages/forum.html" class="link-secondary">Community</a>
      <a href="#" class="link-secondary">Privacy</a>
      <a href="#" class="link-secondary">Terms</a>
    </div>
  </div>
</footer>`;
}

function injectLayout() {
  const navHost = document.getElementById('navbar');
  if (navHost) navHost.innerHTML = navbarHtml();
  const footHost = document.getElementById('footer');
  if (footHost) footHost.innerHTML = footerHtml();
  const y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
  const toggleBtn = document.getElementById('themeToggle');
  if (toggleBtn) toggleBtn.addEventListener('click', toggleTheme);
  const btnLogout = document.getElementById('btnLogout');
  if (btnLogout) btnLogout.addEventListener('click', () => { clearAuth(); window.location.href = '/'; });
}

function toast(message, type = 'success') {
  let c = document.querySelector('.toast-container');
  if (!c) {
    c = document.createElement('div');
    c.className = 'toast-container';
    document.body.appendChild(c);
  }
  const id = `t${Date.now()}`;
  c.insertAdjacentHTML('beforeend', `
  <div id="${id}" class="toast align-items-center text-bg-${type} border-0 show" role="alert" aria-live="assertive" aria-atomic="true">
    <div class="d-flex">
      <div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  </div>`);
  setTimeout(() => { const el = document.getElementById(id); if (el) el.remove(); }, 3000);
}

function loadCommon() {
  initTheme();
  injectLayout();
}

// Expose helpers
window.toast = toast;
window.loadCommon = loadCommon;
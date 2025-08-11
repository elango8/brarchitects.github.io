function setAuth(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}
function getUser() {
  const u = localStorage.getItem('user');
  try { return JSON.parse(u); } catch { return null; }
}
function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

// Toggle header buttons on index when present
(function () {
  const btnLogin = document.getElementById('btnLogin');
  const btnProfile = document.getElementById('btnProfile');
  const token = localStorage.getItem('token');
  if (btnLogin && btnProfile) {
    if (token) { btnLogin.classList.add('d-none'); btnProfile.classList.remove('d-none'); }
    else { btnLogin.classList.remove('d-none'); btnProfile.classList.add('d-none'); }
  }
})();
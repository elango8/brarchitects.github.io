async function loadProfile() {
  const token = localStorage.getItem('token');
  if (!token) { window.location.href = 'auth.html'; return; }
  const me = await apiGet('/auth/me');
  if (me.error) { toast(me.error, 'danger'); return; }
  const summary = await apiGet('/profile');
  const hist = await apiGet('/profile/history');

  document.getElementById('profName').textContent = me.name;
  document.getElementById('profEmail').textContent = me.email;
  document.getElementById('profQuizzes').textContent = summary.quizzes;
  document.getElementById('profAccuracy').textContent = `${summary.accuracyPct}%`;
  document.getElementById('profStreak').textContent = me.streak_days || 0;

  const b = document.getElementById('badgeRow');
  b.innerHTML = summary.badges.length ? summary.badges.map(x => `<span class="badge text-bg-success">${x.badge_code}</span>`).join(' ') : '<span class="text-muted">No badges yet</span>';

  const tbody = document.getElementById('historyBody');
  tbody.innerHTML = hist.map(h => {
    const avg = h.total_questions ? Math.round(h.total_time_ms / h.total_questions / 1000) : 0;
    return `<tr><td>${h.submitted_at?.slice(0,10)||''}</td><td>${h.mode}</td><td>${h.topic_slug||'-'}</td><td>${h.correct_answers}/${h.total_questions}</td><td>${avg}s</td></tr>`;
  }).join('');
}

function initProfile() { loadCommon(); loadProfile(); }
if (document.getElementById('profileCard')) initProfile();
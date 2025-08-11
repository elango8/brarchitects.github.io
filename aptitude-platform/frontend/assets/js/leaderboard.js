function initLeaderboard() {
  loadCommon();
  loadLeaderboard();
}

async function loadLeaderboard() {
  const data = await apiGet('/leaderboard');
  const body = document.getElementById('lbBody');
  body.innerHTML = (data||[]).map((r, i) => `
    <tr>
      <td>${i+1}</td>
      <td>${r.name}</td>
      <td>${r.total_correct}</td>
      <td>${r.quizzes}</td>
      <td>${r.streak_days}</td>
    </tr>
  `).join('');
}

if (document.getElementById('lbBody')) initLeaderboard();
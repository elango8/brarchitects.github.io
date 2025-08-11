let mockQuiz = null;
let mockState = [];
let timerInterval = null;
let remainingSec = 0;

function fmtTime(s) {
  const m = Math.floor(s/60), r = s%60; return `${String(m).padStart(2,'0')}:${String(r).padStart(2,'0')}`;
}

async function startMock() {
  const count = Number(document.getElementById('mockCount').value || 50);
  const token = localStorage.getItem('token');
  if (!token) { toast('Sign in to take mock tests', 'warning'); window.location.href = 'auth.html'; return; }
  const res = await apiPost('/quizzes/start', { mode: 'mock', limit: count });
  if (res.error) return toast(res.error, 'danger');
  mockQuiz = { quizId: res.quizId };
  mockState = res.questions.map(q => ({ id: q.id, selectedOption: null, timeMs: 0 }));
  renderMock(res.questions);
  startTimer(count * 60); // 1 min per question default budget
}

function renderMock(questions) {
  const host = document.getElementById('mockContainer');
  host.innerHTML = '';
  questions.forEach((q, idx) => {
    host.insertAdjacentHTML('beforeend', `
      <div class="card mb-3">
        <div class="card-body">
          <div class="d-flex justify-content-between"><h6>Q${idx+1}</h6><span class="badge text-bg-secondary">${q.difficulty||'easy'}</span></div>
          <p>${q.question}</p>
          <div class="vstack gap-2">
            ${['A','B','C','D'].map(letter => `
            <label class="btn btn-outline-secondary text-start">
              <input type="radio" name="q_${q.id}" value="${letter}" class="me-2"> ${q['option_' + letter.toLowerCase()]}
            </label>`).join('')}
          </div>
        </div>
      </div>
    `);
  });
  host.insertAdjacentHTML('beforeend', `<div class="d-flex justify-content-end"><button id="btnMockSubmit" class="btn btn-success">Submit</button></div>`);
  host.addEventListener('change', (e) => {
    if (e.target.name?.startsWith('q_')) {
      const qid = Number(e.target.name.split('_')[1]);
      const entry = mockState.find(x => x.id === qid);
      if (entry) entry.selectedOption = e.target.value;
    }
  });
  document.getElementById('btnMockSubmit').addEventListener('click', submitMock);
}

function startTimer(seconds) {
  remainingSec = seconds;
  const timer = document.getElementById('timer');
  timer.classList.remove('d-none');
  timer.textContent = fmtTime(remainingSec);
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    remainingSec -= 1;
    timer.textContent = fmtTime(remainingSec);
    if (remainingSec <= 0) {
      clearInterval(timerInterval);
      submitMock();
    }
  }, 1000);
}

async function submitMock() {
  if (!mockQuiz) return;
  clearInterval(timerInterval);
  // Distribute time equally for simplicity
  const per = Math.round((Number(document.getElementById('mockCount').value||50)*60*1000 - remainingSec*1000)/ (mockState.length||1));
  mockState.forEach(s => s.timeMs = per);
  const res = await apiPost('/quizzes/submit', { quizId: mockQuiz.quizId, answers: mockState });
  if (res.error) return toast(res.error, 'danger');
  document.getElementById('mockContainer').innerHTML = `
    <div class="alert alert-success">Mock submitted! Score: <strong>${res.correct}/${res.totalQuestions}</strong> (${res.accuracyPct}%). Check Leaderboard.</div>`;
}

function initMockPage() {
  loadCommon();
  document.getElementById('btnMockStart').addEventListener('click', startMock);
}

if (document.getElementById('mockContainer')) initMockPage();
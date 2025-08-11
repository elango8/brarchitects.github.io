let currentQuiz = null;
let questionState = [];

async function loadTopicsForPractice() {
  const res = await fetch(`${API_BASE_URL}/topics`);
  const topics = await res.json();
  const sel = document.getElementById('topicSelect');
  const urlParams = new URLSearchParams(window.location.search);
  const pre = urlParams.get('topic');
  sel.innerHTML = `<option value="">Random (All Topics)</option>` + topics.map(t => `<option value="${t.slug}" ${pre===t.slug?'selected':''}>${t.title}</option>`).join('');
}

function renderQuiz(questions) {
  const host = document.getElementById('quizContainer');
  host.innerHTML = '';
  questionState = questions.map(q => ({ id: q.id, selectedOption: null, timeMs: 0 }));
  questions.forEach((q, idx) => {
    const id = `q${q.id}`;
    host.insertAdjacentHTML('beforeend', `
      <div class="card mb-3" id="${id}">
        <div class="card-body">
          <div class="d-flex justify-content-between">
            <h6 class="mb-2">Q${idx + 1}</h6>
            <span class="badge text-bg-secondary">${q.difficulty || 'easy'}</span>
          </div>
          <p class="mb-3">${q.question}</p>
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
  host.insertAdjacentHTML('beforeend', `
    <div class="d-flex justify-content-end gap-2">
      <button id="btnSubmit" class="btn btn-success">Submit</button>
    </div>
  `);

  const t0 = Date.now();
  host.addEventListener('change', (e) => {
    if (e.target.name?.startsWith('q_')) {
      const qid = Number(e.target.name.split('_')[1]);
      const entry = questionState.find(x => x.id === qid);
      if (entry) {
        entry.selectedOption = e.target.value;
        entry.timeMs += Date.now() - t0; // naive tracking
      }
    }
  });

  document.getElementById('btnSubmit').addEventListener('click', onSubmitQuiz);
}

async function onSubmitQuiz() {
  const token = localStorage.getItem('token');
  const host = document.getElementById('quizContainer');
  if (currentQuiz && token) {
    const res = await apiPost('/quizzes/submit', { quizId: currentQuiz.quizId, answers: questionState });
    if (res.error) return toast(res.error, 'danger');
    host.innerHTML = resultHtml(res);
  } else {
    // Guest mode: check correctness locally is not possible without answers. Show attempt summary only.
    const answered = questionState.filter(q => q.selectedOption).length;
    host.innerHTML = `<div class="alert alert-info">You answered ${answered} of ${questionState.length} questions. Sign in to track progress and get leaderboard credit.</div>`;
  }
}

function resultHtml(res) {
  return `
  <div class="card">
    <div class="card-body">
      <h5 class="mb-2">Result</h5>
      <p class="mb-1">Score: <strong>${res.correct}/${res.totalQuestions}</strong> (${res.accuracyPct}%)</p>
      <p class="mb-1">Avg Time/Question: <strong>${Math.round(res.avgTimeMs/1000)}s</strong></p>
      <p class="mb-0">Streak: <strong>${res.streakDays} days</strong></p>
      ${res.badgesAwarded?.length ? `<div class="mt-2">Badges: ${res.badgesAwarded.map(b=>`<span class='badge text-bg-success me-1'>${b}</span>`).join('')}</div>` : ''}
    </div>
  </div>`;
}

async function startPractice() {
  const topic = document.getElementById('topicSelect').value || null;
  const limit = Number(document.getElementById('limitSelect').value || 10);
  const token = localStorage.getItem('token');
  if (token) {
    const res = await apiPost('/quizzes/start', { mode: 'practice', topic_slug: topic, limit });
    if (res.error) return toast(res.error, 'danger');
    currentQuiz = { quizId: res.quizId };
    renderQuiz(res.questions);
  } else {
    const qs = await apiGet(`/questions?${topic?`topic=${encodeURIComponent(topic)}&`:''}limit=${limit}&random=1`);
    if (qs.error) return toast(qs.error, 'danger');
    currentQuiz = null;
    renderQuiz(qs);
  }
}

function initPracticePage() {
  loadCommon();
  loadTopicsForPractice();
  document.getElementById('btnStart').addEventListener('click', startPractice);
}

if (document.getElementById('quizContainer')) {
  initPracticePage();
}
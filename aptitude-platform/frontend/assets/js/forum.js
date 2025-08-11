let postModal, viewModal;

async function loadPosts() {
  const posts = await apiGet('/forum/posts');
  const grid = document.getElementById('postsList');
  grid.innerHTML = (posts || []).map(p => `
  <div class="col-md-6 col-lg-4">
    <div class="card h-100">
      <div class="card-body d-flex flex-column">
        <h5 class="card-title">${p.title}</h5>
        <div class="text-muted small mb-2">by ${p.author} · ${p.created_at?.slice(0,10)}</div>
        <p class="card-text">${p.excerpt}</p>
        <button class="btn btn-outline-primary mt-auto" data-view="${p.id}">View</button>
      </div>
    </div>
  </div>`).join('');
}

async function createPost() {
  const token = localStorage.getItem('token');
  if (!token) { toast('Sign in to post', 'warning'); window.location.href = 'auth.html'; return; }
  const title = document.getElementById('postTitle').value.trim();
  const content = document.getElementById('postContent').value.trim();
  if (!title || !content) return toast('Title and content required', 'danger');
  const res = await apiPost('/forum/posts', { title, content });
  if (res.error) return toast(res.error, 'danger');
  toast('Posted');
  postModal.hide();
  await loadPosts();
}

async function viewPost(id) {
  const data = await apiGet(`/forum/posts/${id}`);
  if (data.error) return toast(data.error, 'danger');
  document.getElementById('viewTitle').textContent = `${data.post.title} · by ${data.post.author}`;
  document.getElementById('viewContent').textContent = data.post.content;
  const vc = document.getElementById('viewComments');
  vc.innerHTML = data.comments.map(c => `<div class="border rounded p-2"><div class="small text-muted">${c.author} · ${c.created_at?.slice(0,10)}</div>${c.content}</div>`).join('');
  document.getElementById('commentSubmit').onclick = async () => {
    const token = localStorage.getItem('token');
    if (!token) { toast('Sign in to comment', 'warning'); window.location.href = 'auth.html'; return; }
    const content = document.getElementById('commentInput').value.trim();
    if (!content) return;
    const res = await apiPost(`/forum/posts/${id}/comments`, { content });
    if (res.error) return toast(res.error, 'danger');
    document.getElementById('commentInput').value = '';
    viewPost(id);
  };
  viewModal.show();
}

function initForum() {
  loadCommon();
  loadPosts();
  postModal = new bootstrap.Modal(document.getElementById('postModal'));
  viewModal = new bootstrap.Modal(document.getElementById('viewModal'));
  document.getElementById('btnNewPost').addEventListener('click', () => postModal.show());
  document.getElementById('postSubmit').addEventListener('click', createPost);
  document.getElementById('postsList').addEventListener('click', (e) => {
    const id = e.target.getAttribute('data-view');
    if (id) viewPost(id);
  });
}

if (document.getElementById('postsList')) initForum();
const API_BASE_URL = (window.API_BASE_URL) || (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost:4000/api'
  : 'https://your-backend.example.com/api');

function getAuthToken() { return localStorage.getItem('token'); }

async function apiGet(path) {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { 'Authorization': getAuthToken() ? `Bearer ${getAuthToken()}` : undefined }
    });
    return await res.json();
  } catch (e) {
    return { error: 'Network error' };
  }
}

async function apiPost(path, body) {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': getAuthToken() ? `Bearer ${getAuthToken()}` : undefined },
      body: JSON.stringify(body)
    });
    return await res.json();
  } catch (e) {
    return { error: 'Network error' };
  }
}

async function apiPut(path, body) {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': getAuthToken() ? `Bearer ${getAuthToken()}` : undefined },
      body: JSON.stringify(body)
    });
    return await res.json();
  } catch (e) {
    return { error: 'Network error' };
  }
}

async function apiDelete(path) {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'DELETE',
      headers: { 'Authorization': getAuthToken() ? `Bearer ${getAuthToken()}` : undefined }
    });
    return await res.json();
  } catch (e) {
    return { error: 'Network error' };
  }
}
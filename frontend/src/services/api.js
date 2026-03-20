const API_BASE = '/api';
const TOKEN_KEY = 'phonics_teacher_token';
const TOKEN_EXPIRY_KEY = 'phonics_teacher_expiry';

// ============ Token Helpers ============

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredExpiry() {
  return localStorage.getItem(TOKEN_EXPIRY_KEY);
}

function storeToken(token, expires) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(TOKEN_EXPIRY_KEY, expires);
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_EXPIRY_KEY);
}

function isTokenValid() {
  const expiry = getStoredExpiry();
  if (!expiry) return false;
  return new Date(expiry) > new Date();
}

// ============ Auth ============

export async function login(password) {
  const res = await fetch(`${API_BASE}/teacher/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Login failed');
  }

  storeToken(data.token, data.expires);
  return data;
}

export async function logout() {
  const token = getStoredToken();
  if (token) {
    try {
      await fetch(`${API_BASE}/teacher/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (e) {
      console.warn('Logout API call failed:', e);
    }
  }
  clearToken();
}

export async function verifyToken() {
  const token = getStoredToken();
  if (!token) return false;
  if (!isTokenValid()) {
    clearToken();
    return false;
  }

  try {
    const res = await fetch(`${API_BASE}/teacher/verify`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) {
      clearToken();
      return false;
    }
    const data = await res.json();
    return data.valid;
  } catch {
    return false;
  }
}

export function isLoggedIn() {
  return !!getStoredToken() && isTokenValid();
}

// ============ Words ============

export async function getWords() {
  const res = await fetch(`${API_BASE}/words`);
  if (!res.ok) throw new Error('Failed to fetch words');
  return res.json();
}

export async function createWord(text) {
  const token = getStoredToken();
  const res = await fetch(`${API_BASE}/words`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ text })
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to create word');
  return data;
}

export async function updateWord(id, updates) {
  const token = getStoredToken();
  const res = await fetch(`${API_BASE}/words/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(updates)
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update word');
  return data;
}

export async function deleteWord(id) {
  const token = getStoredToken();
  const res = await fetch(`${API_BASE}/words/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to delete word');
  }
}

export async function uploadAudio(wordId, file) {
  const token = getStoredToken();
  const formData = new FormData();
  formData.append('audio', file);

  const res = await fetch(`${API_BASE}/words/${wordId}/audio`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to upload audio');
  return data;
}

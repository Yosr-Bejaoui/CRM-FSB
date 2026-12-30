const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const API_URL = `${BASE_URL}/api`;

let _getToken = null;

export const setTokenGetter = (getter) => {
  _getToken = getter;
};

function authHeaders(extra = {}) {
  const headers = { 'Content-Type': 'application/json', ...extra };
  const token = _getToken?.();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function apiGet(path) {
  const response = await fetch(`${API_URL}${path}`, { headers: authHeaders() });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.message || 'La requête a échoué');
  }
  return payload.data ?? payload;
}

export async function apiPost(path, body, method = 'POST') {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: authHeaders(),
    body: method === 'DELETE' ? undefined : JSON.stringify(body),
  });
  const contentType = response.headers.get('content-type') || '';
  if (!response.ok) {
    const payload = contentType.includes('application/json') ? await response.json() : {};
    throw new Error(payload.message || 'La requête a échoué');
  }
  if (response.status === 204) return null;
  const payload = contentType.includes('application/json') ? await response.json() : {};
  return payload.data ?? payload;
}

export async function apiPut(path, body) {
  return apiPost(path, body, 'PUT');
}

export async function apiDelete(path) {
  return apiPost(path, undefined, 'DELETE');
}

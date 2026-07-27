const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function apiGet(path) {
  const response = await fetch(`${API_URL}${path}`);
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.message || 'La requête a échoué');
  }
  return payload.data ?? payload;
}

export async function apiPost(path, body) {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.message || 'La requête a échoué');
  }
  return payload.data ?? payload;
}

const DEFAULT_API_URL = 'http://localhost:4000';
const FALLBACK_API_URL = 'http://localhost:3001';
const API_URLS = [import.meta.env.VITE_API_URL || DEFAULT_API_URL, FALLBACK_API_URL]
  .map((url) => (url || '').replace(/\/$/, ''))
  .filter(Boolean)
  .filter((value, index, arr) => arr.indexOf(value) === index);

const buildAuthUrl = (base, path) => `${base}/api/auth${path}`;

const requestAuth = async (path, options = {}) => {
  let lastError = null;

  for (const base of API_URLS) {
    try {
      const response = await fetch(buildAuthUrl(base, path), options);
      const contentType = response.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? await response.json()
        : await response.text();

      if (response.ok || response.status < 500) {
        return { response, data };
      }

      if (response.status === 502 || response.status === 503) {
        lastError = new Error(`Auth endpoint unavailable on ${base}`);
        continue;
      }

      return { response, data };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error('Impossible de joindre le service d’authentification');
};

export const loginUser = async ({ email, password }) => {
  const { response, data } = await requestAuth('/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error(data?.message || 'Échec de la connexion');
  }

  return {
    token: data.token,
    user: data.user,
  };
};

export const registerUser = async ({ nom, prenom, email, motDePasse, role, telephone }) => {
  const { response, data } = await requestAuth('/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nom, prenom, email, motDePasse, role, telephone }),
  });

  if (!response.ok) {
    throw new Error(data?.message || "Échec de l'inscription");
  }

  return {
    token: data.token,
    user: data.user,
  };
};

export const requestPasswordReset = async (email) => {
  const { response, data } = await requestAuth('/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    throw new Error(data?.message || "Impossible d'envoyer la demande");
  }

  return data;
};

export const getMe = async (token) => {
  const { response, data } = await requestAuth('/me', {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(data?.message || 'Session expirée');
  }

  return data;
};

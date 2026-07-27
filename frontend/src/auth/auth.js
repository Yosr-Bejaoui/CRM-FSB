const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const loginUser = async ({ email, password }) => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Échec de la connexion');
  }

  // Extract token and user from the data wrapper if present
  const authData = data.data || data;
  return {
    token: authData.token,
    user: authData.user
  };
};

export const requestPasswordReset = async (email) => {
  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Impossible d’envoyer la demande');
  }

  return data;
};

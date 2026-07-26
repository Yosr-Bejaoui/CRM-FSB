const GATEWAY_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const createApiClient = (baseUrl, getToken) => {
  const request = async (url, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (getToken) {
      const token = getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    const res = await fetch(`${baseUrl}${url}`, { headers, ...options });
    if (!res.ok) {
      const error = await res.json().catch(() => ({ message: 'Erreur API' }));
      throw new Error(error.message || `Erreur ${res.status}`);
    }
    return res.json();
  };

  return {
    get: (url) => request(url),
    post: (url, body) =>
      request(url, { method: 'POST', body: JSON.stringify(body) }),
    put: (url, body) =>
      request(url, { method: 'PUT', body: JSON.stringify(body) }),
    patch: (url, body) =>
      request(url, { method: 'PATCH', body: JSON.stringify(body) }),
    delete: (url) => request(url, { method: 'DELETE' }),
  };
};

let _getToken = null;

export const setTokenGetter = (getter) => {
  _getToken = getter;
};

export const usePlanningApi = () => createApiClient(GATEWAY_BASE_URL, () => _getToken?.());
export const useCrmApi = () => createApiClient(GATEWAY_BASE_URL, () => _getToken?.());
export const useApi = usePlanningApi;

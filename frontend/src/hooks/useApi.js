const GATEWAY_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const createApiClient = (baseUrl) => {
  const headers = {
    'Content-Type': 'application/json',
  };

  const request = async (url, options = {}) => {
    const res = await fetch(`${baseUrl}${url}`, { headers, ...options });
    if (!res.ok) throw new Error('Erreur API');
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

/** All API calls go through the API Gateway (port 4000) */
export const usePlanningApi = () => createApiClient(GATEWAY_BASE_URL);

/** All API calls go through the API Gateway (port 4000) */
export const useCrmApi = () => createApiClient(GATEWAY_BASE_URL);

/** @deprecated Prefer usePlanningApi or useCrmApi — kept for backward compatibility */
export const useApi = usePlanningApi;


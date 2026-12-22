
import { API_BASE_URL } from '../config.js';

export async function authenticatedApi(path, token, options = {}) {
  const headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`,
  };

  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      'Cannot reach the ScamLens server. Please make sure the backend is running.'
    );
  }

  if (response.status === 401) {
    window.dispatchEvent(new Event('scamlens:session-expired'));
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      typeof data?.detail === 'string'
        ? data.detail
        : 'The request failed. Please try again.'
    );
  }

  return data;
}

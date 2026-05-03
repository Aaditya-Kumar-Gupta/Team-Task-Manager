const API_URL = import.meta.env.VITE_API_URL || '/api';

let authToken = localStorage.getItem('ttm_token');

export function setAuthToken(token) {
  authToken = token;
  if (token) {
    localStorage.setItem('ttm_token', token);
  } else {
    localStorage.removeItem('ttm_token');
  }
}

export function getAuthToken() {
  return authToken;
}

export async function api(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || 'Request failed');
    error.status = response.status;
    throw error;
  }

  return data;
}

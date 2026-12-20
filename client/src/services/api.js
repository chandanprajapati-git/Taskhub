const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, { method = 'GET', body, token, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method,
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal,
    });
  } catch {
    throw new ApiError('Unable to reach TaskHub right now. Check your connection and try again.');
  }

  let payload = {};
  try {
    payload = await response.json();
  } catch {
    // Keep a useful generic error if the API response is not JSON.
  }

  if (!response.ok) {
    throw new ApiError(payload.error || 'The request could not be completed.', response.status);
  }

  return payload;
}

export const authApi = {
  register: (details) => request('/auth/register', { method: 'POST', body: details }),
  login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
  me: (token, signal) => request('/auth/me', { token, signal }),
};

export const taskApi = {
  list: (token, signal) => request('/tasks', { token, signal }),
  create: (token, task) => request('/tasks', { method: 'POST', body: task, token }),
  get: (token, id) => request(`/tasks/${encodeURIComponent(id)}`, { token }),
  update: (token, id, task) => request(`/tasks/${encodeURIComponent(id)}`, { method: 'PUT', body: task, token }),
  updateStatus: (token, id, status) => request(`/tasks/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status }, token }),
  remove: (token, id) => request(`/tasks/${encodeURIComponent(id)}`, { method: 'DELETE', token }),
  getDraft: (token) => request('/tasks/drafts', { token }),
  saveDraft: (token, draft) => request('/tasks/drafts', { method: 'POST', body: draft, token }),
  deleteDraft: (token) => request('/tasks/drafts', { method: 'DELETE', token }),
};

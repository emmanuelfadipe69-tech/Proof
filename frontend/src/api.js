const API_URL = import.meta.env.VITE_API_URL || 'https://proof-backend-diyg.onrender.com';
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, options = {}) {
  const headers = { ...options.headers };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  const response = await fetch(`${API_URL}/api${path}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = data?.detail;
    const message = typeof detail === 'string' ? detail : 'The request could not be completed.';
    throw new ApiError(message, response.status);
  }
  return data;
}

const jsonOptions = (method, body) => ({ method, body: JSON.stringify(body) });

export const api = {
  health: () => request('/health'),
  me: () => request('/auth/me'),
  register: (credentials) => request('/auth/register', jsonOptions('POST', credentials)),
  login: (credentials) => request('/auth/login', jsonOptions('POST', credentials)),
  logout: () => request('/auth/logout', { method: 'POST' }),
  listInvestigations: () => request('/investigations'),
  getInvestigation: (id) => request(`/investigations/${id}`),
  createInvestigation: (submission) => request('/investigations', jsonOptions('POST', submission)),
};

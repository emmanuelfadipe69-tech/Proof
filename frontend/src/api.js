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
    const message = typeof detail === 'string'
      ? detail
      : Array.isArray(detail)
        ? detail.map((item) => item.msg).filter(Boolean).join('; ')
        : 'The request could not be completed.';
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
  listInvestigations: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.search?.trim()) params.set('search', filters.search.trim());
    if (filters.status) params.set('status', filters.status);
    if (filters.sort) params.set('sort', filters.sort);
    const query = params.toString();
    return request(`/investigations${query ? `?${query}` : ''}`);
  },
  getInvestigation: (id) => request(`/investigations/${id}`),
  createInvestigation: (submission) => request('/investigations', jsonOptions('POST', submission)),
  updateInvestigation: (id, changes) => request(`/investigations/${id}`, jsonOptions('PATCH', changes)),
  updateInvestigationStatus: (id, status) => request(`/investigations/${id}/status`, jsonOptions('PATCH', { status })),
  deleteInvestigation: (id) => request(`/investigations/${id}`, { method: 'DELETE' }),
  listInvestigationNotes: (id) => request(`/investigations/${id}/notes`),
  createInvestigationNote: (id, body) => request(`/investigations/${id}/notes`, jsonOptions('POST', { body })),
  listEvidence: (investigationId, filters = {}) => {
    const params = new URLSearchParams();
    if (filters.search?.trim()) params.set('search', filters.search.trim());
    if (filters.classification) params.set('classification', filters.classification);
    if (filters.verificationStatus) params.set('verification_status', filters.verificationStatus);
    if (filters.sort) params.set('sort', filters.sort);
    const query = params.toString();
    return request(`/investigations/${investigationId}/evidence${query ? `?${query}` : ''}`);
  },
  getEvidence: (investigationId, evidenceId) => request(`/investigations/${investigationId}/evidence/${evidenceId}`),
  createEvidence: (investigationId, evidence) => request(`/investigations/${investigationId}/evidence`, jsonOptions('POST', evidence)),
  updateEvidence: (investigationId, evidenceId, changes) => request(`/investigations/${investigationId}/evidence/${evidenceId}`, jsonOptions('PATCH', changes)),
  deleteEvidence: (investigationId, evidenceId) => request(`/investigations/${investigationId}/evidence/${evidenceId}`, { method: 'DELETE' }),
};

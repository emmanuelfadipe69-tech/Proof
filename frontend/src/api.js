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
    throw new ApiError(requestErrorMessage(data), response.status);
  }
  return data;
}

const jsonOptions = (method, body) => ({ method, body: JSON.stringify(body) });

function requestErrorMessage(data, fallback = 'The request could not be completed.') {
  const detail = data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) return detail.map((item) => item.msg).filter(Boolean).join('; ');
  if (detail && typeof detail.message === 'string') return detail.message;
  return fallback;
}

function uploadAttachmentRequest(investigationId, file, description, onProgress) {
  const form = new FormData();
  form.append('file', file);
  if (description?.trim()) form.append('description', description.trim());

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_URL}/api/investigations/${investigationId}/attachments`);
    xhr.withCredentials = true;
    xhr.responseType = 'json';
    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && event.total > 0 && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    });
    xhr.addEventListener('load', () => {
      const data = xhr.response;
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data);
        return;
      }
      reject(new ApiError(requestErrorMessage(data), xhr.status));
    });
    xhr.addEventListener('error', () => {
      reject(new ApiError('The upload could not reach the server.', 0));
    });
    xhr.addEventListener('abort', () => {
      reject(new ApiError('The upload was cancelled.', 0));
    });
    xhr.send(form);
  });
}

async function downloadAttachmentRequest(investigationId, attachmentId) {
  const response = await fetch(
    `${API_URL}/api/investigations/${investigationId}/attachments/${attachmentId}/download`,
    { credentials: 'include' },
  );
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new ApiError(requestErrorMessage(data), response.status);
  }
  const disposition = response.headers.get('Content-Disposition') || '';
  const encodedName = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  const plainName = disposition.match(/filename="([^"]+)"/i)?.[1];
  let filename = 'attachment';
  if (encodedName) {
    try { filename = decodeURIComponent(encodedName); } catch { filename = plainName || filename; }
  } else if (plainName) {
    filename = plainName;
  }
  return { blob: await response.blob(), filename };
}

export const api = {
  health: () => request('/health'),
  listProviderStatus: () => request('/ai/providers/status'),
  testProvider: (provider) => request(`/ai/providers/${provider}/test`, { method: 'POST' }),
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
  listAttachments: (investigationId) => request(`/investigations/${investigationId}/attachments`),
  getAttachment: (investigationId, attachmentId) => request(`/investigations/${investigationId}/attachments/${attachmentId}`),
  uploadAttachment: (investigationId, file, description, onProgress) => uploadAttachmentRequest(investigationId, file, description, onProgress),
  downloadAttachment: (investigationId, attachmentId) => downloadAttachmentRequest(investigationId, attachmentId),
  deleteAttachment: (investigationId, attachmentId) => request(`/investigations/${investigationId}/attachments/${attachmentId}`, { method: 'DELETE' }),
};

// All backend calls live here. In production VITE_API_URL points at the Vercel API.
const BASE = import.meta.env.VITE_API_URL || '';

async function handle(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const listDocuments = () => fetch(`${BASE}/api/documents`).then(handle);

export const uploadDocument = (file) => {
  const form = new FormData();
  form.append('file', file);
  return fetch(`${BASE}/api/documents/upload`, { method: 'POST', body: form }).then(handle);
};

export const deleteDocument = (id) =>
  fetch(`${BASE}/api/documents/${id}`, { method: 'DELETE' }).then(handle);

export const askQuestion = (documentId, question) =>
  fetch(`${BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ documentId, question }),
  }).then(handle);

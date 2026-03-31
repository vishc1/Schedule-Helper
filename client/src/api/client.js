// Thin fetch wrapper that injects the x-username header on every request
function getUsername() {
  try {
    const stored = localStorage.getItem('sh_user');
    return stored ? JSON.parse(stored).username : null;
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const username = getUsername();
  const headers = {
    'Content-Type': 'application/json',
    ...(username ? { 'x-username': username } : {}),
    ...options.headers,
  };

  const res = await fetch(`/api${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: 'DELETE' }),
};

export default api;

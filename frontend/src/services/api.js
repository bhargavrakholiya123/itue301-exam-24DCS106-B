const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

async function apiRequest(endpoint, options = {}) {
  const { method = 'GET', body, token, onUnauthorized } = options;

  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    return {
      ok: false,
      status: 0,
      unauthorized: false,
      data: {
        success: false,
        message: 'Network error: unable to reach the server.',
      },
    };
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = {
      success: false,
      message: response.ok ? 'Invalid JSON response from server' : `HTTP error ${response.status}`,
    };
  }

  const unauthorized = response.status === 401;
  if (unauthorized && typeof onUnauthorized === 'function') {
    onUnauthorized();
  }

  return {
    ok: response.ok,
    status: response.status,
    unauthorized,
    data,
  };
}

function apiGet(endpoint, token, onUnauthorized) {
  return apiRequest(endpoint, { method: 'GET', token, onUnauthorized });
}

function apiPost(endpoint, body, token, onUnauthorized) {
  return apiRequest(endpoint, { method: 'POST', body, token, onUnauthorized });
}

function apiPatch(endpoint, body, token, onUnauthorized) {
  return apiRequest(endpoint, { method: 'PATCH', body, token, onUnauthorized });
}

export { API_BASE_URL, apiRequest, apiGet, apiPost, apiPatch };

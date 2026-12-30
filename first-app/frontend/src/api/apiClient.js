const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const TOKEN_KEY = 'mdp_auth_token';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function request(path, options = {}, { skipAuth = false } = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (!skipAuth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && !skipAuth) {
    if (unauthorizedHandler) {
      unauthorizedHandler();
    }
    throw new Error('Your session has expired. Please log in again.');
  }

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const errorBody = await response.json();
      if (errorBody.fieldErrors) {
        errorMessage = Object.values(errorBody.fieldErrors).join(' ');
      } else if (errorBody.message) {
        errorMessage = errorBody.message;
      }
    } catch {
      // Ignore JSON parse errors on empty error bodies
    }
    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  // Authentication
  register(payload) {
    return request(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      { skipAuth: true }
    );
  },

  login(payload) {
    return request(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      { skipAuth: true }
    );
  },

  getMe() {
    return request('/auth/me');
  },

  // Tasks
  getTasks(date) {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    return request(`/tasks${query}`);
  },

  createTask(payload) {
    return request('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateTask(id, payload) {
    return request(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteTask(id) {
    return request(`/tasks/${id}`, {
      method: 'DELETE',
    });
  },

  toggleTaskCompletion(id, completed, date) {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    return request(`/tasks/${id}/completion${query}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    });
  },

  // Progress & History
  getTodayProgress() {
    return request('/progress/today');
  },

  getMonthlyHistory(year, month) {
    return request(`/progress/history?year=${year}&month=${month}`);
  },

  getDayDetail(date) {
    return request(`/progress/date/${encodeURIComponent(date)}`);
  },

  // Reminders
  getDueReminders() {
    return request('/reminders/due');
  },

  getPendingTasks() {
    return request('/reminders/pending');
  },

  markReminderNotified(taskId) {
    return request(`/reminders/${taskId}/mark-notified`, {
      method: 'POST',
    });
  },

  snoozeReminder(taskId, minutes) {
    return request(`/reminders/${taskId}/snooze`, {
      method: 'POST',
      body: JSON.stringify(minutes ? { minutes } : {}),
    });
  },

  dismissReminder(taskId) {
    return request(`/reminders/${taskId}/dismiss`, {
      method: 'POST',
    });
  },

  // Notification Settings
  getNotificationSettings() {
    return request('/settings/notifications');
  },

  updateNotificationSettings(settings) {
    return request('/settings/notifications', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  },

  // Admin Control Panel (ROLE_ADMIN only)
  getAdminOverview() {
    return request('/admin/overview');
  },

  getAdminUsers(search) {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    return request(`/admin/users${query}`);
  },

  getAdminUserDetail(userId, date) {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    return request(`/admin/users/${userId}${query}`);
  },

  updateAdminUserStatus(userId, enabled) {
    return request(`/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ enabled }),
    });
  },

  deleteAdminUser(userId) {
    return request(`/admin/users/${userId}`, {
      method: 'DELETE',
    });
  },
};

// Use relative URL to leverage Vite proxy, or use env variable if set
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Helper function to get auth token
const getToken = () => {
  return localStorage.getItem('token');
};

// Helper function to make API requests
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An error occurred' }));
    throw new Error(error.message || 'Request failed');
  }

  return response.json();
};

// Auth API
export const authAPI = {
  register: async (email, password, name) => {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
  },

  login: async (email, password) => {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  verify: async () => {
    return apiRequest('/auth/verify');
  },
};

// Posts API
export const postsAPI = {
  getAll: async () => {
    return apiRequest('/posts');
  },

  getById: async (id) => {
    return apiRequest(`/posts/${id}`);
  },

  create: async (title, content, summary) => {
    return apiRequest('/posts', {
      method: 'POST',
      body: JSON.stringify({ title, content, summary }),
    });
  },

  update: async (id, title, content, summary) => {
    return apiRequest(`/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ title, content, summary }),
    });
  },

  delete: async (id) => {
    return apiRequest(`/posts/${id}`, {
      method: 'DELETE',
    });
  },
};

// Users API
export const usersAPI = {
  getProfile: async () => {
    return apiRequest('/users/profile');
  },

  getMyPosts: async () => {
    return apiRequest('/users/posts');
  },

  uploadProfilePicture: async (file) => {
    const token = getToken();
    const formData = new FormData();
    formData.append('picture', file);

    const response = await fetch(`${API_BASE_URL}/users/profile/picture`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        // Don't set Content-Type, let browser set it with boundary
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'An error occurred' }));
      throw new Error(error.message || 'Upload failed');
    }

    return response.json();
  },

  deleteProfilePicture: async () => {
    return apiRequest('/users/profile/picture', {
      method: 'DELETE',
    });
  },

  updateProfile: async (name) => {
    return apiRequest('/users/profile', {
      method: 'PUT',
      body: JSON.stringify({ name }),
    });
  },
};


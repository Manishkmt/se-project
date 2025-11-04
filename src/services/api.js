const API_BASE_URL = 'http://localhost:5000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    if (config.body && typeof config.body !== 'string') {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Generic CRUD operations
  async get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: data,
    });
  }

  async put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: data,
    });
  }

  async delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

const apiService = new ApiService();

// Student API
export const studentApi = {
  list: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiService.get(`/students${queryString ? `?${queryString}` : ''}`);
  },
  getById: (id) => apiService.get(`/students/${id}`),
  create: (data) => apiService.post('/students', data),
  update: (id, data) => apiService.put(`/students/${id}`, data),
  delete: (id) => apiService.delete(`/students/${id}`),
  search: (term) => apiService.get(`/students/search/${encodeURIComponent(term)}`),
  getStats: () => apiService.get('/students/stats'),
  updateStatus: (id, status) => apiService.request(`/students/${id}/status`, {
    method: 'PATCH',
    body: { admission_status: status }
  })
};

// Faculty API
export const facultyApi = {
  list: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiService.get(`/faculty${queryString ? `?${queryString}` : ''}`);
  },
  getById: (id) => apiService.get(`/faculty/${id}`),
  create: (data) => apiService.post('/faculty', data),
  update: (id, data) => apiService.put(`/faculty/${id}`, data),
  delete: (id) => apiService.delete(`/faculty/${id}`),
  search: (term) => apiService.get(`/faculty/search/${encodeURIComponent(term)}`),
  getStats: () => apiService.get('/faculty/stats')
};

// Course API
export const courseApi = {
  list: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiService.get(`/courses${queryString ? `?${queryString}` : ''}`);
  },
  getById: (id) => apiService.get(`/courses/${id}`),
  create: (data) => apiService.post('/courses', data),
  update: (id, data) => apiService.put(`/courses/${id}`, data),
  delete: (id) => apiService.delete(`/courses/${id}`),
  search: (term) => apiService.get(`/courses/search/${encodeURIComponent(term)}`),
  getStats: () => apiService.get('/courses/stats')
};

// Fee API
export const feeApi = {
  list: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiService.get(`/fees${queryString ? `?${queryString}` : ''}`);
  },
  getById: (id) => apiService.get(`/fees/${id}`),
  create: (data) => apiService.post('/fees', data),
  update: (id, data) => apiService.put(`/fees/${id}`, data),
  delete: (id) => apiService.delete(`/fees/${id}`),
  search: (term) => apiService.get(`/fees/search/${encodeURIComponent(term)}`),
  getStats: () => apiService.get('/fees/stats')
};

// Attendance API
export const attendanceApi = {
  list: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiService.get(`/attendance${queryString ? `?${queryString}` : ''}`);
  },
  getById: (id) => apiService.get(`/attendance/${id}`),
  create: (data) => apiService.post('/attendance', data),
  update: (id, data) => apiService.put(`/attendance/${id}`, data),
  delete: (id) => apiService.delete(`/attendance/${id}`),
  search: (term) => apiService.get(`/attendance/search/${encodeURIComponent(term)}`),
  getStats: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiService.get(`/attendance/stats${queryString ? `?${queryString}` : ''}`);
  }
};

// Exams API
export const examApi = {
  list: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiService.get(`/exams${queryString ? `?${queryString}` : ''}`);
  },
  getById: (id) => apiService.get(`/exams/${id}`),
  create: (data) => apiService.post('/exams', data),
  update: (id, data) => apiService.put(`/exams/${id}`, data),
  delete: (id) => apiService.delete(`/exams/${id}`),
  search: (term) => apiService.get(`/exams/search/${encodeURIComponent(term)}`),
  getStats: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiService.get(`/exams/stats${queryString ? `?${queryString}` : ''}`);
  }
};

// Health check
export const healthApi = {
  check: () => apiService.get('/health')
};

// Dashboard API - aggregated endpoints for dashboard data
export const dashboardApi = {
  getAdminStats: async () => {
    try {
      const [studentStats, facultyStats, courseStats] = await Promise.all([
        studentApi.getStats(),
        facultyApi.getStats(),
        courseApi.getStats()
      ]);
      
      return {
        students: studentStats.data || {},
        faculty: facultyStats.data || {},
        courses: courseStats.data || {}
      };
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      throw error;
    }
  }
};

export default apiService;

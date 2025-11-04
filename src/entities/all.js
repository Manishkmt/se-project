// Real API integration with fallback mock data for development
import { studentApi, facultyApi, courseApi, feeApi, attendanceApi, examApi, healthApi } from '../services/api.js';

// Fallback mock data in case backend is unavailable
// Starting with empty data - users will add all records manually
const mockStudents = [
  // No mock students - empty system
];

const mockFaculty = [
  // No mock faculty - empty system
];

const mockCourses = [
  // No mock courses - empty system
];

const mockFees = [
  // No mock fees - empty system
];

const mockAttendance = [
  // Minimal mock attendance for offline mode
  {
    id: 'A1',
    student_id: 'STU2024001',
    student_name: 'John Doe',
    course: 'CS101',
    date: new Date().toISOString(),
    status: 'present',
    time: '09:00 AM'
  }
];

const mockExams = [
  // Minimal mock exams for offline mode
  {
    id: 'E1',
    student_id: 'STU2024001',
    student_name: 'John Doe',
    course: 'CS101',
    exam_type: 'midterm',
    exam_date: new Date().toISOString(),
    score: 78,
    grade: 'B',
    status: 'pass'
  }
];

const mockUser = {
  id: '1',
  full_name: 'Admin User',
  email: 'admin@university.edu',
  role: 'admin'
};

// Check if backend is available
let backendAvailable = true;
const checkBackend = async () => {
  try {
    await healthApi.check();
    return true;
  } catch (error) {
    console.warn('Backend not available, using mock data:', error.message);
    return false;
  }
};

// Initialize backend availability check
checkBackend().then(available => {
  backendAvailable = available;
});

export const Student = {
  list: async (params = {}) => {
    try {
      if (backendAvailable) {
        const response = await studentApi.list(params);
        return response.data || [];
      }
    } catch (error) {
      console.warn('Failed to fetch students from backend, using mock data:', error.message);
      backendAvailable = false;
    }
    return mockStudents;
  },
  
  getById: async (id) => {
    try {
      if (backendAvailable) {
        const response = await studentApi.getById(id);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to fetch student from backend:', error.message);
    }
    return mockStudents.find(s => s.id === id);
  },
  
  create: async (data) => {
    try {
      if (backendAvailable) {
        const response = await studentApi.create(data);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to create student in backend:', error.message);
    }
    return { id: Date.now().toString(), ...data };
  },
  
  update: async (id, data) => {
    try {
      if (backendAvailable) {
        const response = await studentApi.update(id, data);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to update student in backend:', error.message);
    }
    return { id, ...data };
  },
  
  delete: async (id) => {
    try {
      if (backendAvailable) {
        const response = await studentApi.delete(id);
        return response;
      }
    } catch (error) {
      console.warn('Failed to delete student in backend:', error.message);
    }
    return { success: true };
  },
  
  search: async (term) => {
    try {
      if (backendAvailable) {
        const response = await studentApi.search(term);
        return response.data || [];
      }
    } catch (error) {
      console.warn('Failed to search students in backend:', error.message);
    }
    return mockStudents.filter(s => 
      s.first_name.toLowerCase().includes(term.toLowerCase()) ||
      s.last_name.toLowerCase().includes(term.toLowerCase()) ||
      s.email.toLowerCase().includes(term.toLowerCase()) ||
      s.student_id.toLowerCase().includes(term.toLowerCase())
    );
  },
  
  getStats: async () => {
    try {
      if (backendAvailable) {
        const response = await studentApi.getStats();
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to get student stats from backend:', error.message);
    }
    // Return mock stats
    return {
      total_students: mockStudents.length,
      by_program: mockStudents.reduce((acc, s) => ({ ...acc, [s.program]: (acc[s.program] || 0) + 1 }), {}),
      by_year_level: mockStudents.reduce((acc, s) => ({ ...acc, [s.year_level]: (acc[s.year_level] || 0) + 1 }), {}),
      by_status: mockStudents.reduce((acc, s) => ({ ...acc, [s.admission_status]: (acc[s.admission_status] || 0) + 1 }), {})
    };
  }
};

export const Faculty = {
  list: async (params = {}) => {
    try {
      if (backendAvailable) {
        const response = await facultyApi.list(params);
        return response.data || [];
      }
    } catch (error) {
      console.warn('Failed to fetch faculty from backend:', error.message);
      backendAvailable = false;
    }
    return mockFaculty;
  },
  
  getById: async (id) => {
    try {
      if (backendAvailable) {
        const response = await facultyApi.getById(id);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to fetch faculty member from backend:', error.message);
    }
    return mockFaculty.find(f => f.id === id);
  },
  
  create: async (data) => {
    try {
      if (backendAvailable) {
        const response = await facultyApi.create(data);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to create faculty in backend:', error.message);
      throw error; // Re-throw to show validation errors in UI
    }
    return { id: Date.now().toString(), ...data };
  },
  
  update: async (id, data) => {
    try {
      if (backendAvailable) {
        const response = await facultyApi.update(id, data);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to update faculty in backend:', error.message);
      throw error; // Re-throw to show validation errors in UI
    }
    return { id, ...data };
  },
  
  delete: async (id) => {
    try {
      if (backendAvailable) {
        const response = await facultyApi.delete(id);
        return response;
      }
    } catch (error) {
      console.warn('Failed to delete faculty in backend:', error.message);
      throw error; // Re-throw to show constraint errors in UI
    }
    return { success: true };
  },
  
  search: async (term) => {
    try {
      if (backendAvailable) {
        const response = await facultyApi.search(term);
        return response.data || [];
      }
    } catch (error) {
      console.warn('Failed to search faculty in backend:', error.message);
    }
    return mockFaculty.filter(f => 
      f.first_name.toLowerCase().includes(term.toLowerCase()) ||
      f.last_name.toLowerCase().includes(term.toLowerCase()) ||
      f.email.toLowerCase().includes(term.toLowerCase()) ||
      f.faculty_id.toLowerCase().includes(term.toLowerCase())
    );
  },
  
  getStats: async () => {
    try {
      if (backendAvailable) {
        const response = await facultyApi.getStats();
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to get faculty stats from backend:', error.message);
    }
    // Return mock stats
    return {
      total_faculty: mockFaculty.length,
      by_department: mockFaculty.reduce((acc, f) => ({ ...acc, [f.department]: (acc[f.department] || 0) + 1 }), {}),
      by_position: mockFaculty.reduce((acc, f) => ({ ...acc, [f.position]: (acc[f.position] || 0) + 1 }), {}),
      by_status: mockFaculty.reduce((acc, f) => ({ ...acc, [f.status]: (acc[f.status] || 0) + 1 }), {})
    };
  }
};

export const Course = {
  list: async (params = {}) => {
    try {
      if (backendAvailable) {
        const response = await courseApi.list(params);
        return response.data || [];
      }
    } catch (error) {
      console.warn('Failed to fetch courses from backend:', error.message);
      backendAvailable = false;
    }
    return mockCourses;
  },
  
  getById: async (id) => {
    try {
      if (backendAvailable) {
        const response = await courseApi.getById(id);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to fetch course from backend:', error.message);
    }
    return mockCourses.find(c => c.id === id);
  },
  
  create: async (data) => {
    try {
      if (backendAvailable) {
        const response = await courseApi.create(data);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to create course in backend:', error.message);
      throw error; // Re-throw to show validation errors in UI
    }
    return { id: Date.now().toString(), ...data };
  },
  
  update: async (id, data) => {
    try {
      if (backendAvailable) {
        const response = await courseApi.update(id, data);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to update course in backend:', error.message);
      throw error; // Re-throw to show validation errors in UI
    }
    return { id, ...data };
  },
  
  delete: async (id) => {
    try {
      if (backendAvailable) {
        const response = await courseApi.delete(id);
        return response;
      }
    } catch (error) {
      console.warn('Failed to delete course in backend:', error.message);
      throw error; // Re-throw to show constraint errors in UI
    }
    return { success: true };
  },
  
  search: async (term) => {
    try {
      if (backendAvailable) {
        const response = await courseApi.search(term);
        return response.data || [];
      }
    } catch (error) {
      console.warn('Failed to search courses in backend:', error.message);
    }
    return mockCourses.filter(c => 
      c.course_code.toLowerCase().includes(term.toLowerCase()) ||
      c.course_name.toLowerCase().includes(term.toLowerCase()) ||
      c.department.toLowerCase().includes(term.toLowerCase())
    );
  },
  
  getStats: async () => {
    try {
      if (backendAvailable) {
        const response = await courseApi.getStats();
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to get course stats from backend:', error.message);
    }
    // Return mock stats
    return {
      total_courses: mockCourses.length,
      total_enrollments: mockCourses.reduce((acc, c) => acc + (c.enrolled_students || 0), 0),
      average_enrollment: mockCourses.length > 0 ? mockCourses.reduce((acc, c) => acc + (c.enrolled_students || 0), 0) / mockCourses.length : 0,
      by_department: mockCourses.reduce((acc, c) => ({ ...acc, [c.department]: (acc[c.department] || 0) + 1 }), {}),
      by_semester: mockCourses.reduce((acc, c) => ({ ...acc, [c.semester]: (acc[c.semester] || 0) + 1 }), {}),
      by_status: mockCourses.reduce((acc, c) => ({ ...acc, [c.status]: (acc[c.status] || 0) + 1 }), {})
    };
  }
};

export const Fee = {
  list: async (params = {}) => {
    try {
      if (backendAvailable) {
        const response = await feeApi.list(params);
        return response.data || [];
      }
    } catch (error) {
      console.warn('Failed to fetch fees from backend:', error.message);
      backendAvailable = false;
    }
    return mockFees;
  },
  
  getById: async (id) => {
    try {
      if (backendAvailable) {
        const response = await feeApi.getById(id);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to fetch fee from backend:', error.message);
    }
    return mockFees.find(f => f.id === id);
  },
  
  create: async (data) => {
    try {
      if (backendAvailable) {
        const response = await feeApi.create(data);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to create fee in backend:', error.message);
      throw error;
    }
    return { id: Date.now().toString(), ...data };
  },
  
  update: async (id, data) => {
    try {
      if (backendAvailable) {
        const response = await feeApi.update(id, data);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to update fee in backend:', error.message);
      throw error;
    }
    return { id, ...data };
  },
  
  delete: async (id) => {
    try {
      if (backendAvailable) {
        const response = await feeApi.delete(id);
        return response;
      }
    } catch (error) {
      console.warn('Failed to delete fee in backend:', error.message);
      throw error;
    }
    return { success: true };
  },
  
  search: async (term) => {
    try {
      if (backendAvailable) {
        const response = await feeApi.search(term);
        return response.data || [];
      }
    } catch (error) {
      console.warn('Failed to search fees in backend:', error.message);
    }
    return mockFees.filter(f => 
      f.student_id.toLowerCase().includes(term.toLowerCase()) ||
      f.fee_type.toLowerCase().includes(term.toLowerCase()) ||
      f.status.toLowerCase().includes(term.toLowerCase())
    );
  },
  
  getStats: async () => {
    try {
      if (backendAvailable) {
        const response = await feeApi.getStats();
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to get fee stats from backend:', error.message);
    }
    return {
      total_fees: mockFees.length,
      total_amount: mockFees.reduce((sum, f) => sum + Number(f.amount || 0), 0),
      total_paid: mockFees.reduce((sum, f) => sum + Number(f.paid_amount || 0), 0),
      total_balance: mockFees.reduce((sum, f) => sum + Number(f.amount || 0), 0) - mockFees.reduce((sum, f) => sum + Number(f.paid_amount || 0), 0),
      by_status: mockFees.reduce((acc, f) => ({ ...acc, [f.status]: (acc[f.status] || 0) + 1 }), {}),
      by_fee_type: mockFees.reduce((acc, f) => ({ ...acc, [f.fee_type]: (acc[f.fee_type] || 0) + Number(f.amount || 0) }), {})
    };
  }
};

export const Attendance = {
  list: async (params = {}) => {
    try {
      if (backendAvailable) {
        const response = await attendanceApi.list(params);
        return response.data || [];
      }
    } catch (error) {
      console.warn('Failed to fetch attendance from backend:', error.message);
      backendAvailable = false;
    }
    return mockAttendance;
  },

  getById: async (id) => {
    try {
      if (backendAvailable) {
        const response = await attendanceApi.getById(id);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to fetch attendance record from backend:', error.message);
    }
    return mockAttendance.find(r => r.id === id);
  },

  create: async (data) => {
    try {
      if (backendAvailable) {
        const response = await attendanceApi.create(data);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to create attendance in backend:', error.message);
      throw error;
    }
    return { id: Date.now().toString(), ...data };
  },

  update: async (id, data) => {
    try {
      if (backendAvailable) {
        const response = await attendanceApi.update(id, data);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to update attendance in backend:', error.message);
      throw error;
    }
    return { id, ...data };
  },

  delete: async (id) => {
    try {
      if (backendAvailable) {
        const response = await attendanceApi.delete(id);
        return response;
      }
    } catch (error) {
      console.warn('Failed to delete attendance in backend:', error.message);
      throw error;
    }
    return { success: true };
  },

  search: async (term) => {
    try {
      if (backendAvailable) {
        const response = await attendanceApi.search(term);
        return response.data || [];
      }
    } catch (error) {
      console.warn('Failed to search attendance in backend:', error.message);
    }
    const s = term.toLowerCase();
    return mockAttendance.filter(r =>
      r.student_id.toLowerCase().includes(s) ||
      (r.student_name || '').toLowerCase().includes(s) ||
      r.course.toLowerCase().includes(s) ||
      r.status.toLowerCase().includes(s)
    );
  },

  getStats: async (params = {}) => {
    try {
      if (backendAvailable) {
        const response = await attendanceApi.getStats(params);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to get attendance stats from backend:', error.message);
    }
    const total = mockAttendance.length;
    const byStatus = mockAttendance.reduce((acc, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1;
      return acc;
    }, {});
    const presentRate = total ? Math.round(((byStatus.present || 0) / total) * 100) : 0;
    const lateRate = total ? Math.round(((byStatus.late || 0) / total) * 100) : 0;
    const absentRate = total ? Math.round(((byStatus.absent || 0) / total) * 100) : 0;
    return {
      total_records: total,
      by_status: byStatus,
      rates: { present: presentRate, late: lateRate, absent: absentRate }
    };
  }
};

export const Exam = {
  list: async (params = {}) => {
    try {
      if (backendAvailable) {
        const response = await examApi.list(params);
        return response.data || [];
      }
    } catch (error) {
      console.warn('Failed to fetch exams from backend:', error.message);
      backendAvailable = false;
    }
    return mockExams;
  },

  getById: async (id) => {
    try {
      if (backendAvailable) {
        const response = await examApi.getById(id);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to fetch exam record from backend:', error.message);
    }
    return mockExams.find(r => r.id === id);
  },

  create: async (data) => {
    try {
      if (backendAvailable) {
        const response = await examApi.create(data);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to create exam in backend:', error.message);
      throw error;
    }
    return { id: Date.now().toString(), ...data };
  },

  update: async (id, data) => {
    try {
      if (backendAvailable) {
        const response = await examApi.update(id, data);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to update exam in backend:', error.message);
      throw error;
    }
    return { id, ...data };
  },

  delete: async (id) => {
    try {
      if (backendAvailable) {
        const response = await examApi.delete(id);
        return response;
      }
    } catch (error) {
      console.warn('Failed to delete exam in backend:', error.message);
      throw error;
    }
    return { success: true };
  },

  search: async (term) => {
    try {
      if (backendAvailable) {
        const response = await examApi.search(term);
        return response.data || [];
      }
    } catch (error) {
      console.warn('Failed to search exams in backend:', error.message);
    }
    const s = term.toLowerCase();
    return mockExams.filter(r =>
      r.student_id.toLowerCase().includes(s) ||
      (r.student_name || '').toLowerCase().includes(s) ||
      r.course.toLowerCase().includes(s) ||
      r.exam_type.toLowerCase().includes(s) ||
      (r.status || '').toLowerCase().includes(s)
    );
  },

  getStats: async (params = {}) => {
    try {
      if (backendAvailable) {
        const response = await examApi.getStats(params);
        return response.data;
      }
    } catch (error) {
      console.warn('Failed to get exam stats from backend:', error.message);
    }
    const total = mockExams.length;
    const avgScore = total ? Math.round((mockExams.reduce((sum, r) => sum + Number(r.score || 0), 0) / total) * 100) / 100 : 0;
    const passCount = mockExams.filter(r => r.status === 'pass').length;
    const failCount = mockExams.filter(r => r.status === 'fail').length;
    const pendingCount = mockExams.filter(r => r.status === 'pending').length;
    const byCourse = mockExams.reduce((acc, r) => {
      acc[r.course] = acc[r.course] || { count: 0, avg_score: 0 };
      acc[r.course].count += 1;
      acc[r.course].avg_score = Math.round(((acc[r.course].avg_score * (acc[r.course].count - 1) + Number(r.score || 0)) / acc[r.course].count) * 100) / 100;
      return acc;
    }, {});
    return {
      total_exams: total,
      average_score: avgScore,
      pass_count: passCount,
      fail_count: failCount,
      pending_count: pendingCount,
      by_course: byCourse
    };
  }
};

export const User = {
  me: () => Promise.resolve(mockUser),
  login: () => Promise.resolve(mockUser),
  logout: () => Promise.resolve({ success: true })
};

// Export backend availability for components to check
export const isBackendAvailable = () => backendAvailable;

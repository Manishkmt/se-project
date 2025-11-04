import express from 'express';
import { body, validationResult } from 'express-validator';
import { database, findById, deleteById, create, update, findByField } from '../data/database.js';

const router = express.Router();

// Validation middleware for creating/updating students
const validateStudent = [
  body('first_name')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  body('last_name')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail()
    .custom((email, { req }) => {
      // Check if email already exists (exclude current student for updates)
      const existingStudent = findByField('students', 'email', email);
      if (existingStudent && existingStudent.id !== req.params.id) {
        throw new Error('Email already exists');
      }
      return true;
    }),
  body('student_id')
    .trim()
    .notEmpty()
    .withMessage('Student ID is required')
    .matches(/^STU\d{7}$/)
    .withMessage('Student ID must follow format STU followed by 7 digits (e.g., STU2024001)')
    .custom((studentId, { req }) => {
      // Check if student ID already exists (exclude current student for updates)
      const existingStudent = findByField('students', 'student_id', studentId);
      if (existingStudent && existingStudent.id !== req.params.id) {
        throw new Error('Student ID already exists');
      }
      return true;
    }),
  body('phone')
    .optional()
    .trim()
    .isMobilePhone('any')
    .withMessage('Valid phone number is required'),
  body('program')
    .trim()
    .notEmpty()
    .withMessage('Program is required')
    .isIn(['Computer Science', 'Business Administration', 'Engineering', 'Medicine', 'Arts', 'Sciences'])
    .withMessage('Program must be one of: Computer Science, Business Administration, Engineering, Medicine, Arts, Sciences'),
  body('year_level')
    .trim()
    .notEmpty()
    .withMessage('Year level is required')
    .isIn(['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year'])
    .withMessage('Year level must be one of: 1st Year, 2nd Year, 3rd Year, 4th Year, 5th Year'),
  body('admission_status')
    .optional()
    .isIn(['pending', 'approved', 'rejected', 'suspended'])
    .withMessage('Admission status must be one of: pending, approved, rejected, suspended'),
  body('admission_date')
    .optional()
    .isISO8601()
    .withMessage('Admission date must be a valid date')
];

// GET /api/students - Get all students with optional search and pagination
router.get('/', (req, res) => {
  try {
    const { search, program, year_level, status, page = 1, limit = 10 } = req.query;
    let students = [...database.students];
    
    // Apply search filter
    if (search) {
      const searchLower = search.toLowerCase();
      students = students.filter(student => 
        student.first_name.toLowerCase().includes(searchLower) ||
        student.last_name.toLowerCase().includes(searchLower) ||
        student.email.toLowerCase().includes(searchLower) ||
        student.student_id.toLowerCase().includes(searchLower)
      );
    }
    
    // Apply program filter
    if (program) {
      students = students.filter(student => student.program === program);
    }
    
    // Apply year level filter
    if (year_level) {
      students = students.filter(student => student.year_level === year_level);
    }
    
    // Apply status filter
    if (status) {
      students = students.filter(student => student.admission_status === status);
    }
    
    // Apply pagination
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const endIndex = startIndex + parseInt(limit);
    const paginatedStudents = students.slice(startIndex, endIndex);
    
    res.json({
      success: true,
      data: paginatedStudents,
      pagination: {
        current_page: parseInt(page),
        per_page: parseInt(limit),
        total_records: students.length,
        total_pages: Math.ceil(students.length / parseInt(limit))
      },
      filters_applied: {
        search: search || null,
        program: program || null,
        year_level: year_level || null,
        status: status || null
      }
    });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch students',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// GET /api/students/search/:term - Search students by name, email, or student ID
router.get('/search/:term', (req, res) => {
  try {
    const { term } = req.params;
    
    if (!term || term.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search term must be at least 2 characters long'
      });
    }
    
    const searchTerm = term.toLowerCase().trim();
    const matchingStudents = database.students.filter(student => 
      student.first_name.toLowerCase().includes(searchTerm) ||
      student.last_name.toLowerCase().includes(searchTerm) ||
      student.email.toLowerCase().includes(searchTerm) ||
      student.student_id.toLowerCase().includes(searchTerm)
    );
    
    res.json({
      success: true,
      data: matchingStudents,
      search_term: term,
      results_count: matchingStudents.length
    });
  } catch (error) {
    console.error('Error searching students:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search students',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// GET /api/students/stats - Get student statistics
router.get('/stats', (req, res) => {
  try {
    const students = database.students;
    
    // Calculate statistics
    const totalStudents = students.length;
    const programCounts = students.reduce((acc, student) => {
      acc[student.program] = (acc[student.program] || 0) + 1;
      return acc;
    }, {});
    
    const yearLevelCounts = students.reduce((acc, student) => {
      acc[student.year_level] = (acc[student.year_level] || 0) + 1;
      return acc;
    }, {});
    
    const statusCounts = students.reduce((acc, student) => {
      acc[student.admission_status] = (acc[student.admission_status] || 0) + 1;
      return acc;
    }, {});
    
    res.json({
      success: true,
      data: {
        total_students: totalStudents,
        by_program: programCounts,
        by_year_level: yearLevelCounts,
        by_status: statusCounts,
        generated_at: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error getting student statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get student statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// GET /api/students/:id - Get student by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const student = findById('students', id);
    
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }
    
    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    console.error('Error fetching student:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch student',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// POST /api/students - Create new student (Add Student)
router.post('/', validateStudent, async (req, res) => {
  try {
    // Validate request data
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map(error => ({
          field: error.path,
          message: error.msg,
          value: error.value
        }))
      });
    }

    // Prepare student data with defaults
    const studentData = {
      first_name: req.body.first_name.trim(),
      last_name: req.body.last_name.trim(),
      email: req.body.email.toLowerCase().trim(),
      student_id: req.body.student_id.trim().toUpperCase(),
      phone: req.body.phone ? req.body.phone.trim() : null,
      program: req.body.program.trim(),
      year_level: req.body.year_level.trim(),
      admission_status: req.body.admission_status || 'pending',
      admission_date: req.body.admission_date || new Date().toISOString().split('T')[0]
    };

    // Create the student
    const newStudent = create('students', studentData);
    
    // Log the creation for audit purposes
    console.log(`New student created: ${newStudent.student_id} - ${newStudent.first_name} ${newStudent.last_name}`);
    
    res.status(201).json({
      success: true,
      message: `Student ${newStudent.first_name} ${newStudent.last_name} added successfully`,
      data: newStudent,
      operation: 'add_student'
    });
  } catch (error) {
    console.error('Error creating student:', error);
    
    // Handle specific database errors
    if (error.message.includes('already exists')) {
      return res.status(409).json({
        success: false,
        message: 'Student already exists',
        error: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to add student',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
      operation: 'add_student'
    });
  }
});

// PUT /api/students/:id - Update student
router.put('/:id', validateStudent, (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const existingStudent = findById('students', id);
    
    if (!existingStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }
    
    const updatedStudent = update('students', id, req.body);
    
    res.json({
      success: true,
      message: 'Student updated successfully',
      data: updatedStudent
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update student',
      error: error.message
    });
  }
});

// DELETE /api/students/:id - Delete student (Remove Student)
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate student ID format
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Student ID is required'
      });
    }
    
    // Find the student to be deleted
    const existingStudent = findById('students', id);
    
    if (!existingStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
        student_id: id
      });
    }
    
    // Check for any dependencies (e.g., enrolled courses)
    // This is a safety check to prevent data inconsistency
    const enrolledCourses = database.courses.filter(course => 
      course.enrolled_students_list && course.enrolled_students_list.includes(existingStudent.student_id)
    );
    
    // Allow deletion with warning if student has enrolled courses
    if (enrolledCourses.length > 0) {
      console.log(`Warning: Deleting student ${existingStudent.student_id} who is enrolled in ${enrolledCourses.length} course(s)`);
    }
    
    // Perform the deletion
    const deletedStudent = deleteById('students', id);
    
    if (!deletedStudent) {
      return res.status(500).json({
        success: false,
        message: 'Failed to delete student - student may have already been removed'
      });
    }
    
    // Log the deletion for audit purposes
    console.log(`Student removed: ${deletedStudent.student_id} - ${deletedStudent.first_name} ${deletedStudent.last_name}`);
    
    res.json({
      success: true,
      message: `Student ${deletedStudent.first_name} ${deletedStudent.last_name} removed successfully`,
      data: {
        deleted_student: {
          id: deletedStudent.id,
          student_id: deletedStudent.student_id,
          name: `${deletedStudent.first_name} ${deletedStudent.last_name}`,
          email: deletedStudent.email,
          program: deletedStudent.program
        },
        enrolled_courses_affected: enrolledCourses.length,
        deletion_timestamp: new Date().toISOString()
      },
      operation: 'remove_student'
    });
  } catch (error) {
    console.error('Error deleting student:', error);
    
    res.status(500).json({
      success: false,
      message: 'Failed to remove student',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
      operation: 'remove_student'
    });
  }
});


// PATCH /api/students/:id/status - Update student admission status
router.patch('/:id/status', [
  body('admission_status')
    .isIn(['pending', 'approved', 'rejected', 'suspended'])
    .withMessage('Status must be one of: pending, approved, rejected, suspended')
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    
    const { id } = req.params;
    const { admission_status } = req.body;
    
    const existingStudent = findById('students', id);
    if (!existingStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }
    
    const updatedStudent = update('students', id, { admission_status });
    
    console.log(`Student status updated: ${updatedStudent.student_id} - Status changed to ${admission_status}`);
    
    res.json({
      success: true,
      message: `Student status updated to ${admission_status}`,
      data: updatedStudent
    });
  } catch (error) {
    console.error('Error updating student status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update student status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

export default router;

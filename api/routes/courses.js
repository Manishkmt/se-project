import express from 'express';
import { body, validationResult } from 'express-validator';
import { database, findById, deleteById, create, update, findByField } from '../data/database.js';

const router = express.Router();

// Validation middleware for creating/updating courses
const validateCourse = [
  body('course_code')
    .trim()
    .notEmpty()
    .withMessage('Course code is required')
    .matches(/^[A-Z]{2,4}\d{3}$/)
    .withMessage('Course code must follow format (2-4 letters + 3 digits, e.g., CS101, MATH201)')
    .custom((courseCode, { req }) => {
      // Check if course code already exists (exclude current course for updates)
      const existingCourse = findByField('courses', 'course_code', courseCode);
      if (existingCourse && existingCourse.id !== req.params.id) {
        throw new Error('Course code already exists');
      }
      return true;
    }),
  body('course_name')
    .trim()
    .notEmpty()
    .withMessage('Course name is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Course name must be between 3 and 100 characters'),
  body('department')
    .trim()
    .notEmpty()
    .withMessage('Department is required')
    .isIn(['Computer Science', 'Business Administration', 'Engineering', 'Medicine', 'Arts', 'Sciences'])
    .withMessage('Department must be one of: Computer Science, Business Administration, Engineering, Medicine, Arts, Sciences'),
  body('credits')
    .isInt({ min: 1, max: 6 })
    .withMessage('Credits must be a number between 1 and 6'),
  body('semester')
    .trim()
    .notEmpty()
    .withMessage('Semester is required')
    .matches(/^(Fall|Spring|Summer)\s\d{4}$/)
    .withMessage('Semester must follow format "Season YYYY" (e.g., Fall 2024)'),
  body('instructor_id')
    .optional()
    .trim()
    .custom((instructorId) => {
      if (instructorId) {
        const faculty = findByField('faculty', 'faculty_id', instructorId);
        if (!faculty) {
          throw new Error('Instructor not found in faculty database');
        }
      }
      return true;
    }),
  body('max_students')
    .optional()
    .isInt({ min: 1, max: 500 })
    .withMessage('Maximum students must be between 1 and 500'),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'cancelled'])
    .withMessage('Status must be one of: active, inactive, cancelled')
];

// GET /api/courses - Get all courses with optional search and pagination
router.get('/', (req, res) => {
  try {
    const { search, department, semester, status, instructor_id, page = 1, limit = 10 } = req.query;
    let courses = [...database.courses];
    
    // Apply search filter
    if (search) {
      const searchLower = search.toLowerCase();
      courses = courses.filter(course => 
        course.course_code.toLowerCase().includes(searchLower) ||
        course.course_name.toLowerCase().includes(searchLower) ||
        course.department.toLowerCase().includes(searchLower)
      );
    }
    
    // Apply department filter
    if (department) {
      courses = courses.filter(course => course.department === department);
    }
    
    // Apply semester filter
    if (semester) {
      courses = courses.filter(course => course.semester === semester);
    }
    
    // Apply status filter
    if (status) {
      courses = courses.filter(course => course.status === status);
    }
    
    // Apply instructor filter
    if (instructor_id) {
      courses = courses.filter(course => course.instructor_id === instructor_id);
    }
    
    // Apply pagination
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const endIndex = startIndex + parseInt(limit);
    const paginatedCourses = courses.slice(startIndex, endIndex);
    
    res.json({
      success: true,
      data: paginatedCourses,
      pagination: {
        current_page: parseInt(page),
        per_page: parseInt(limit),
        total_records: courses.length,
        total_pages: Math.ceil(courses.length / parseInt(limit))
      },
      filters_applied: {
        search: search || null,
        department: department || null,
        semester: semester || null,
        status: status || null,
        instructor_id: instructor_id || null
      }
    });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch courses',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// GET /api/courses/search/:term - Search courses by code, name, or department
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
    const matchingCourses = database.courses.filter(course => 
      course.course_code.toLowerCase().includes(searchTerm) ||
      course.course_name.toLowerCase().includes(searchTerm) ||
      course.department.toLowerCase().includes(searchTerm)
    );
    
    res.json({
      success: true,
      data: matchingCourses,
      search_term: term,
      results_count: matchingCourses.length
    });
  } catch (error) {
    console.error('Error searching courses:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search courses',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// GET /api/courses/stats - Get course statistics
router.get('/stats', (req, res) => {
  try {
    const courses = database.courses;
    
    // Calculate statistics
    const totalCourses = courses.length;
    const departmentCounts = courses.reduce((acc, course) => {
      acc[course.department] = (acc[course.department] || 0) + 1;
      return acc;
    }, {});
    
    const semesterCounts = courses.reduce((acc, course) => {
      acc[course.semester] = (acc[course.semester] || 0) + 1;
      return acc;
    }, {});
    
    const statusCounts = courses.reduce((acc, course) => {
      acc[course.status] = (acc[course.status] || 0) + 1;
      return acc;
    }, {});
    
    const creditDistribution = courses.reduce((acc, course) => {
      const credits = `${course.credits} credits`;
      acc[credits] = (acc[credits] || 0) + 1;
      return acc;
    }, {});
    
    const totalEnrollments = courses.reduce((acc, course) => acc + (course.enrolled_students || 0), 0);
    const averageEnrollment = totalCourses > 0 ? (totalEnrollments / totalCourses).toFixed(2) : 0;
    
    res.json({
      success: true,
      data: {
        total_courses: totalCourses,
        total_enrollments: totalEnrollments,
        average_enrollment: parseFloat(averageEnrollment),
        by_department: departmentCounts,
        by_semester: semesterCounts,
        by_status: statusCounts,
        by_credits: creditDistribution,
        generated_at: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error getting course statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get course statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// GET /api/courses/:id - Get course by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const course = findById('courses', id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    res.json({
      success: true,
      data: course
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch course',
      error: error.message
    });
  }
});

// POST /api/courses - Create new course
router.post('/', validateCourse, async (req, res) => {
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

    // Prepare course data with defaults
    const courseData = {
      course_code: req.body.course_code.trim().toUpperCase(),
      course_name: req.body.course_name.trim(),
      department: req.body.department.trim(),
      credits: parseInt(req.body.credits),
      semester: req.body.semester.trim(),
      instructor_id: req.body.instructor_id ? req.body.instructor_id.trim() : null,
      max_students: req.body.max_students ? parseInt(req.body.max_students) : 30,
      enrolled_students: 0,
      status: req.body.status || 'active'
    };

    // Create the course
    const newCourse = create('courses', courseData);
    
    // Log the creation for audit purposes
    console.log(`New course created: ${newCourse.course_code} - ${newCourse.course_name}`);
    
    res.status(201).json({
      success: true,
      message: `Course ${newCourse.course_code} - ${newCourse.course_name} created successfully`,
      data: newCourse,
      operation: 'add_course'
    });
  } catch (error) {
    console.error('Error creating course:', error);
    
    // Handle specific database errors
    if (error.message.includes('already exists')) {
      return res.status(409).json({
        success: false,
        message: 'Course already exists',
        error: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to create course',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
      operation: 'add_course'
    });
  }
});

// PUT /api/courses/:id - Update course
router.put('/:id', validateCourse, (req, res) => {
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
    const existingCourse = findById('courses', id);
    
    if (!existingCourse) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    const updatedCourse = update('courses', id, req.body);
    
    res.json({
      success: true,
      message: 'Course updated successfully',
      data: updatedCourse
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update course',
      error: error.message
    });
  }
});

// DELETE /api/courses/:id - Delete course
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate course ID format
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Course ID is required'
      });
    }
    
    // Find the course to be deleted
    const existingCourse = findById('courses', id);
    
    if (!existingCourse) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
        course_id: id
      });
    }
    
    // Check if course has enrolled students
    if (existingCourse.enrolled_students > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete course with ${existingCourse.enrolled_students} enrolled student(s)`,
        course_code: existingCourse.course_code,
        enrolled_students: existingCourse.enrolled_students
      });
    }
    
    // Perform the deletion
    const deletedCourse = deleteById('courses', id);
    
    if (!deletedCourse) {
      return res.status(500).json({
        success: false,
        message: 'Failed to delete course - course may have already been removed'
      });
    }
    
    // Log the deletion for audit purposes
    console.log(`Course removed: ${deletedCourse.course_code} - ${deletedCourse.course_name}`);
    
    res.json({
      success: true,
      message: `Course ${deletedCourse.course_code} - ${deletedCourse.course_name} deleted successfully`,
      data: {
        deleted_course: {
          id: deletedCourse.id,
          course_code: deletedCourse.course_code,
          course_name: deletedCourse.course_name,
          department: deletedCourse.department,
          credits: deletedCourse.credits,
          semester: deletedCourse.semester
        },
        students_affected: 0,
        deletion_timestamp: new Date().toISOString()
      },
      operation: 'remove_course'
    });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete course',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
      operation: 'remove_course'
    });
  }
});

export default router;
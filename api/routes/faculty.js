import express from 'express';
import { body, validationResult } from 'express-validator';
import { database, findById, deleteById, create, update, findByField } from '../data/database.js';

const router = express.Router();

// Validation middleware for creating/updating faculty
const validateFaculty = [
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
      // Check if email already exists (exclude current faculty for updates)
      const existingFaculty = findByField('faculty', 'email', email);
      if (existingFaculty && existingFaculty.id !== req.params.id) {
        throw new Error('Email already exists');
      }
      return true;
    }),
  body('faculty_id')
    .trim()
    .notEmpty()
    .withMessage('Faculty ID is required')
    .matches(/^FAC\d{3,6}$/)
    .withMessage('Faculty ID must follow format FAC followed by 3-6 digits (e.g., FAC001)')
    .custom((facultyId, { req }) => {
      // Check if faculty ID already exists (exclude current faculty for updates)
      const existingFaculty = findByField('faculty', 'faculty_id', facultyId);
      if (existingFaculty && existingFaculty.id !== req.params.id) {
        throw new Error('Faculty ID already exists');
      }
      return true;
    }),
  body('phone')
    .optional()
    .trim()
    .isMobilePhone('any')
    .withMessage('Valid phone number is required'),
  body('department')
    .trim()
    .notEmpty()
    .withMessage('Department is required')
    .isIn(['Computer Science', 'Business Administration', 'Engineering', 'Medicine', 'Arts', 'Sciences'])
    .withMessage('Department must be one of: Computer Science, Business Administration, Engineering, Medicine, Arts, Sciences'),
  body('position')
    .trim()
    .notEmpty()
    .withMessage('Position is required')
    .isIn(['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer', 'Teaching Assistant'])
    .withMessage('Position must be one of: Professor, Associate Professor, Assistant Professor, Lecturer, Teaching Assistant'),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'on_leave'])
    .withMessage('Status must be one of: active, inactive, on_leave')
];

// GET /api/faculty - Get all faculty with optional search and pagination
router.get('/', (req, res) => {
  try {
    const { search, department, position, status, page = 1, limit = 10 } = req.query;
    let faculty = [...database.faculty];
    
    // Apply search filter
    if (search) {
      const searchLower = search.toLowerCase();
      faculty = faculty.filter(member => 
        member.first_name.toLowerCase().includes(searchLower) ||
        member.last_name.toLowerCase().includes(searchLower) ||
        member.email.toLowerCase().includes(searchLower) ||
        member.faculty_id.toLowerCase().includes(searchLower)
      );
    }
    
    // Apply department filter
    if (department) {
      faculty = faculty.filter(member => member.department === department);
    }
    
    // Apply position filter
    if (position) {
      faculty = faculty.filter(member => member.position === position);
    }
    
    // Apply status filter
    if (status) {
      faculty = faculty.filter(member => member.status === status);
    }
    
    // Apply pagination
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const endIndex = startIndex + parseInt(limit);
    const paginatedFaculty = faculty.slice(startIndex, endIndex);
    
    res.json({
      success: true,
      data: paginatedFaculty,
      pagination: {
        current_page: parseInt(page),
        per_page: parseInt(limit),
        total_records: faculty.length,
        total_pages: Math.ceil(faculty.length / parseInt(limit))
      },
      filters_applied: {
        search: search || null,
        department: department || null,
        position: position || null,
        status: status || null
      }
    });
  } catch (error) {
    console.error('Error fetching faculty:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch faculty',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// GET /api/faculty/search/:term - Search faculty by name, email, or faculty ID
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
    const matchingFaculty = database.faculty.filter(member => 
      member.first_name.toLowerCase().includes(searchTerm) ||
      member.last_name.toLowerCase().includes(searchTerm) ||
      member.email.toLowerCase().includes(searchTerm) ||
      member.faculty_id.toLowerCase().includes(searchTerm)
    );
    
    res.json({
      success: true,
      data: matchingFaculty,
      search_term: term,
      results_count: matchingFaculty.length
    });
  } catch (error) {
    console.error('Error searching faculty:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search faculty',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// GET /api/faculty/stats - Get faculty statistics
router.get('/stats', (req, res) => {
  try {
    const faculty = database.faculty;
    
    // Calculate statistics
    const totalFaculty = faculty.length;
    const departmentCounts = faculty.reduce((acc, member) => {
      acc[member.department] = (acc[member.department] || 0) + 1;
      return acc;
    }, {});
    
    const positionCounts = faculty.reduce((acc, member) => {
      acc[member.position] = (acc[member.position] || 0) + 1;
      return acc;
    }, {});
    
    const statusCounts = faculty.reduce((acc, member) => {
      acc[member.status] = (acc[member.status] || 0) + 1;
      return acc;
    }, {});
    
    res.json({
      success: true,
      data: {
        total_faculty: totalFaculty,
        by_department: departmentCounts,
        by_position: positionCounts,
        by_status: statusCounts,
        generated_at: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error getting faculty statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get faculty statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// GET /api/faculty/:id - Get faculty by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const faculty = findById('faculty', id);
    
    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: 'Faculty member not found'
      });
    }
    
    res.json({
      success: true,
      data: faculty
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch faculty member',
      error: error.message
    });
  }
});

// POST /api/faculty - Create new faculty
router.post('/', validateFaculty, async (req, res) => {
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

    // Prepare faculty data with defaults
    const facultyData = {
      first_name: req.body.first_name.trim(),
      last_name: req.body.last_name.trim(),
      email: req.body.email.toLowerCase().trim(),
      faculty_id: req.body.faculty_id.trim().toUpperCase(),
      phone: req.body.phone ? req.body.phone.trim() : null,
      department: req.body.department.trim(),
      position: req.body.position.trim(),
      status: req.body.status || 'active'
    };

    // Create the faculty member
    const newFaculty = create('faculty', facultyData);
    
    // Log the creation for audit purposes
    console.log(`New faculty member created: ${newFaculty.faculty_id} - ${newFaculty.first_name} ${newFaculty.last_name}`);
    
    res.status(201).json({
      success: true,
      message: `Faculty member ${newFaculty.first_name} ${newFaculty.last_name} added successfully`,
      data: newFaculty,
      operation: 'add_faculty'
    });
  } catch (error) {
    console.error('Error creating faculty member:', error);
    
    // Handle specific database errors
    if (error.message.includes('already exists')) {
      return res.status(409).json({
        success: false,
        message: 'Faculty member already exists',
        error: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to add faculty member',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
      operation: 'add_faculty'
    });
  }
});

// PUT /api/faculty/:id - Update faculty
router.put('/:id', validateFaculty, (req, res) => {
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
    const existingFaculty = findById('faculty', id);
    
    if (!existingFaculty) {
      return res.status(404).json({
        success: false,
        message: 'Faculty member not found'
      });
    }
    
    const updatedFaculty = update('faculty', id, req.body);
    
    res.json({
      success: true,
      message: 'Faculty member updated successfully',
      data: updatedFaculty
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update faculty member',
      error: error.message
    });
  }
});

// DELETE /api/faculty/:id - Delete faculty
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate faculty ID format
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Faculty ID is required'
      });
    }
    
    // Find the faculty member to be deleted
    const existingFaculty = findById('faculty', id);
    
    if (!existingFaculty) {
      return res.status(404).json({
        success: false,
        message: 'Faculty member not found',
        faculty_id: id
      });
    }
    
    // Check if faculty is assigned to any courses
    const assignedCourses = database.courses.filter(course => course.instructor_id === existingFaculty.faculty_id);
    if (assignedCourses.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete faculty member assigned to ${assignedCourses.length} course(s)`,
        assigned_courses: assignedCourses.map(course => ({
          id: course.id,
          course_code: course.course_code,
          course_name: course.course_name
        }))
      });
    }
    
    // Perform the deletion
    const deletedFaculty = deleteById('faculty', id);
    
    if (!deletedFaculty) {
      return res.status(500).json({
        success: false,
        message: 'Failed to delete faculty member - faculty may have already been removed'
      });
    }
    
    // Log the deletion for audit purposes
    console.log(`Faculty member removed: ${deletedFaculty.faculty_id} - ${deletedFaculty.first_name} ${deletedFaculty.last_name}`);
    
    res.json({
      success: true,
      message: `Faculty member ${deletedFaculty.first_name} ${deletedFaculty.last_name} removed successfully`,
      data: {
        deleted_faculty: {
          id: deletedFaculty.id,
          faculty_id: deletedFaculty.faculty_id,
          name: `${deletedFaculty.first_name} ${deletedFaculty.last_name}`,
          email: deletedFaculty.email,
          department: deletedFaculty.department,
          position: deletedFaculty.position
        },
        courses_affected: 0,
        deletion_timestamp: new Date().toISOString()
      },
      operation: 'remove_faculty'
    });
  } catch (error) {
    console.error('Error deleting faculty member:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete faculty member',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
      operation: 'remove_faculty'
    });
  }
});

export default router;
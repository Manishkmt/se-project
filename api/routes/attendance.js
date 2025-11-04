import express from 'express';
import { body, validationResult } from 'express-validator';
import { database, findById, deleteById, create, update, findByField } from '../data/database.js';

const router = express.Router();

const validateAttendance = [
  body('student_id')
    .trim()
    .notEmpty().withMessage('Student ID is required')
    .matches(/^STU\d{7}$/).withMessage('Student ID must follow format STU followed by 7 digits (e.g., STU2024001)')
    .custom((studentId) => {
      const student = findByField('students', 'student_id', studentId);
      if (!student) {
        throw new Error('Student not found');
      }
      return true;
    }),
  body('course')
    .trim()
    .notEmpty().withMessage('Course code is required')
    .custom((courseCode) => {
      const course = findByField('courses', 'course_code', courseCode);
      if (!course) {
        throw new Error('Course not found');
      }
      return true;
    }),
  body('date')
    .trim()
    .notEmpty().withMessage('Date is required')
    .isISO8601().withMessage('Date must be a valid ISO date'),
  body('status')
    .trim()
    .notEmpty().withMessage('Status is required')
    .isIn(['present', 'absent', 'late']).withMessage('Status must be one of: present, absent, late'),
  body('time')
    .optional()
    .isString().withMessage('Time must be a string')
];

// GET /api/attendance - list with filters and pagination
router.get('/', (req, res) => {
  try {
    const { search, status, student_id, course, date_from, date_to, page = 1, limit = 10 } = req.query;
    let records = [...database.attendance];

    // search across common fields
    if (search) {
      const s = String(search).toLowerCase();
      records = records.filter(r =>
        r.student_id.toLowerCase().includes(s) ||
        (r.student_name || '').toLowerCase().includes(s) ||
        r.course.toLowerCase().includes(s) ||
        r.status.toLowerCase().includes(s)
      );
    }

    if (status) records = records.filter(r => r.status === status);
    if (student_id) records = records.filter(r => r.student_id === student_id);
    if (course) records = records.filter(r => r.course === course);

    if (date_from) {
      const from = new Date(date_from);
      records = records.filter(r => new Date(r.date) >= from);
    }
    if (date_to) {
      const to = new Date(date_to);
      records = records.filter(r => new Date(r.date) <= to);
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;
    const paginated = records.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: paginated,
      pagination: {
        total_items: records.length,
        current_page: pageNum,
        page_size: limitNum,
        total_pages: Math.ceil(records.length / limitNum)
      }
    });
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch attendance' });
  }
});

// GET /api/attendance/search/:term
router.get('/search/:term', (req, res) => {
  try {
    const { term } = req.params;
    if (!term || term.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Search term must be at least 2 characters' });
    }
    const s = term.toLowerCase();
    const results = database.attendance.filter(r =>
      r.student_id.toLowerCase().includes(s) ||
      (r.student_name || '').toLowerCase().includes(s) ||
      r.course.toLowerCase().includes(s) ||
      r.status.toLowerCase().includes(s)
    );
    res.json({ success: true, data: results, results_count: results.length, search_term: term });
  } catch (error) {
    console.error('Error searching attendance:', error);
    res.status(500).json({ success: false, message: 'Failed to search attendance' });
  }
});

// GET /api/attendance/stats
router.get('/stats', (req, res) => {
  try {
    const { date } = req.query;
    let records = [...database.attendance];
    if (date) {
      const d = new Date(date).toDateString();
      records = records.filter(r => new Date(r.date).toDateString() === d);
    }
    const total = records.length;
    const byStatus = records.reduce((acc, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1;
      return acc;
    }, {});
    const presentRate = total ? Math.round(((byStatus.present || 0) / total) * 100) : 0;
    const lateRate = total ? Math.round(((byStatus.late || 0) / total) * 100) : 0;
    const absentRate = total ? Math.round(((byStatus.absent || 0) / total) * 100) : 0;

    res.json({
      success: true,
      data: {
        total_records: total,
        by_status: byStatus,
        rates: { present: presentRate, late: lateRate, absent: absentRate }
      }
    });
  } catch (error) {
    console.error('Error computing attendance stats:', error);
    res.status(500).json({ success: false, message: 'Failed to get attendance stats' });
  }
});

// GET /api/attendance/:id
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const record = findById('attendance', id);
  if (!record) return res.status(404).json({ success: false, message: 'Attendance record not found' });
  res.json({ success: true, data: record });
});

// POST /api/attendance
router.post('/', validateAttendance, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
  }
  const student = findByField('students', 'student_id', req.body.student_id.trim().toUpperCase());
  const data = {
    student_id: student.student_id,
    student_name: `${student.first_name} ${student.last_name}`,
    course: req.body.course.trim(),
    date: new Date(req.body.date).toISOString(),
    status: req.body.status.trim().toLowerCase(),
    time: req.body.time || null
  };
  const created = create('attendance', data);
  res.status(201).json({ success: true, message: 'Attendance recorded', data: created });
});

// PUT /api/attendance/:id
router.put('/:id', validateAttendance, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
  }
  const { id } = req.params;
  const existing = findById('attendance', id);
  if (!existing) return res.status(404).json({ success: false, message: 'Attendance record not found' });

  const student = findByField('students', 'student_id', req.body.student_id.trim().toUpperCase());
  const updated = update('attendance', id, {
    student_id: student.student_id,
    student_name: `${student.first_name} ${student.last_name}`,
    course: req.body.course.trim(),
    date: new Date(req.body.date).toISOString(),
    status: req.body.status.trim().toLowerCase(),
    time: req.body.time || null
  });
  res.json({ success: true, message: 'Attendance updated', data: updated });
});

// DELETE /api/attendance/:id
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const deleted = deleteById('attendance', id);
  if (!deleted) return res.status(404).json({ success: false, message: 'Attendance record not found' });
  res.json({ success: true, message: 'Attendance deleted', data: deleted });
});

export default router;
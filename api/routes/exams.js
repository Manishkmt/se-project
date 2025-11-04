import express from 'express';
import { body, validationResult } from 'express-validator';
import { database, findById, deleteById, create, update, findByField } from '../data/database.js';

const router = express.Router();

const validateExam = [
  body('student_id')
    .trim().notEmpty().withMessage('Student ID is required')
    .matches(/^STU\d{7}$/).withMessage('Student ID must follow format STU followed by 7 digits')
    .custom((studentId) => {
      const student = findByField('students', 'student_id', studentId);
      if (!student) throw new Error('Student not found');
      return true;
    }),
  body('course')
    .trim().notEmpty().withMessage('Course code is required')
    .custom((code) => {
      const course = findByField('courses', 'course_code', code);
      if (!course) throw new Error('Course not found');
      return true;
    }),
  body('exam_type')
    .trim().notEmpty().withMessage('Exam type is required')
    .isIn(['midterm','final','quiz','practical']).withMessage('Exam type must be one of: midterm, final, quiz, practical'),
  body('exam_date')
    .trim().notEmpty().withMessage('Exam date is required')
    .isISO8601().withMessage('Exam date must be a valid date'),
  body('score')
    .optional()
    .isFloat({ min: 0, max: 100 }).withMessage('Score must be between 0 and 100'),
  body('grade')
    .optional()
    .isString().withMessage('Grade must be a string'),
  body('status')
    .optional()
    .isIn(['pass','fail','pending']).withMessage('Status must be one of: pass, fail, pending')
];

// GET /api/exams - list, filters, pagination
router.get('/', (req, res) => {
  try {
    const { search, student_id, course, exam_type, status, date_from, date_to, page = 1, limit = 10 } = req.query;
    let records = [...database.exams];

    if (search) {
      const s = String(search).toLowerCase();
      records = records.filter(r =>
        r.student_id.toLowerCase().includes(s) ||
        (r.student_name || '').toLowerCase().includes(s) ||
        r.course.toLowerCase().includes(s) ||
        r.exam_type.toLowerCase().includes(s) ||
        (r.status || '').toLowerCase().includes(s)
      );
    }
    if (student_id) records = records.filter(r => r.student_id === student_id);
    if (course) records = records.filter(r => r.course === course);
    if (exam_type) records = records.filter(r => r.exam_type === exam_type);
    if (status) records = records.filter(r => r.status === status);
    if (date_from) records = records.filter(r => new Date(r.exam_date) >= new Date(date_from));
    if (date_to) records = records.filter(r => new Date(r.exam_date) <= new Date(date_to));

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;
    const paginated = records.slice(startIndex, endIndex);

    res.json({ success: true, data: paginated, pagination: {
      total_items: records.length,
      current_page: pageNum,
      page_size: limitNum,
      total_pages: Math.ceil(records.length / limitNum)
    }});
  } catch (error) {
    console.error('Error fetching exams:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch exams' });
  }
});

// GET /api/exams/search/:term
router.get('/search/:term', (req, res) => {
  try {
    const { term } = req.params;
    if (!term || term.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Search term must be at least 2 characters' });
    }
    const s = term.toLowerCase();
    const results = database.exams.filter(r =>
      r.student_id.toLowerCase().includes(s) ||
      (r.student_name || '').toLowerCase().includes(s) ||
      r.course.toLowerCase().includes(s) ||
      r.exam_type.toLowerCase().includes(s) ||
      (r.status || '').toLowerCase().includes(s)
    );
    res.json({ success: true, data: results, results_count: results.length, search_term: term });
  } catch (error) {
    console.error('Error searching exams:', error);
    res.status(500).json({ success: false, message: 'Failed to search exams' });
  }
});

// GET /api/exams/stats
router.get('/stats', (req, res) => {
  try {
    const { course, exam_type } = req.query;
    let records = [...database.exams];
    if (course) records = records.filter(r => r.course === course);
    if (exam_type) records = records.filter(r => r.exam_type === exam_type);

    const total = records.length;
    const avgScore = total ? Math.round((records.reduce((sum, r) => sum + Number(r.score || 0), 0) / total) * 100) / 100 : 0;
    const passCount = records.filter(r => r.status === 'pass').length;
    const failCount = records.filter(r => r.status === 'fail').length;
    const pendingCount = records.filter(r => r.status === 'pending').length;

    const byCourse = records.reduce((acc, r) => {
      acc[r.course] = acc[r.course] || { count: 0, avg_score: 0 };
      acc[r.course].count += 1;
      acc[r.course].avg_score = Math.round(((acc[r.course].avg_score * (acc[r.course].count - 1) + Number(r.score || 0)) / acc[r.course].count) * 100) / 100;
      return acc;
    }, {});

    res.json({ success: true, data: {
      total_exams: total,
      average_score: avgScore,
      pass_count: passCount,
      fail_count: failCount,
      pending_count: pendingCount,
      by_course: byCourse
    }});
  } catch (error) {
    console.error('Error computing exam stats:', error);
    res.status(500).json({ success: false, message: 'Failed to get exam stats' });
  }
});

// GET /api/exams/:id
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const record = findById('exams', id);
  if (!record) return res.status(404).json({ success: false, message: 'Exam record not found' });
  res.json({ success: true, data: record });
});

// POST /api/exams
router.post('/', validateExam, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
  }
  const student = findByField('students', 'student_id', req.body.student_id.trim().toUpperCase());
  const data = {
    student_id: student.student_id,
    student_name: `${student.first_name} ${student.last_name}`,
    course: req.body.course.trim(),
    exam_type: req.body.exam_type.trim().toLowerCase(),
    exam_date: new Date(req.body.exam_date).toISOString(),
    score: req.body.score != null ? Number(req.body.score) : null,
    grade: req.body.grade || null,
    status: req.body.status || (req.body.score != null ? (req.body.score >= 50 ? 'pass' : 'fail') : 'pending')
  };
  const created = create('exams', data);
  res.status(201).json({ success: true, message: 'Exam record created', data: created });
});

// PUT /api/exams/:id
router.put('/:id', validateExam, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
  }
  const { id } = req.params;
  const existing = findById('exams', id);
  if (!existing) return res.status(404).json({ success: false, message: 'Exam record not found' });

  const student = findByField('students', 'student_id', req.body.student_id.trim().toUpperCase());
  const updated = update('exams', id, {
    student_id: student.student_id,
    student_name: `${student.first_name} ${student.last_name}`,
    course: req.body.course.trim(),
    exam_type: req.body.exam_type.trim().toLowerCase(),
    exam_date: new Date(req.body.exam_date).toISOString(),
    score: req.body.score != null ? Number(req.body.score) : null,
    grade: req.body.grade || null,
    status: req.body.status || (req.body.score != null ? (req.body.score >= 50 ? 'pass' : 'fail') : 'pending')
  });
  res.json({ success: true, message: 'Exam record updated', data: updated });
});

// DELETE /api/exams/:id
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const deleted = deleteById('exams', id);
  if (!deleted) return res.status(404).json({ success: false, message: 'Exam record not found' });
  res.json({ success: true, message: 'Exam record deleted', data: deleted });
});

export default router;
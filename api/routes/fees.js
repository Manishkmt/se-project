import express from 'express';
import { body, validationResult } from 'express-validator';
import { database, findById, deleteById, create, update, findByField } from '../data/database.js';

const router = express.Router();

// Validation middleware for creating/updating fees
const validateFee = [
  body('student_id')
    .trim()
    .notEmpty()
    .withMessage('Student ID is required')
    .matches(/^STU\d{7}$/)
    .withMessage('Student ID must follow format STU followed by 7 digits (e.g., STU2024001)')
    .custom((studentId) => {
      const student = findByField('students', 'student_id', studentId);
      if (!student) {
        throw new Error('Student not found');
      }
      return true;
    }),
  body('fee_type')
    .trim()
    .notEmpty()
    .withMessage('Fee type is required')
    .isIn(['tuition', 'exam', 'library', 'hostel', 'transport', 'misc'])
    .withMessage('Fee type must be one of: tuition, exam, library, hostel, transport, misc'),
  body('amount')
    .isFloat({ gt: 0 })
    .withMessage('Amount must be a number greater than 0'),
  body('paid_amount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Paid amount must be a number greater than or equal to 0')
    .custom((paidAmount, { req }) => {
      if (paidAmount > req.body.amount) {
        throw new Error('Paid amount cannot exceed total amount');
      }
      return true;
    }),
  body('due_date')
    .optional()
    .isISO8601()
    .withMessage('Due date must be a valid date'),
  body('status')
    .optional()
    .isIn(['pending', 'partial', 'paid'])
    .withMessage('Status must be one of: pending, partial, paid')
];

// GET /api/fees - Get all fees with optional search and filters
router.get('/', (req, res) => {
  try {
    const { search, status, student_id, fee_type, page = 1, limit = 10 } = req.query;
    let fees = [...database.fees];

    // Apply search filter
    if (search) {
      const searchLower = search.toLowerCase();
      fees = fees.filter(fee =>
        fee.student_id.toLowerCase().includes(searchLower) ||
        fee.fee_type.toLowerCase().includes(searchLower) ||
        fee.status.toLowerCase().includes(searchLower)
      );
    }

    // Apply specific filters
    if (status) {
      fees = fees.filter(fee => fee.status === status);
    }
    if (student_id) {
      fees = fees.filter(fee => fee.student_id === student_id);
    }
    if (fee_type) {
      fees = fees.filter(fee => fee.fee_type === fee_type);
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;
    const paginatedFees = fees.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: paginatedFees,
      pagination: {
        total_items: fees.length,
        current_page: pageNum,
        page_size: limitNum,
        total_pages: Math.ceil(fees.length / limitNum)
      },
      filters_applied: {
        search: search || null,
        status: status || null,
        student_id: student_id || null,
        fee_type: fee_type || null
      }
    });
  } catch (error) {
    console.error('Error fetching fees:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch fees',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// GET /api/fees/search/:term - Search fees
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
    const matchingFees = database.fees.filter(fee =>
      fee.student_id.toLowerCase().includes(searchTerm) ||
      fee.fee_type.toLowerCase().includes(searchTerm) ||
      fee.status.toLowerCase().includes(searchTerm)
    );

    res.json({
      success: true,
      data: matchingFees,
      search_term: term,
      results_count: matchingFees.length
    });
  } catch (error) {
    console.error('Error searching fees:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search fees',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// GET /api/fees/stats - Aggregated fee statistics
router.get('/stats', (req, res) => {
  try {
    const fees = database.fees;
    const total_amount = fees.reduce((sum, f) => sum + Number(f.amount || 0), 0);
    const total_paid = fees.reduce((sum, f) => sum + Number(f.paid_amount || 0), 0);
    const total_balance = total_amount - total_paid;

    const by_status = fees.reduce((acc, f) => {
      acc[f.status] = (acc[f.status] || 0) + 1;
      return acc;
    }, {});

    const by_fee_type = fees.reduce((acc, f) => {
      acc[f.fee_type] = (acc[f.fee_type] || 0) + Number(f.amount || 0);
      return acc;
    }, {});

    const overdue_count = fees.filter(f => {
      const balance = Number(f.amount || 0) - Number(f.paid_amount || 0);
      return balance > 0 && new Date(f.due_date) < new Date();
    }).length;

    res.json({
      success: true,
      data: {
        total_fees: fees.length,
        total_amount,
        total_paid,
        total_balance,
        overdue_count,
        by_status,
        by_fee_type
      }
    });
  } catch (error) {
    console.error('Error computing fee stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get fee statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// GET /api/fees/:id - Get fee by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const fee = findById('fees', id);
    if (!fee) {
      return res.status(404).json({ success: false, message: 'Fee not found' });
    }
    res.json({ success: true, data: fee });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch fee', error: error.message });
  }
});

// POST /api/fees - Create new fee record
router.post('/', validateFee, (req, res) => {
  try {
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

    const feeData = {
      student_id: req.body.student_id.trim().toUpperCase(),
      fee_type: req.body.fee_type.trim().toLowerCase(),
      amount: Number(req.body.amount),
      paid_amount: req.body.paid_amount ? Number(req.body.paid_amount) : 0,
      due_date: req.body.due_date ? new Date(req.body.due_date).toISOString() : null,
      status: req.body.status || 'pending'
    };

    const newFee = create('fees', feeData);
    console.log(`New fee created for ${newFee.student_id}: ${newFee.fee_type} - ${newFee.amount}`);

    res.status(201).json({
      success: true,
      message: 'Fee record created successfully',
      data: newFee,
      operation: 'add_fee'
    });
  } catch (error) {
    console.error('Error creating fee:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create fee',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
      operation: 'add_fee'
    });
  }
});

// PUT /api/fees/:id - Update fee record
router.put('/:id', validateFee, (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }

    const { id } = req.params;
    const existingFee = findById('fees', id);
    if (!existingFee) {
      return res.status(404).json({ success: false, message: 'Fee not found' });
    }

    const updatedFee = update('fees', id, req.body);
    res.json({ success: true, message: 'Fee updated successfully', data: updatedFee });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update fee', error: error.message });
  }
});

// DELETE /api/fees/:id - Delete fee record
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    if (!id || id.trim() === '') {
      return res.status(400).json({ success: false, message: 'Fee ID is required' });
    }

    const existingFee = findById('fees', id);
    if (!existingFee) {
      return res.status(404).json({ success: false, message: 'Fee not found', fee_id: id });
    }

    const deletedFee = deleteById('fees', id);
    if (!deletedFee) {
      return res.status(500).json({ success: false, message: 'Failed to delete fee - fee may have already been removed' });
    }

    console.log(`Fee removed: ${deletedFee.student_id} - ${deletedFee.fee_type} ${deletedFee.amount}`);
    res.json({
      success: true,
      message: 'Fee record removed successfully',
      data: {
        deleted_fee: deletedFee,
        deletion_timestamp: new Date().toISOString()
      },
      operation: 'remove_fee'
    });
  } catch (error) {
    console.error('Error deleting fee:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove fee',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
      operation: 'remove_fee'
    });
  }
});

export default router;
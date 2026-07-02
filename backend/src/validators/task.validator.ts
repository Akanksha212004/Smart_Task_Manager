import { body, query } from 'express-validator';
import { TASK_STATUS } from '../constants/taskStatus';
import { PRIORITY } from '../constants/priority';

// ── Create Task ──────────────────────────────────────────
export const createTaskValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),

  body("description")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),

  body('status')
    .optional()
    .isIn(Object.values(TASK_STATUS))
    .withMessage(`Status must be one of: ${Object.values(TASK_STATUS).join(', ')}`),

  body('priority')
    .optional()
    .isIn(Object.values(PRIORITY))
    .withMessage(`Priority must be one of: ${Object.values(PRIORITY).join(', ')}`),

  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('dueDate must be a valid ISO8601 date'),
];

// ── Update Task ──────────────────────────────────────────
// Sab fields optional — lekin agar present hain toh same rules apply
export const updateTaskValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),

  body('status')
    .optional()
    .isIn(Object.values(TASK_STATUS))
    .withMessage(`Status must be one of: ${Object.values(TASK_STATUS).join(', ')}`),

  body('priority')
    .optional()
    .isIn(Object.values(PRIORITY))
    .withMessage(`Priority must be one of: ${Object.values(PRIORITY).join(', ')}`),

  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('dueDate must be a valid ISO8601 date'),
];

// ── Get Tasks (Search + Filter + Pagination) ─────────────────────

export const getTasksValidator = [

  query('search')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Search query cannot exceed 200 characters'),

  query('status')
    .optional()
    .isIn(Object.values(TASK_STATUS))
    .withMessage(
      `Status must be one of: ${Object.values(TASK_STATUS).join(', ')}`
    ),

  query('priority')
    .optional()
    .isIn(Object.values(PRIORITY))
    .withMessage(
      `Priority must be one of: ${Object.values(PRIORITY).join(', ')}`
    ),

  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be greater than or equal to 1'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),

  query('sortBy')
    .optional()
    .isIn([
      'createdAt',
      'updatedAt',
      'dueDate',
      'priority',
      'title',
      'status',
    ])
    .withMessage('Invalid sort field'),

  query('order')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Order must be asc or desc'),
];
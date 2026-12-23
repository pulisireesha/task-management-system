const mongoose = require('mongoose');
const { STATUSES, PRIORITIES } = require('../models/taskModel');

const ALLOWED_FIELDS = ['title', 'description', 'status', 'priority', 'dueDate'];

const sendError = (res, message) => res.status(400).json({ success: false, message });

// accepts 2026-12-10 or 2026-12-10T15:30:00Z
const isValidDate = (value) => {
  if (typeof value !== 'string') return false;

  const match = value.match(/^(\d{4}-\d{2}-\d{2})(T[\d:.]+(Z|[+-]\d{2}:\d{2})?)?$/);
  if (!match || Number.isNaN(Date.parse(value))) return false;

  // rejects dates like 2026-02-30, which JavaScript would move to March
  const day = new Date(match[1]);
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(match[1]);
};

const validateId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return sendError(res, 'Invalid task ID');
  }
  next();
};

const validateTaskBody = (req, res, next) => {
  const body = req.body;
  const isCreate = req.method === 'POST';

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return sendError(res, 'Request body must be a JSON object');
  }

  const fields = Object.keys(body);

  if (!isCreate && fields.length === 0) {
    return sendError(res, 'Provide at least one field to update');
  }

  const unknownFields = fields.filter((field) => !ALLOWED_FIELDS.includes(field));
  if (unknownFields.length > 0) {
    return sendError(res, `Fields not allowed: ${unknownFields.join(', ')}`);
  }

  const { title, description, status, priority, dueDate } = body;

  if (isCreate && title === undefined) {
    return sendError(res, 'Title is required');
  }
  if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
    return sendError(res, 'Title must be a non-empty string');
  }
  if (description !== undefined && typeof description !== 'string') {
    return sendError(res, 'Description must be a string');
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    return sendError(res, `Status must be one of: ${STATUSES.join(', ')}`);
  }
  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    return sendError(res, `Priority must be one of: ${PRIORITIES.join(', ')}`);
  }
  // null is allowed so that a due date can be removed
  if (dueDate !== undefined && dueDate !== null && !isValidDate(dueDate)) {
    return sendError(res, 'Due date must be a valid date (YYYY-MM-DD)');
  }

  next();
};

module.exports = { validateId, validateTaskBody };

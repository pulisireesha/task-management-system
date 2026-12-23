const { Task, STATUSES, PRIORITIES } = require('../models/taskModel');

const SORT_OPTIONS = {
  latest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  dueDate: { dueDate: 1 },
};

// stops characters like ( or * in a search from being read as a pattern
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const taskNotFound = (res) => res.status(404).json({ success: false, message: 'Task not found' });

const badRequest = (res, message) => res.status(400).json({ success: false, message });

// POST /api/tasks
const createTask = async (req, res) => {
  const task = await Task.create(req.body);
  res.status(201).json({ success: true, message: 'Task created successfully', data: task });
};

// GET /api/tasks
const getTasks = async (req, res) => {
  const { status, priority, search, sort = 'latest' } = req.query;
  const filter = {};

  if (status !== undefined) {
    if (!STATUSES.includes(status)) {
      return badRequest(res, `Status must be one of: ${STATUSES.join(', ')}`);
    }
    filter.status = status;
  }

  if (priority !== undefined) {
    if (!PRIORITIES.includes(priority)) {
      return badRequest(res, `Priority must be one of: ${PRIORITIES.join(', ')}`);
    }
    filter.priority = priority;
  }

  if (search !== undefined) {
    if (typeof search !== 'string') {
      return badRequest(res, 'Search must be a single value');
    }
    filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }

  if (!Object.keys(SORT_OPTIONS).includes(sort)) {
    return badRequest(res, `Sort must be one of: ${Object.keys(SORT_OPTIONS).join(', ')}`);
  }

  let tasks = await Task.find(filter).sort(SORT_OPTIONS[sort]);

  // MongoDB puts empty values first, so move tasks without a due date to the end
  if (sort === 'dueDate') {
    tasks = [...tasks.filter((task) => task.dueDate), ...tasks.filter((task) => !task.dueDate)];
  }

  res.status(200).json({ success: true, count: tasks.length, data: tasks });
};

// GET /api/tasks/stats
const getTaskStats = async (req, res) => {
  const [total, pending, inProgress, completed] = await Promise.all([
    Task.countDocuments(),
    Task.countDocuments({ status: 'Pending' }),
    Task.countDocuments({ status: 'In Progress' }),
    Task.countDocuments({ status: 'Completed' }),
  ]);

  res.status(200).json({ success: true, data: { total, pending, inProgress, completed } });
};

// GET /api/tasks/:id
const getTaskById = async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return taskNotFound(res);

  res.status(200).json({ success: true, data: task });
};

// PATCH /api/tasks/:id
const updateTask = async (req, res) => {
  const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!task) return taskNotFound(res);

  res.status(200).json({ success: true, message: 'Task updated successfully', data: task });
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return taskNotFound(res);

  res.status(200).json({ success: true, message: 'Task deleted successfully', data: task });
};

module.exports = { createTask, getTasks, getTaskStats, getTaskById, updateTask, deleteTask };

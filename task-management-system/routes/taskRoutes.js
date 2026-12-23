const express = require('express');
const {
  createTask,
  getTasks,
  getTaskStats,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { validateId, validateTaskBody } = require('../middleware/validationMiddleware');

const router = express.Router();

router.route('/').post(validateTaskBody, createTask).get(getTasks);

// must stay above /:id, otherwise "stats" is treated as an ID
router.get('/stats', getTaskStats);

router
  .route('/:id')
  .get(validateId, getTaskById)
  .patch(validateId, validateTaskBody, updateTask)
  .delete(validateId, deleteTask);

module.exports = router;

import { Router } from 'express';
import {
  createTask, getTasks, getTask, updateTask, deleteTask, toggleComplete,
} from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { taskSchema } from '../utils/schemas.js';

const router = Router();
router.use(protect);

router.route('/').post(validate(taskSchema), createTask).get(getTasks);
router.route('/:id').get(getTask).put(validate(taskSchema), updateTask).delete(deleteTask);
router.patch('/:id/complete', toggleComplete);

export default router;

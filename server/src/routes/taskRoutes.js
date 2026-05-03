import { Router } from 'express';
import { body, param } from 'express-validator';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { Task } from '../models/Task.js';
import { getProjectForUser, isProjectMember, requireProjectAdmin } from '../services/projectAccess.js';
import { HttpError } from '../utils/httpError.js';

const router = Router();
router.use(requireAuth);

router.get('/:taskId', param('taskId').isMongoId().withMessage('taskId is invalid'), validateRequest, async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.taskId).populate('assignee', 'name email').populate('createdBy', 'name email');

    if (!task) {
      throw new HttpError(404, 'Task not found');
    }

    await getProjectForUser(task.project, req.user._id);
    res.json({ task });
  } catch (error) {
    next(error);
  }
});

router.patch(
  '/:taskId',
  [
    param('taskId').isMongoId().withMessage('taskId is invalid'),
    body('title').optional().trim().isLength({ min: 2, max: 160 }).withMessage('Task title must be 2-160 characters'),
    body('description').optional().trim().isLength({ max: 2000 }).withMessage('Task description is too long'),
    body('assignee').optional().isMongoId().withMessage('Assignee is invalid'),
    body('status').optional().isIn(['todo', 'in_progress', 'done']).withMessage('Task status is invalid'),
    body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Task priority is invalid'),
    body('dueDate').optional().isISO8601().toDate().withMessage('Due date is invalid')
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const task = await Task.findById(req.params.taskId);

      if (!task) {
        throw new HttpError(404, 'Task not found');
      }

      const { project, membership } = await getProjectForUser(task.project, req.user._id);
      const isAdmin = membership.role === 'admin';
      const isAssignee = task.assignee.toString() === req.user._id.toString();

      if (!isAdmin && !isAssignee) {
        throw new HttpError(403, 'You can only update tasks assigned to you');
      }

      if (!isAdmin) {
        const allowedFields = ['status'];
        const forbiddenFields = Object.keys(req.body).filter((field) => !allowedFields.includes(field));
        if (forbiddenFields.length) {
          throw new HttpError(403, 'Members can only update task status');
        }
      }

      if (req.body.assignee && !isProjectMember(project, req.body.assignee)) {
        throw new HttpError(400, 'Assignee must be a member of this project');
      }

      for (const field of ['title', 'description', 'assignee', 'status', 'priority', 'dueDate']) {
        if (req.body[field] !== undefined) {
          task[field] = req.body[field];
        }
      }

      await task.save();
      await task.populate('assignee', 'name email');
      await task.populate('createdBy', 'name email');

      res.json({ task });
    } catch (error) {
      next(error);
    }
  }
);

router.delete('/:taskId', param('taskId').isMongoId().withMessage('taskId is invalid'), validateRequest, async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.taskId);

    if (!task) {
      throw new HttpError(404, 'Task not found');
    }

    const { project } = await getProjectForUser(task.project, req.user._id);
    requireProjectAdmin(project, req.user._id);

    await task.deleteOne();
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;

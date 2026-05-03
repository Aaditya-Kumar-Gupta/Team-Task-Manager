import { Router } from 'express';
import { body, param } from 'express-validator';
import mongoose from 'mongoose';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';
import { User } from '../models/User.js';
import { getProjectForUser, isProjectMember, requireProjectAdmin } from '../services/projectAccess.js';
import { HttpError } from '../utils/httpError.js';

const router = Router();
const objectIdRule = (field) => param(field).isMongoId().withMessage(`${field} is invalid`);
const taskPayloadRules = [
  body('title').trim().isLength({ min: 2, max: 160 }).withMessage('Task title must be 2-160 characters'),
  body('description').optional().trim().isLength({ max: 2000 }).withMessage('Task description is too long'),
  body('assignee').isMongoId().withMessage('Assignee is invalid'),
  body('status').optional().isIn(['todo', 'in_progress', 'done']).withMessage('Task status is invalid'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Task priority is invalid'),
  body('dueDate').isISO8601().toDate().withMessage('Due date is invalid')
];

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const projects = await Project.find({ 'members.user': req.user._id })
      .populate('owner', 'name email')
      .populate('members.user', 'name email')
      .sort({ updatedAt: -1 });

    res.json({ projects });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Project name must be 2-120 characters'),
    body('description').optional().trim().isLength({ max: 1000 }).withMessage('Project description is too long')
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const project = await Project.create({
        name: req.body.name,
        description: req.body.description || '',
        owner: req.user._id,
        members: [{ user: req.user._id, role: 'admin' }]
      });

      await project.populate('owner', 'name email');
      await project.populate('members.user', 'name email');

      res.status(201).json({ project });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/:id', objectIdRule('id'), validateRequest, async (req, res, next) => {
  try {
    const { project } = await getProjectForUser(req.params.id, req.user._id);
    await project.populate('owner', 'name email');
    await project.populate('members.user', 'name email');
    res.json({ project });
  } catch (error) {
    next(error);
  }
});

router.patch(
  '/:id',
  [
    objectIdRule('id'),
    body('name').optional().trim().isLength({ min: 2, max: 120 }).withMessage('Project name must be 2-120 characters'),
    body('description').optional().trim().isLength({ max: 1000 }).withMessage('Project description is too long')
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const { project } = await getProjectForUser(req.params.id, req.user._id);
      requireProjectAdmin(project, req.user._id);

      if (req.body.name !== undefined) project.name = req.body.name;
      if (req.body.description !== undefined) project.description = req.body.description;

      await project.save();
      await project.populate('owner', 'name email');
      await project.populate('members.user', 'name email');

      res.json({ project });
    } catch (error) {
      next(error);
    }
  }
);

router.delete('/:id', objectIdRule('id'), validateRequest, async (req, res, next) => {
  try {
    const { project } = await getProjectForUser(req.params.id, req.user._id);
    requireProjectAdmin(project, req.user._id);

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

router.post(
  '/:id/members',
  [
    objectIdRule('id'),
    body('email').trim().isEmail().normalizeEmail().withMessage('Member email is invalid'),
    body('role').optional().isIn(['admin', 'member']).withMessage('Member role is invalid')
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const { project } = await getProjectForUser(req.params.id, req.user._id);
      requireProjectAdmin(project, req.user._id);

      const user = await User.findOne({ email: req.body.email });
      if (!user) {
        throw new HttpError(404, 'User not found');
      }

      if (isProjectMember(project, user._id)) {
        throw new HttpError(409, 'User is already a project member');
      }

      project.members.push({ user: user._id, role: req.body.role || 'member' });
      await project.save();
      await project.populate('owner', 'name email');
      await project.populate('members.user', 'name email');

      res.status(201).json({ project });
    } catch (error) {
      next(error);
    }
  }
);

router.patch(
  '/:id/members/:userId',
  [
    objectIdRule('id'),
    param('userId').isMongoId().withMessage('userId is invalid'),
    body('role').isIn(['admin', 'member']).withMessage('Member role is invalid')
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const { project } = await getProjectForUser(req.params.id, req.user._id);
      requireProjectAdmin(project, req.user._id);

      if (project.owner.toString() === req.params.userId && req.body.role !== 'admin') {
        throw new HttpError(400, 'Project owner must remain an admin');
      }

      const member = project.members.find((item) => item.user.toString() === req.params.userId);
      if (!member) {
        throw new HttpError(404, 'Project member not found');
      }

      member.role = req.body.role;
      await project.save();
      await project.populate('owner', 'name email');
      await project.populate('members.user', 'name email');

      res.json({ project });
    } catch (error) {
      next(error);
    }
  }
);

router.delete('/:id/members/:userId', [objectIdRule('id'), param('userId').isMongoId()], validateRequest, async (req, res, next) => {
  try {
    const { project } = await getProjectForUser(req.params.id, req.user._id);
    requireProjectAdmin(project, req.user._id);

    if (project.owner.toString() === req.params.userId) {
      throw new HttpError(400, 'Project owner cannot be removed');
    }

    const before = project.members.length;
    project.members = project.members.filter((member) => member.user.toString() !== req.params.userId);

    if (project.members.length === before) {
      throw new HttpError(404, 'Project member not found');
    }

    await project.save();
    await Task.deleteMany({ project: project._id, assignee: new mongoose.Types.ObjectId(req.params.userId) });
    await project.populate('owner', 'name email');
    await project.populate('members.user', 'name email');

    res.json({ project });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/tasks', objectIdRule('id'), validateRequest, async (req, res, next) => {
  try {
    const { project } = await getProjectForUser(req.params.id, req.user._id);
    const tasks = await Task.find({ project: project._id })
      .populate('assignee', 'name email')
      .populate('createdBy', 'name email')
      .sort({ dueDate: 1, createdAt: -1 });

    res.json({ tasks });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/tasks', [objectIdRule('id'), ...taskPayloadRules], validateRequest, async (req, res, next) => {
  try {
    const { project } = await getProjectForUser(req.params.id, req.user._id);

    if (!isProjectMember(project, req.body.assignee)) {
      throw new HttpError(400, 'Assignee must be a member of this project');
    }

    const task = await Task.create({
      project: project._id,
      title: req.body.title,
      description: req.body.description || '',
      assignee: req.body.assignee,
      status: req.body.status || 'todo',
      priority: req.body.priority || 'medium',
      dueDate: req.body.dueDate,
      createdBy: req.user._id
    });

    await task.populate('assignee', 'name email');
    await task.populate('createdBy', 'name email');

    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
});

export default router;

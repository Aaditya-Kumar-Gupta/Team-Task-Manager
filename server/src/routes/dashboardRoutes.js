import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const projects = await Project.find({ 'members.user': req.user._id }).select('_id name members owner');
    const projectIds = projects.map((project) => project._id);
    const now = new Date();

    const [assignedTasks, projectTasks] = await Promise.all([
      Task.find({ assignee: req.user._id, project: { $in: projectIds } })
        .populate('project', 'name')
        .populate('assignee', 'name email')
        .sort({ dueDate: 1 }),
      Task.find({ project: { $in: projectIds } }).select('project status dueDate assignee')
    ]);

    const statusCounts = { todo: 0, in_progress: 0, done: 0 };
    for (const task of assignedTasks) {
      statusCounts[task.status] += 1;
    }

    const overdueTasks = assignedTasks.filter((task) => task.status !== 'done' && task.dueDate < now);

    const projectSummaries = projects.map((project) => {
      const tasks = projectTasks.filter((task) => task.project.toString() === project._id.toString());
      const completed = tasks.filter((task) => task.status === 'done').length;
      const overdue = tasks.filter((task) => task.status !== 'done' && task.dueDate < now).length;

      return {
        _id: project._id,
        name: project.name,
        role: project.members.find((member) => member.user.toString() === req.user._id.toString())?.role,
        totalTasks: tasks.length,
        completedTasks: completed,
        overdueTasks: overdue,
        progress: tasks.length ? Math.round((completed / tasks.length) * 100) : 0
      };
    });

    res.json({
      assignedTasks,
      overdueTasks,
      statusCounts,
      projectSummaries,
      totals: {
        projects: projects.length,
        assignedTasks: assignedTasks.length,
        overdueTasks: overdueTasks.length
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;

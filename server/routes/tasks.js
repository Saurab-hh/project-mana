import express from 'express';
import Task from '../models/Task.js';
import Notification from '../models/Notification.js';
import Project from '../models/Project.js';
import { protect } from '../middleware/auth.js';
import { updateProjectProgress } from './projects.js';

const router = express.Router();

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const { projectId, status, assignedTo } = req.query;
    let filter = {};
    if (projectId) filter.project = projectId;
    if (status) filter.status = status;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (req.user.role === 'team_member') {
      const myProjects = await Project.find({ createdBy: req.user._id }).distinct('_id');
      filter.$or = [{ assignedTo: req.user._id }, { project: { $in: myProjects } }];
    }
    const tasks = await Task.find(filter)
      .populate('project', 'name status progress')
      .populate('assignedTo', 'name email')
      .sort({ order: 1, createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const project = await Project.findById(req.body.project);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    const maxOrder = await Task.findOne({ project: req.body.project }).sort({ order: -1 }).select('order');
    const task = await Task.create({
      ...req.body,
      order: (maxOrder?.order ?? -1) + 1,
    });
    const assignedTo = req.body.assignedTo;
    if (assignedTo) {
      await Notification.create({
        user: assignedTo,
        type: 'task_assigned',
        title: 'New task assigned',
        message: `You were assigned: ${task.title}`,
        link: `/tasks?project=${task.project}`,
        metadata: { taskId: task._id, projectId: task.project },
      });
    }
    const populated = await Task.findById(task._id)
      .populate('project', 'name status progress')
      .populate('assignedTo', 'name email');
    await updateProjectProgress(task.project);
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('project', 'name status progress')
      .populate('assignedTo', 'name email');
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    const oldStatus = task.status;
    const newStatus = req.body.status;
    Object.assign(task, req.body);
    if (newStatus === 'done') task.completedAt = new Date();
    await task.save();
    if (task.assignedTo && oldStatus !== newStatus) {
      await Notification.create({
        user: task.assignedTo,
        type: 'status_change',
        title: 'Task status updated',
        message: `"${task.title}" is now ${newStatus}`,
        link: `/tasks?project=${task.project}`,
        metadata: { taskId: task._id, status: newStatus },
      });
    }
    await updateProjectProgress(task.project);
    const populated = await Task.findById(task._id)
      .populate('project', 'name status progress')
      .populate('assignedTo', 'name email');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    const projectId = task.project;
    await task.deleteOne();
    await updateProjectProgress(projectId);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

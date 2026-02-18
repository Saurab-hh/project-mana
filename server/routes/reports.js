import express from 'express';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Team from '../models/Team.js';
import User from '../models/User.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/project/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('team', 'name');
    if (!project) return res.status(404).json({ error: 'Project not found' });
    const tasks = await Task.find({ project: project._id }).populate('assignedTo', 'name email');
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === 'done').length;
    res.json({
      project: {
        name: project.name,
        description: project.description,
        status: project.status,
        progress: project.progress,
        startDate: project.startDate,
        endDate: project.endDate,
        priority: project.priority,
        createdBy: project.createdBy?.name,
        team: project.team?.name,
      },
      tasks: tasks.map((t) => ({
        title: t.title,
        status: t.status,
        assignedTo: t.assignedTo?.name,
        deadline: t.deadline,
        completedAt: t.completedAt,
      })),
      summary: { totalTasks: total, completedTasks: done, progress: total ? Math.round((done / total) * 100) : 0 },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/team/:id', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('members', 'name email role')
      .populate('createdBy', 'name email');
    if (!team) return res.status(404).json({ error: 'Team not found' });
    const Task = (await import('../models/Task.js')).default;
    const tasks = await Task.find({ assignedTo: { $in: team.members.map((m) => m._id) } });
    const byMember = {};
    team.members.forEach((m) => {
      const memberTasks = tasks.filter((t) => t.assignedTo?.toString() === m._id.toString());
      const completed = memberTasks.filter((t) => t.status === 'done').length;
      byMember[m._id] = { name: m.name, total: memberTasks.length, completed };
    });
    res.json({
      team: { name: team.name, description: team.description },
      members: team.members.map((m) => ({
        ...m.toObject(),
        ...byMember[m._id],
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/individual/me', async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id }).populate('project', 'name');
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'done').length;
    const overdue = tasks.filter((t) => t.status !== 'done' && t.deadline && new Date(t.deadline) < new Date()).length;
    res.json({
      user: { name: req.user.name, email: req.user.email, role: req.user.role },
      tasksAssigned: total,
      tasksCompleted: completed,
      completionPercentage: total ? Math.round((completed / total) * 100) : 0,
      overdueTasks: overdue,
      tasks: tasks.map((t) => ({ title: t.title, project: t.project?.name, status: t.status, deadline: t.deadline })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/individual/:userId', requireRole('admin', 'project_manager'), async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('name email role');
    if (!user) return res.status(404).json({ error: 'User not found' });
    const tasks = await Task.find({ assignedTo: user._id }).populate('project', 'name');
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'done').length;
    const overdue = tasks.filter((t) => t.status !== 'done' && t.deadline && new Date(t.deadline) < new Date()).length;
    res.json({
      user: { name: user.name, email: user.email, role: user.role },
      tasksAssigned: total,
      tasksCompleted: completed,
      completionPercentage: total ? Math.round((completed / total) * 100) : 0,
      overdueTasks: overdue,
      tasks: tasks.map((t) => ({ title: t.title, project: t.project?.name, status: t.status, deadline: t.deadline })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

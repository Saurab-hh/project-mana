import express from 'express';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/stats', async (req, res) => {
  try {
    let projectFilter = {};
    if (req.user.role === 'team_member') {
      const fromTasks = await Task.find({ assignedTo: req.user._id }).distinct('project');
      const created = await Project.find({ createdBy: req.user._id }).distinct('_id');
      const ids = [...new Set([...fromTasks.map(String), ...created.map(String)])];
      projectFilter = { _id: { $in: ids } };
    }
    const projects = await Project.find(projectFilter);
    const projectIds = projects.map((p) => p._id);
    const tasks = await Task.find({ project: { $in: projectIds } });

    const totalProjects = projects.length;
    const activeProjects = projects.filter((p) => p.status === 'in_progress').length;
    const completedProjects = projects.filter((p) => p.status === 'completed').length;
    const overdueTasks = tasks.filter((t) => t.status !== 'done' && t.deadline && new Date(t.deadline) < new Date()).length;

    res.json({
      totalProjects,
      activeProjects,
      completedProjects,
      overdueTasks,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/charts/project-progress', async (req, res) => {
  try {
    let projectFilter = {};
    if (req.user.role === 'team_member') {
      const fromTasks = await Task.find({ assignedTo: req.user._id }).distinct('project');
      const created = await Project.find({ createdBy: req.user._id }).distinct('_id');
      const ids = [...new Set([...fromTasks.map(String), ...created.map(String)])];
      projectFilter = { _id: { $in: ids } };
    }
    const projects = await Project.find(projectFilter).select('name progress').limit(10);
    res.json(projects.map((p) => ({ name: p.name, progress: p.progress })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/charts/team-performance', async (req, res) => {
  try {
    const { teamId } = req.query;
    if (!teamId) return res.json([]);
    const Task = (await import('../models/Task.js')).default;
    const Team = (await import('../models/Team.js')).default;
    const team = await Team.findById(teamId).populate('members', 'name');
    if (!team) return res.json([]);
    const memberIds = team.members.map((m) => m._id);
    const tasks = await Task.find({ assignedTo: { $in: memberIds } });
    const byMember = {};
    team.members.forEach((m) => {
      const memberTasks = tasks.filter((t) => t.assignedTo?.toString() === m._id.toString());
      byMember[m._id.toString()] = {
        name: m.name,
        completed: memberTasks.filter((t) => t.status === 'done').length,
        total: memberTasks.length,
      };
    });
    res.json(Object.values(byMember));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/charts/individual-productivity', async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id });
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const monthly = [];
    for (let i = 0; i < 6; i++) {
      const start = new Date(sixMonthsAgo.getFullYear(), sixMonthsAgo.getMonth() + i, 1);
      const end = new Date(sixMonthsAgo.getFullYear(), sixMonthsAgo.getMonth() + i + 1, 0);
      const monthTasks = tasks.filter((t) => t.completedAt && new Date(t.completedAt) >= start && new Date(t.completedAt) <= end);
      monthly.push({
        month: start.toLocaleString('default', { month: 'short' }),
        completed: monthTasks.length,
      });
    }
    res.json(monthly);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

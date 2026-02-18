import express from 'express';
import User from '../models/User.js';
import Task from '../models/Task.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', requireRole('admin', 'project_manager'), async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ name: 1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me/performance', async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id })
      .populate('project', 'name');
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'done').length;
    const overdue = tasks.filter((t) => t.status !== 'done' && t.deadline && new Date(t.deadline) < new Date()).length;
    const onTime = tasks.filter((t) => {
      if (t.status !== 'done' || !t.deadline || !t.completedAt) return false;
      return new Date(t.completedAt) <= new Date(t.deadline);
    }).length;
    const completionPct = total ? Math.round((completed / total) * 100) : 0;
    const efficiencyScore = completed ? Math.round((onTime / completed) * 100) : 0;

    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const monthly = [];
    for (let i = 0; i < 6; i++) {
      const start = new Date(sixMonthsAgo.getFullYear(), sixMonthsAgo.getMonth() + i, 1);
      const end = new Date(sixMonthsAgo.getFullYear(), sixMonthsAgo.getMonth() + i + 1, 0);
      const monthTasks = tasks.filter((t) => t.completedAt && new Date(t.completedAt) >= start && new Date(t.completedAt) <= end);
      monthly.push({
        month: start.toLocaleString('default', { month: 'short', year: '2-digit' }),
        completed: monthTasks.length,
      });
    }

    res.json({
      tasksAssigned: total,
      tasksCompleted: completed,
      completionPercentage: completionPct,
      efficiencyScore,
      overdueTasks: overdue,
      monthlyPerformance: monthly,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id/performance', requireRole('admin', 'project_manager'), async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.params.id }).populate('project', 'name');
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'done').length;
    const overdue = tasks.filter((t) => t.status !== 'done' && t.deadline && new Date(t.deadline) < new Date()).length;
    const onTime = tasks.filter((t) => {
      if (t.status !== 'done' || !t.deadline || !t.completedAt) return false;
      return new Date(t.completedAt) <= new Date(t.deadline);
    }).length;
    const user = await User.findById(req.params.id).select('name email role');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({
      user,
      tasksAssigned: total,
      tasksCompleted: completed,
      completionPercentage: total ? Math.round((completed / total) * 100) : 0,
      efficiencyScore: completed ? Math.round((onTime / completed) * 100) : 0,
      overdueTasks: overdue,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

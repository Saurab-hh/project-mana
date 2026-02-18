import express from 'express';
import Team from '../models/Team.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { members: req.user._id };
    const teams = await Team.find(filter)
      .populate('members', 'name email role')
      .populate('createdBy', 'name email')
      .sort({ updatedAt: -1 });
    res.json(teams);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const team = await Team.create({
      ...req.body,
      createdBy: req.user._id,
    });
    const populated = await Team.findById(team._id)
      .populate('members', 'name email role')
      .populate('createdBy', 'name email');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('members', 'name email role')
      .populate('createdBy', 'name email');
    if (!team) return res.status(404).json({ error: 'Team not found' });
    res.json(team);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    if (req.user.role !== 'admin' && !team.createdBy.equals(req.user._id)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    Object.assign(team, req.body);
    await team.save();
    const populated = await Team.findById(team._id)
      .populate('members', 'name email role')
      .populate('createdBy', 'name email');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    if (req.user.role !== 'admin' && !team.createdBy.equals(req.user._id)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await team.deleteOne();
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id/performance', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).populate('members', 'name email');
    if (!team) return res.status(404).json({ error: 'Team not found' });
    const memberIds = team.members.map((m) => m._id);
    const tasks = await Task.find({ assignedTo: { $in: memberIds } });
    const byMember = {};
    memberIds.forEach((id) => {
      const memberTasks = tasks.filter((t) => t.assignedTo?.toString() === id.toString());
      const completed = memberTasks.filter((t) => t.status === 'done').length;
      const total = memberTasks.length;
      const onTime = memberTasks.filter((t) => {
        if (t.status !== 'done' || !t.deadline || !t.completedAt) return false;
        return new Date(t.completedAt) <= new Date(t.deadline);
      }).length;
      byMember[id.toString()] = {
        total,
        completed,
        pending: total - completed,
        onTimeCompletionRate: completed ? Math.round((onTime / completed) * 100) : 0,
      };
    });
    const membersWithPerf = team.members.map((m) => ({
      ...m.toObject(),
      performance: byMember[m._id.toString()] || { total: 0, completed: 0, pending: 0, onTimeCompletionRate: 0 },
    }));
    res.json({ team: { ...team.toObject(), members: membersWithPerf } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

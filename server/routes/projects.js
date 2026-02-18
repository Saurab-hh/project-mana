import express from 'express';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

async function updateProjectProgress(projectId) {
  const tasks = await Task.find({ project: projectId });
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const progress = total ? Math.round((done / total) * 100) : 0;
  let status = 'not_started';
  if (done === total && total > 0) status = 'completed';
  else if (done > 0 || tasks.some((t) => t.status === 'in_progress')) status = 'in_progress';
  await Project.findByIdAndUpdate(projectId, { progress, status });
  return progress;
}

router.use(protect);

router.get('/', async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'team_member') {
      const fromTasks = await Task.find({ assignedTo: req.user._id }).distinct('project');
      const created = await Project.find({ createdBy: req.user._id }).distinct('_id');
      const projectIds = [...new Set([...fromTasks.map(String), ...created.map(String)])];
      filter = { _id: { $in: projectIds } };
    }
    const projects = await Project.find(filter)
      .populate('createdBy', 'name email')
      .populate('team', 'name')
      .sort({ updatedAt: -1 });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const project = await Project.create({
      ...req.body,
      createdBy: req.user._id,
    });
    const populated = await Project.findById(project._id)
      .populate('createdBy', 'name email')
      .populate('team', 'name');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('team', 'name');
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (req.user.role === 'team_member' && !project.createdBy.equals(req.user._id)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    Object.assign(project, req.body);
    await project.save();
    const populated = await Project.findById(project._id)
      .populate('createdBy', 'name email')
      .populate('team', 'name');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (req.user.role !== 'admin' && !project.createdBy.equals(req.user._id)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await Task.deleteMany({ project: project._id });
    await project.deleteOne();
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id/stats', async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.id });
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === 'done').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const todo = tasks.filter((t) => t.status === 'todo').length;
    res.json({ total, done, inProgress, todo, progress: total ? Math.round((done / total) * 100) : 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export { updateProjectProgress };
export default router;

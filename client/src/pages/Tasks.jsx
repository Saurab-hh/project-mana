import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getProjects,
  getUsers,
} from '../api';
import { useAuth } from '../context/AuthContext';

const COLUMNS = [
  { id: 'todo', title: 'To Do' },
  { id: 'in_progress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

export default function Tasks() {
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('project');
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, task: null });
  const [form, setForm] = useState({
    title: '',
    description: '',
    assignedTo: '',
    deadline: '',
    timeEstimation: '',
    status: 'todo',
    projectId: '',
  });

  const canManage = user?.role === 'admin' || user?.role === 'project_manager';

  const loadTasks = () => {
    const params = projectId ? { projectId } : {};
    getTasks(params).then(setTasks).catch(console.error);
  };

  useEffect(() => {
    loadTasks();
  }, [projectId]);

  useEffect(() => {
    getProjects().then(setProjects).catch(() => []);
    getUsers().then(setUsers).catch(() => []);
  }, []);

  useEffect(() => {
    setLoading(false);
  }, [tasks]);

  const tasksByStatus = (status) => tasks.filter((t) => t.status === status);

  const onDragEnd = (result) => {
    if (!result.destination) return;
    const taskId = result.draggableId;
    const newStatus = result.destination.droppableId;
    const task = tasks.find((t) => t._id === taskId);
    if (!task || task.status === newStatus) return;
    updateTask(taskId, { status: newStatus })
      .then((updated) => {
        setTasks((prev) => prev.map((t) => (t._id === taskId ? updated : t)));
      })
      .catch(console.error);
  };

  const openCreate = () => {
    setForm({
      title: '',
      description: '',
      assignedTo: '',
      deadline: '',
      timeEstimation: '',
      status: 'todo',
      projectId: projectId || '',
    });
    setModal({ open: true, task: null });
  };

  const openEdit = (task) => {
    setForm({
      title: task.title,
      description: task.description || '',
      assignedTo: task.assignedTo?._id || task.assignedTo || '',
      deadline: task.deadline ? new Date(task.deadline).toISOString().slice(0, 16) : '',
      timeEstimation: task.timeEstimation ?? '',
      status: task.status || 'todo',
      projectId: task.project?._id || task.project || '',
    });
    setModal({ open: true, task });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      description: form.description,
      assignedTo: form.assignedTo || undefined,
      deadline: form.deadline || null,
      timeEstimation: form.timeEstimation ? Number(form.timeEstimation) : null,
      status: form.status,
      project: modal.task ? (modal.task.project?._id || modal.task.project) : (form.projectId || projectId),
    };
    if (!payload.project) {
      alert('Select a project');
      return;
    }
    if (modal.task) {
      updateTask(modal.task._id, payload)
        .then((updated) => {
          setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
          setModal({ open: false, task: null });
        })
        .catch(alert);
    } else {
      createTask(payload)
        .then((created) => {
          setTasks((prev) => [...prev, created]);
          setModal({ open: false, task: null });
        })
        .catch(alert);
    }
  };

  const handleDelete = (id) => {
    if (!confirm('Delete this task?')) return;
    deleteTask(id).then(() => setTasks((prev) => prev.filter((t) => t._id !== id))).catch(alert);
  };

  const currentProject = projectId && projects.find((p) => p._id === projectId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white">
            Tasks
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            {currentProject ? currentProject.name : 'All projects'} · Drag to update status
          </p>
        </div>
        {canManage && (
          <button
            onClick={openCreate}
            className="px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-lg"
          >
            + Add Task
          </button>
        )}
      </div>

      {!projectId && projects.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Link
            to="/tasks"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
              !projectId
                ? 'bg-indigo-500 text-white'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            All
          </Link>
          {projects.map((p) => (
            <Link
              key={p._id}
              to={`/tasks?project=${p._id}`}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                projectId === p._id
                  ? 'bg-indigo-500 text-white'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
              }`}
            >
              {p.name}
            </Link>
          ))}
        </div>
      )}

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COLUMNS.map((col) => (
            <div
              key={col.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 min-h-[400px] flex flex-col"
            >
              <div className="p-3 border-b border-slate-200 dark:border-slate-800">
                <h2 className="font-display font-semibold text-slate-900 dark:text-white">
                  {col.title}
                </h2>
                <span className="text-sm text-slate-500">
                  {tasksByStatus(col.id).length} tasks
                </span>
              </div>
              <Droppable droppableId={col.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 p-2 transition-colors ${
                      snapshot.isDraggingOver ? 'bg-indigo-500/10' : ''
                    }`}
                  >
                    {tasksByStatus(col.id).map((task, index) => (
                      <Draggable
                        key={task._id}
                        draggableId={task._id}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`p-3 mb-2 rounded-lg border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm ${
                              snapshot.isDragging ? 'shadow-lg ring-2 ring-indigo-500' : ''
                            }`}
                          >
                            <p className="font-medium text-slate-900 dark:text-white text-sm">
                              {task.title}
                            </p>
                            {task.assignedTo && (
                              <p className="text-xs text-slate-500 mt-1">
                                → {task.assignedTo?.name || 'Assigned'}
                              </p>
                            )}
                            {task.deadline && (
                              <p className="text-xs text-slate-500">
                                Due {new Date(task.deadline).toLocaleDateString()}
                              </p>
                            )}
                            {!projectId && task.project && (
                              <p className="text-xs text-slate-400 truncate">
                                {task.project?.name}
                              </p>
                            )}
                            <div className="flex gap-1 mt-2">
                              {canManage && (
                                <>
                                  <button
                                    onClick={() => openEdit(task)}
                                    className="text-xs text-indigo-500 hover:underline"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDelete(task._id)}
                                    className="text-xs text-red-500 hover:underline"
                                  >
                                    Delete
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

      {modal.open && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setModal({ open: false, task: null })} />
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="font-display font-semibold text-xl text-slate-900 dark:text-white mb-4">
              {modal.task ? 'Edit Task' : 'New Task'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {(!projectId || !modal.task) && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Project</label>
                  <select
                    value={form.projectId}
                    onChange={(e) => setForm((f) => ({ ...f, projectId: e.target.value }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    required
                  >
                    <option value="">Select project</option>
                    {projects.map((p) => (
                      <option key={p._id} value={p._id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Title</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={2}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              {users.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Assigned To</label>
                  <select
                    value={form.assignedTo}
                    onChange={(e) => setForm((f) => ({ ...f, assignedTo: e.target.value }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u._id} value={u._id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Deadline</label>
                  <input
                    type="datetime-local"
                    value={form.deadline}
                    onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Time Est. (hrs)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={form.timeEstimation}
                    onChange={(e) => setForm((f) => ({ ...f, timeEstimation: e.target.value }))}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {COLUMNS.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-lg">
                  {modal.task ? 'Save' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => setModal({ open: false, task: null })}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white font-medium rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}

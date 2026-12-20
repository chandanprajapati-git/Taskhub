import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Brand from '../components/Brand.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';
import TaskCard from '../features/tasks/TaskCard.jsx';
import TaskEditor from '../features/tasks/TaskEditor.jsx';
import { taskApi } from '../services/api.js';

const statusFilters = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
];
const priorityFilters = [
  { value: 'all', label: 'All priorities' },
  { value: 'high', label: 'High priority' },
  { value: 'medium', label: 'Medium priority' },
  { value: 'low', label: 'Low priority' },
];

export default function DashboardPage() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retryKey, setRetryKey] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [editingTask, setEditingTask] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [savingId, setSavingId] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setLoadError('');
    taskApi.list(token, controller.signal)
      .then((result) => setTasks(result.tasks))
      .catch((error) => {
        if (!controller.signal.aborted) setLoadError(error.message || 'Tasks could not be loaded.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [token, retryKey]);

  const counts = useMemo(() => ({
    total: tasks.length,
    pending: tasks.filter((task) => task.status === 'pending').length,
    inProgress: tasks.filter((task) => task.status === 'in-progress').length,
    completed: tasks.filter((task) => task.status === 'completed').length,
  }), [tasks]);

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks.filter((task) => (
      (!query || task.title.toLowerCase().includes(query))
      && (statusFilter === 'all' || task.status === statusFilter)
      && (priorityFilter === 'all' || task.priority === priorityFilter)
    ));
  }, [tasks, search, statusFilter, priorityFilter]);

  const handleCloseEditor = useCallback(() => {
    setEditingTask(null);
    setIsCreating(false);
  }, []);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true, state: { notice: 'You’ve been signed out.' } });
  }

  async function handleSaveTask(payload) {
    const result = editingTask
      ? await taskApi.update(token, editingTask._id, payload)
      : await taskApi.create(token, payload);
    setTasks((current) => editingTask
      ? current.map((task) => task._id === result.task._id ? result.task : task)
      : [result.task, ...current]);
    setNotice(editingTask ? 'Task updated.' : 'Task created.');
    if (!editingTask) await taskApi.deleteDraft(token).catch(() => {});
    handleCloseEditor();
  }

  async function handleStatusChange(taskId, status) {
    setSavingId(taskId);
    setNotice('');
    try {
      const result = await taskApi.updateStatus(token, taskId, status);
      setTasks((current) => current.map((task) => task._id === taskId ? result.task : task));
    } catch (error) {
      setNotice(error.message || 'Task status could not be updated.');
    } finally {
      setSavingId('');
    }
  }

  async function handleDeleteTask(taskId) {
    setSavingId(taskId);
    setNotice('');
    try {
      await taskApi.remove(token, taskId);
      setTasks((current) => current.filter((task) => task._id !== taskId));
      setNotice('Task deleted.');
    } catch (error) {
      setNotice(error.message || 'Task could not be deleted.');
    } finally {
      setSavingId('');
    }
  }

  const isEditorOpen = isCreating || Boolean(editingTask);

  return (
    <main className="workspace-shell">
      <header className="workspace-topbar">
        <Brand />
        <div className="workspace-account"><span className="user-avatar" aria-hidden="true">{user?.name?.trim().charAt(0).toUpperCase() || 'U'}</span><span className="workspace-user-name">{user?.name}</span><button type="button" className="button button-quiet" onClick={handleLogout}>Log out</button></div>
      </header>
      <section className="task-dashboard" aria-labelledby="dashboard-title">
        {notice && <div className="success-notice" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice('')} aria-label="Dismiss message">×</button></div>}
        <div className="task-dashboard-heading">
          <div><span className="eyebrow"><span className="status-dot" /> YOUR WORKSPACE</span><h1 id="dashboard-title">Good to have you here, <span>{user?.name?.split(' ')[0]}.</span></h1><p>Choose your next step and keep your good work moving.</p></div>
          <button className="button button-primary new-task-button" type="button" onClick={() => { setEditingTask(null); setIsCreating(true); setNotice(''); }}><span aria-hidden="true">＋</span> New task</button>
        </div>

        <section className="task-summary-grid" aria-label="Task summary">
          <article className="summary-card summary-total"><span className="summary-icon" aria-hidden="true">▦</span><span className="summary-label">Total tasks</span><strong>{counts.total}</strong><small>Across your workspace</small></article>
          <article className="summary-card summary-pending"><span className="summary-icon" aria-hidden="true">◷</span><span className="summary-label">Pending</span><strong>{counts.pending}</strong><small>Ready when you are</small></article>
          <article className="summary-card summary-progress"><span className="summary-icon" aria-hidden="true">↗</span><span className="summary-label">In progress</span><strong>{counts.inProgress}</strong><small>Work in motion</small></article>
          <article className="summary-card summary-complete"><span className="summary-icon" aria-hidden="true">✓</span><span className="summary-label">Completed</span><strong>{counts.completed}</strong><small>Nice momentum</small></article>
        </section>

        <section className="task-section" aria-labelledby="task-list-title">
          <div className="task-section-heading"><div><h2 id="task-list-title">Your tasks</h2><p>Keep the important things close.</p></div><span className="task-count-pill">{visibleTasks.length} {visibleTasks.length === 1 ? 'task' : 'tasks'}</span></div>
          <div className="task-toolbar">
            <label className="task-search"><span aria-hidden="true">⌕</span><span className="visually-hidden">Search tasks by title</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by title…" /></label>
            <label className="visually-hidden" htmlFor="filter-status">Filter by status</label><select className="form-select" id="filter-status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>{statusFilters.map((filter) => <option key={filter.value} value={filter.value}>{filter.label}</option>)}</select>
            <label className="visually-hidden" htmlFor="filter-priority">Filter by priority</label><select className="form-select" id="filter-priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>{priorityFilters.map((filter) => <option key={filter.value} value={filter.value}>{filter.label}</option>)}</select>
          </div>

          {isLoading ? <div className="task-loading" aria-live="polite" aria-busy="true"><span className="loading-spinner" aria-hidden="true" />Loading your tasks…</div> : loadError ? (
            <div className="task-error-panel" role="alert"><span>{loadError}</span><button type="button" className="button button-quiet" onClick={() => setRetryKey((value) => value + 1)}>Try again</button></div>
          ) : tasks.length === 0 ? (
            <div className="task-empty-state"><span className="empty-icon" aria-hidden="true">✦</span><h3>Your task list starts with one small step.</h3><p>Add a task to give your next idea a place to land.</p><button className="button button-primary" type="button" onClick={() => setIsCreating(true)}>Create your first task <span aria-hidden="true">→</span></button></div>
          ) : visibleTasks.length === 0 ? (
            <div className="task-empty-state task-empty-filtered"><span className="empty-icon" aria-hidden="true">⌕</span><h3>No tasks match those filters.</h3><p>Try a different title, status, or priority.</p><button className="button button-quiet" type="button" onClick={() => { setSearch(''); setStatusFilter('all'); setPriorityFilter('all'); }}>Clear filters</button></div>
          ) : (
            <div className="task-grid">{visibleTasks.map((task) => <TaskCard key={task._id} task={task} busy={savingId === task._id} onEdit={() => { setEditingTask(task); setIsCreating(false); }} onDelete={handleDeleteTask} onStatusChange={handleStatusChange} />)}</div>
          )}
        </section>
      </section>
      <footer className="workspace-footer"><span>© 2026 Cognifyz TaskHub</span><span>Thoughtfully made for your next good idea.</span></footer>
      {isEditorOpen && <TaskEditor task={editingTask} isSaving={savingId === 'form'} onClose={handleCloseEditor} onLoadDraft={async () => { try { return (await taskApi.getDraft(token)).draft; } catch (error) { if (error.status === 404) return null; throw error; } }} onSaveDraft={async (draft) => (await taskApi.saveDraft(token, draft)).draft} onSave={async (payload) => { setSavingId('form'); try { await handleSaveTask(payload); } finally { setSavingId(''); } }} />}
    </main>
  );
}

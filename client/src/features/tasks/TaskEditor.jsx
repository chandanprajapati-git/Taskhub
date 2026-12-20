import { useEffect, useRef, useState } from 'react';

const initialTask = { title: '', description: '', status: 'pending', priority: 'medium', dueDate: '' };

function getInitialTask(task) {
  if (!task) return initialTask;
  return {
    title: task.title || '',
    description: task.description || '',
    status: task.status || 'pending',
    priority: task.priority || 'medium',
    dueDate: task.dueDate ? String(task.dueDate).slice(0, 10) : '',
  };
}

export default function TaskEditor({ task, isSaving, onClose, onSave, onLoadDraft, onSaveDraft }) {
  const [form, setForm] = useState(() => getInitialTask(task));
  const [error, setError] = useState('');
  const [titleError, setTitleError] = useState('');
  const [draftNotice, setDraftNotice] = useState('');
  const draftLoaded = useRef(false);
  const isEditing = Boolean(task);

  useEffect(() => {
    if (!task && onLoadDraft && !draftLoaded.current) {
      draftLoaded.current = true;
      onLoadDraft().then((draft) => {
        if (draft) {
          setForm(getInitialTask(draft));
          setDraftNotice('Temporary draft restored.');
        }
      }).catch(() => {});
    }
  }, [task, onLoadDraft]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSaving) onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSaving, onClose]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const title = form.title.trim();
    if (!title) {
      setTitleError('Enter a title for this task.');
      return;
    }
    setTitleError('');
    setError('');
    try {
      await onSave({ ...form, title, description: form.description.trim(), dueDate: form.dueDate || null });
    } catch (saveError) {
      setError(saveError.message || 'Task could not be saved. Try again.');
    }
  }

  return (
    <div className="task-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !isSaving) onClose(); }}>
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="task-editor-title">
        <div className="task-modal-heading">
          <div><span className="eyebrow">TASK DETAILS</span><h2 id="task-editor-title">{isEditing ? 'Edit task' : 'Create a task'}</h2></div>
          <button className="task-icon-button" type="button" onClick={onClose} disabled={isSaving} aria-label="Close task form">×</button>
        </div>
        <form className="task-form" onSubmit={handleSubmit} noValidate>
          {error && <div className="form-alert" role="alert">{error}</div>}
          {draftNotice && <div className="success-notice" role="status">{draftNotice}</div>}
          <div className="form-field"><label htmlFor="task-title">Title</label><input className="form-control" id="task-title" autoFocus maxLength={200} value={form.title} onChange={(event) => { update('title', event.target.value); setTitleError(''); }} placeholder="What needs to get done?" aria-required="true" aria-invalid={Boolean(titleError)} aria-describedby={titleError ? 'task-title-error' : undefined} />{titleError && <p className="field-error" id="task-title-error">{titleError}</p>}</div>
          <div className="form-field"><label htmlFor="task-description">Description <span className="optional-label">Optional</span></label><textarea className="form-control" id="task-description" rows={4} maxLength={5000} value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="Add a few details to help you get started…" /></div>
          <div className="task-form-row">
            <div className="form-field"><label htmlFor="task-status">Status</label><select className="form-select" id="task-status" value={form.status} onChange={(event) => update('status', event.target.value)}><option value="pending">Pending</option><option value="in-progress">In progress</option><option value="completed">Completed</option></select></div>
            <div className="form-field"><label htmlFor="task-priority">Priority</label><select className="form-select" id="task-priority" value={form.priority} onChange={(event) => update('priority', event.target.value)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div>
          </div>
          <div className="form-field"><label htmlFor="task-due-date">Due date <span className="optional-label">Optional</span></label><input className="form-control" id="task-due-date" type="date" value={form.dueDate} onChange={(event) => update('dueDate', event.target.value)} /></div>
          {!isEditing && <p className="field-hint">Temporary drafts expire automatically. Avoid sensitive information in draft text.</p>}
          <div className="task-form-actions">{!isEditing && <button className="button button-quiet" type="button" onClick={async () => { try { const result = await onSaveDraft(form); setDraftNotice(`Draft saved until ${new Date(result.expiresAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.`); } catch (saveError) { setError(saveError.message || 'Draft could not be saved.'); } }} disabled={isSaving}>Save draft temporarily</button>}<button className="button button-quiet" type="button" onClick={onClose} disabled={isSaving}>Cancel</button><button className="button button-primary" type="submit" disabled={isSaving}>{isSaving ? 'Saving…' : isEditing ? 'Save changes' : 'Create task'}</button></div>
        </form>
      </section>
    </div>
  );
}

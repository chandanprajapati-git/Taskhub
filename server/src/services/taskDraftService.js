const drafts = new Map();

function configuredTtlMs() {
  const value = Number(process.env.TASK_DRAFT_TTL_SECONDS ?? 1800);
  const seconds = Number.isFinite(value) ? Math.min(86400, Math.max(1, Math.floor(value))) : 1800;
  return seconds * 1000;
}

function cleanDraft(input = {}) {
  return {
    title: typeof input.title === 'string' ? input.title.slice(0, 200) : '',
    description: typeof input.description === 'string' ? input.description.slice(0, 5000) : '',
    status: ['pending', 'in-progress', 'completed'].includes(input.status) ? input.status : 'pending',
    priority: ['low', 'medium', 'high'].includes(input.priority) ? input.priority : 'medium',
    dueDate: typeof input.dueDate === 'string' ? input.dueDate.slice(0, 40) : '',
  };
}

function removeDraft(userId) {
  const current = drafts.get(String(userId));
  if (current?.timer) clearTimeout(current.timer);
  drafts.delete(String(userId));
}

export function saveTaskDraft(userId, input, ttlMs = configuredTtlMs()) {
  const key = String(userId);
  removeDraft(key);
  const expiresAt = new Date(Date.now() + ttlMs);
  const timer = setTimeout(() => drafts.delete(key), ttlMs);
  timer.unref?.();
  const draft = { ...cleanDraft(input), expiresAt: expiresAt.toISOString() };
  drafts.set(key, { draft, expiresAt: expiresAt.getTime(), timer });
  return draft;
}

export function getTaskDraft(userId) {
  const key = String(userId);
  const entry = drafts.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    removeDraft(key);
    return null;
  }
  return { ...entry.draft };
}

export function deleteTaskDraft(userId) {
  removeDraft(String(userId));
}

export function clearTaskDraftsForTests() {
  for (const key of drafts.keys()) removeDraft(key);
}

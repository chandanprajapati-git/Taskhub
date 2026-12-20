import { deleteTaskDraft, getTaskDraft, saveTaskDraft } from '../services/taskDraftService.js';

function userId(request) {
  return request.user.id;
}

export function saveDraft(request, response) {
  response.status(200).json({ draft: saveTaskDraft(userId(request), request.body) });
}

export function readDraft(request, response, next) {
  const draft = getTaskDraft(userId(request));
  if (!draft) {
    const error = new Error('No active task draft was found.');
    error.status = 404;
    return next(error);
  }
  return response.json({ draft });
}

export function removeDraft(request, response) {
  deleteTaskDraft(userId(request));
  response.status(204).end();
}

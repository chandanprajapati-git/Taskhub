import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { clearTaskDraftsForTests, deleteTaskDraft, getTaskDraft, saveTaskDraft } from './taskDraftService.js';

afterEach(clearTaskDraftsForTests);

test('stores only whitelisted task draft fields and isolates users', () => {
  const saved = saveTaskDraft('user-a', { title: 'Outline', description: 'Plan', token: 'secret', user: 'other' }, 1000);
  assert.equal(saved.title, 'Outline');
  assert.equal('token' in saved, false);
  assert.equal('user' in saved, false);
  assert.equal(getTaskDraft('user-a').title, 'Outline');
  assert.equal(getTaskDraft('user-b'), null);
});

test('replaces and deletes a user draft', () => {
  saveTaskDraft('user-a', { title: 'Old' }, 1000);
  saveTaskDraft('user-a', { title: 'New' }, 1000);
  assert.equal(getTaskDraft('user-a').title, 'New');
  deleteTaskDraft('user-a');
  assert.equal(getTaskDraft('user-a'), null);
});

test('draft expires and is no longer retrievable', async () => {
  saveTaskDraft('user-a', { title: 'Short lived' }, 25);
  await new Promise((resolve) => setTimeout(resolve, 40));
  assert.equal(getTaskDraft('user-a'), null);
});

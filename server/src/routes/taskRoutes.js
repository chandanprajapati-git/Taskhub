import { Router } from 'express';
import { create, getOne, list, remove, update, updateStatus } from '../controllers/taskController.js';
import { authenticate } from '../middleware/authenticate.js';
import { readDraft, removeDraft, saveDraft } from '../controllers/taskDraftController.js';
import { validateBody, validateTaskCreate, validateTaskDraft, validateTaskStatus, validateTaskUpdate } from '../utils/requestValidation.js';

const router = Router();

router.use(authenticate);
router.route('/drafts')
  .post(validateBody(validateTaskDraft), saveDraft)
  .get(readDraft)
  .delete(removeDraft);
router.route('/')
  .post(validateBody(validateTaskCreate), create)
  .get(list);
router.patch('/:id/status', validateBody(validateTaskStatus), updateStatus);
router.route('/:id')
  .get(getOne)
  .put(validateBody(validateTaskUpdate), update)
  .delete(remove);

export default router;

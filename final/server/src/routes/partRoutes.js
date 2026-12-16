import { Router } from 'express';
import {
  getParts,
  getPartById,
  createPart,
  updatePart,
  deletePart,
} from '../controllers/partController.js';

const router = Router();

router.route('/')
  .get(getParts)
  .post(createPart);

router.route('/:id')
  .get(getPartById)
  .put(updatePart)
  .delete(deletePart);

export default router;

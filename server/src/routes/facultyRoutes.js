import { Router } from 'express';
import * as c from '../controllers/facultyController.js';
import { protect, authorize } from '../middleware/auth.js';
import { admin } from './helpers.js';

const r = Router();
r.use(protect);
r.post('/:id/restore', authorize(...admin), c.restore);
r.route('/').get(c.list).post(authorize(...admin), c.create);
r.route('/:id').get(c.get).patch(authorize(...admin), c.update).delete(authorize(...admin), c.remove);
export default r;

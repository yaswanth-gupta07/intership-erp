import { Router } from 'express';
import * as c from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';
import { audit } from '../middleware/audit.js';

const admin = ['super_admin', 'admin'];
const r = Router();

r.use(protect);
r.get('/', authorize(...admin), c.list);
r.post('/', authorize('super_admin'), audit('users.create', 'User'), c.create);
r.get('/:id', authorize(...admin), c.get);
r.patch('/:id', authorize('super_admin'), audit('users.update', 'User'), c.update);
r.delete('/:id', authorize('super_admin'), audit('users.delete', 'User'), c.remove);
r.post('/:id/restore', authorize('super_admin'), c.restore);

export default r;

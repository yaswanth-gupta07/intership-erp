import { Router } from 'express';
import * as c from '../controllers/studentController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { admin } from './helpers.js';

const r = Router();
r.use(protect);

r.get('/me', authorize('student'), c.getMe);
r.get('/generate-id', authorize(...admin), c.generateStudentId);
r.post('/bulk-import', authorize(...admin), upload.single('file'), c.bulkImport);
r.get('/export', authorize(...admin), c.exportStudents);
r.post('/:id/restore', authorize(...admin), c.restore);
r.patch('/:id/deactivate', authorize(...admin), c.deactivate);
r.route('/')
  .get(authorize(...admin, 'faculty'), c.list)
  .post(authorize(...admin), c.create);
r.route('/:id')
  .get(authorize(...admin, 'faculty', 'student'), c.get)
  .patch(authorize(...admin), c.update)
  .delete(authorize(...admin), c.remove);

export default r;

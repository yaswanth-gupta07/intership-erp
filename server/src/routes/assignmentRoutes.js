import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { audit } from '../middleware/audit.js';
import { assignments } from '../controllers/operationsController.js';
import { getModel } from '../models/catalog.js';
import { AppError } from '../middleware/errorHandler.js';

const writers = ['super_admin', 'admin', 'faculty'];
const r = Router();
r.use(protect);

async function withFaculty(req, res, next) {
  try {
    if (req.user.role === 'faculty' && !req.body.faculty) {
      let faculty = await getModel('Faculty').findOne({ user: req.user._id, deletedAt: null });
      if (!faculty) {
        // User was created with role=faculty but no Faculty profile (e.g. via Users page)
        const year = new Date().getFullYear();
        const n = (await getModel('Faculty').countDocuments()) + 1;
        faculty = await getModel('Faculty').create({
          user: req.user._id,
          employeeId: `FAC${year}${String(n).padStart(4, '0')}`,
          department: req.user.department || undefined,
          qualification: req.user.qualification || undefined,
          status: 'active',
          joiningDate: new Date(),
        });
      }
      req.body.faculty = faculty._id;
    }
    if ((req.user.role === 'admin' || req.user.role === 'super_admin') && !req.body.faculty) {
      throw new AppError('Select a faculty for this assignment, or create it from the faculty portal', 400);
    }
    next();
  } catch (e) {
    next(e);
  }
}

r.route('/')
  .get(assignments.list)
  .post(authorize(...writers), withFaculty, audit('assignments.create', 'Assignment'), assignments.create);

r.route('/:id')
  .get(assignments.get)
  .patch(authorize(...writers), withFaculty, audit('assignments.update', 'Assignment'), assignments.update)
  .delete(authorize('super_admin', 'admin'), audit('assignments.delete', 'Assignment'), assignments.remove);

export default r;

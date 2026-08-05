import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { attendance, markAttendance, attendancePercentage } from '../controllers/operationsController.js';
import { getModel } from '../models/catalog.js';
import { ok } from '../utils/apiResponse.js';
import { AppError } from '../middleware/errorHandler.js';

const r = Router();
r.use(protect);

async function studentSelfId(user) {
  const row = await getModel('Student').findOne({ user: user._id, deletedAt: null }).select('_id');
  return row?._id;
}

async function listMine(req, res, next) {
  try {
    if (req.user.role === 'student') {
      const sid = await studentSelfId(req.user);
      if (!sid) return ok(res, [], 'Success', 200, { page: 1, limit: 0, total: 0, pages: 1 });
      req.query.student = String(sid);
    }
    return attendance.list(req, res, next);
  } catch (e) {
    next(e);
  }
}

async function percentageScoped(req, res, next) {
  try {
    if (req.user.role === 'student') {
      const sid = await studentSelfId(req.user);
      if (!sid || String(sid) !== String(req.params.studentId)) {
        throw new AppError('Insufficient permissions', 403);
      }
    }
    return attendancePercentage(req, res, next);
  } catch (e) {
    next(e);
  }
}

r.get('/percentage/:studentId', percentageScoped);
r.post('/mark', authorize('super_admin', 'admin', 'faculty'), markAttendance);
r.route('/')
  .get(listMine)
  .post(authorize('super_admin', 'admin', 'faculty'), attendance.create);
r.route('/:id')
  .get(attendance.get)
  .patch(authorize('super_admin', 'admin', 'faculty'), attendance.update)
  .delete(authorize('super_admin', 'admin'), attendance.remove);

export default r;

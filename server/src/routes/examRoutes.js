import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { audit } from '../middleware/audit.js';
import {
  exams,
  results,
  enterMarks,
  publishResults,
  computeGPA,
} from '../controllers/operationsController.js';
import { getModel } from '../models/catalog.js';
import { ok } from '../utils/apiResponse.js';
import { AppError } from '../middleware/errorHandler.js';

const r = Router();
r.use(protect);

async function studentSelfId(user) {
  const row = await getModel('Student').findOne({ user: user._id, deletedAt: null }).select('_id');
  return row?._id;
}

async function listResults(req, res, next) {
  try {
    if (req.user.role === 'student') {
      const sid = await studentSelfId(req.user);
      if (!sid) return ok(res, [], 'Success', 200, { page: 1, limit: 0, total: 0, pages: 1 });
      const data = await getModel('Result')
        .find({ student: sid, published: true })
        .populate('student exam subject')
        .sort('-createdAt')
        .lean();
      return ok(res, data, 'Success', 200, { page: 1, limit: data.length, total: data.length, pages: 1 });
    }
    return results.list(req, res, next);
  } catch (e) {
    next(e);
  }
}

async function gpaSelfOrAdmin(req, res, next) {
  try {
    if (req.user.role === 'student') {
      const sid = await studentSelfId(req.user);
      if (!sid || String(sid) !== String(req.params.studentId)) {
        throw new AppError('Insufficient permissions', 403);
      }
    }
    return computeGPA(req, res, next);
  } catch (e) {
    next(e);
  }
}

r.get('/', exams.list);
r.post('/', authorize('super_admin', 'admin'), audit('exams.create', 'Exam'), exams.create);
r.post('/marks', authorize('super_admin', 'admin', 'faculty'), enterMarks);
r.get('/results', listResults);
r.post('/results', authorize('super_admin', 'admin', 'faculty'), results.create);
r.post('/:examId/publish', authorize('super_admin', 'admin', 'faculty'), publishResults);
r.get('/gpa/:studentId', authorize('super_admin', 'admin', 'faculty', 'student'), gpaSelfOrAdmin);
r.route('/:id')
  .get(exams.get)
  .patch(authorize('super_admin', 'admin'), audit('exams.update', 'Exam'), exams.update)
  .delete(authorize('super_admin', 'admin'), audit('exams.delete', 'Exam'), exams.remove);

export default r;

import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { fees, payments, pendingFees } from '../controllers/operationsController.js';
import { getModel } from '../models/catalog.js';
import { ok } from '../utils/apiResponse.js';

const r = Router();
r.use(protect);

async function listMyPayments(req, res, next) {
  try {
    if (req.user.role === 'student') {
      const student = await getModel('Student').findOne({ user: req.user._id, deletedAt: null }).select('_id');
      if (!student) return ok(res, [], 'Success', 200, { page: 1, limit: 0, total: 0, pages: 1 });
      req.query.student = String(student._id);
    }
    return payments.list(req, res, next);
  } catch (e) {
    next(e);
  }
}

r.get('/pending', authorize('super_admin', 'admin'), pendingFees);
r.route('/structures')
  .get(fees.list)
  .post(authorize('super_admin', 'admin'), fees.create);
r.route('/payments')
  .get(listMyPayments)
  .post(authorize('super_admin', 'admin'), payments.create);

export default r;

import User from '../models/User.js';
import { getModel } from '../models/catalog.js';
import { AppError } from '../middleware/errorHandler.js';
import { ok, created } from '../utils/apiResponse.js';
import { auditLog } from '../utils/auditLogger.js';
import { page } from '../utils/pagination.js';

const safe = (u) => ({
  id: u._id,
  _id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  status: u.status,
  phone: u.phone,
  avatar: u.avatar,
  permissions: u.permissions,
  createdAt: u.createdAt,
});

export async function list(req, res, next) {
  try {
    const { limit, skip, current } = page(req.query);
    const filter = { $or: [{ deletedAt: null }, { deletedAt: { $exists: false } }] };
    if (req.query.role) filter.role = req.query.role;
    if (req.query.status) filter.status = req.query.status;

    const q = req.query.q || req.query.search;
    if (q) {
      filter.$and = [
        { $or: [{ deletedAt: null }, { deletedAt: { $exists: false } }] },
        {
          $or: [
            { name: { $regex: q, $options: 'i' } },
            { email: { $regex: q, $options: 'i' } },
          ],
        },
      ];
      delete filter.$or;
    }

    const [data, total] = await Promise.all([
      User.find(filter).sort(req.query.sort || '-createdAt').skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    ok(
      res,
      data.map(safe),
      'Success',
      200,
      { page: current, limit, total, pages: Math.ceil(total / limit) || 1 },
    );
  } catch (e) {
    next(e);
  }
}

export async function get(req, res, next) {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      $or: [{ deletedAt: null }, { deletedAt: { $exists: false } }],
    });
    if (!user) throw new AppError('User not found', 404);
    ok(res, safe(user));
  } catch (e) {
    next(e);
  }
}

export async function create(req, res, next) {
  try {
    const { name, email, password, role = 'admin', phone, status = 'active' } = req.body;

    if (!name || !email) throw new AppError('Name and email are required', 400);
    if (!password || String(password).length < 8) {
      throw new AppError('Password is required and must be at least 8 characters', 400);
    }
    if (role === 'super_admin') throw new AppError('Cannot create super admin via this endpoint', 403);

    const exists = await User.findOne({ email: String(email).toLowerCase(), deletedAt: null });
    if (exists) throw new AppError('A user with this email already exists', 409);

    const user = await User.create({
      name,
      email,
      password,
      role,
      phone,
      status,
      emailVerified: true,
    });

    if (role === 'faculty') {
      const Faculty = getModel('Faculty');
      const year = new Date().getFullYear();
      const n = (await Faculty.countDocuments()) + 1;
      await Faculty.create({
        user: user._id,
        employeeId: `FAC${year}${String(n).padStart(4, '0')}`,
        status: 'active',
        joiningDate: new Date(),
      });
    }

    await auditLog(req, 'User.created', 'User', user._id);
    created(res, safe(user), 'User created');
  } catch (e) {
    next(e);
  }
}

export async function update(req, res, next) {
  try {
    const allowed = ['name', 'email', 'phone', 'role', 'status', 'avatar', 'qualification', 'address', 'dob', 'gender'];
    const changes = Object.fromEntries(Object.entries(req.body).filter(([k]) => allowed.includes(k)));
    if (changes.role === 'super_admin') throw new AppError('Cannot assign super admin role', 403);

    const user = await User.findOneAndUpdate(
      { _id: req.params.id, $or: [{ deletedAt: null }, { deletedAt: { $exists: false } }] },
      changes,
      { new: true, runValidators: true },
    );
    if (!user) throw new AppError('User not found', 404);
    await auditLog(req, 'User.updated', 'User', user._id);
    ok(res, safe(user), 'User updated');
  } catch (e) {
    next(e);
  }
}

export async function remove(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.deletedAt) throw new AppError('User not found', 404);
    if (user.role === 'super_admin') throw new AppError('Cannot delete super admin', 403);

    user.deletedAt = new Date();
    user.status = 'inactive';
    await user.save({ validateBeforeSave: false });
    await auditLog(req, 'User.deleted', 'User', user._id);
    ok(res, null, 'User deleted');
  } catch (e) {
    next(e);
  }
}

export async function restore(req, res, next) {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, deletedAt: { $ne: null } },
      { deletedAt: null, status: 'active' },
      { new: true },
    );
    if (!user) throw new AppError('User not found', 404);
    ok(res, safe(user), 'User restored');
  } catch (e) {
    next(e);
  }
}

// keep named export shape used by older route file
export const users = { list, get, create, update, remove, restore };

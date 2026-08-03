import User from '../models/User.js';
import { crud } from './crudController.js';
import { getModel } from '../models/catalog.js';
import { AppError } from '../middleware/errorHandler.js';
import { ok, created } from '../utils/apiResponse.js';
import { auditLog } from '../utils/auditLogger.js';
import { page } from '../utils/pagination.js';
import crypto from 'node:crypto';

const Faculty = () => getModel('Faculty');

async function nextEmployeeId() {
  const year = new Date().getFullYear();
  const n = (await Faculty().countDocuments()) + 1;
  return `FAC${year}${String(n).padStart(4, '0')}`;
}

export async function list(req, res, next) {
  try {
    const { limit, skip, current } = page(req.query);
    const filter = { deletedAt: null };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.department) filter.department = req.query.department;

    const q = req.query.q || req.query.search;
    if (q) {
      const users = await User.find({
        role: 'faculty',
        $or: [{ name: { $regex: q, $options: 'i' } }, { email: { $regex: q, $options: 'i' } }],
      }).select('_id');
      filter.$or = [{ employeeId: { $regex: q, $options: 'i' } }, { designation: { $regex: q, $options: 'i' } }, { user: { $in: users.map((u) => u._id) } }];
    }

    const [data, total] = await Promise.all([
      Faculty().find(filter).populate('user department subjects').sort(req.query.sort || '-createdAt').skip(skip).limit(limit).lean(),
      Faculty().countDocuments(filter),
    ]);
    ok(res, data, 'Success', 200, { page: current, limit, total, pages: Math.ceil(total / limit) || 1 });
  } catch (e) {
    next(e);
  }
}

export async function get(req, res, next) {
  try {
    const row = await Faculty().findOne({ _id: req.params.id, deletedAt: null }).populate('user department subjects');
    if (!row) throw new AppError('Faculty not found', 404);
    ok(res, row);
  } catch (e) {
    next(e);
  }
}

export async function create(req, res, next) {
  try {
    const {
      name,
      email,
      password,
      phone,
      dob,
      gender,
      address,
      avatar,
      department,
      designation,
      subjects,
      qualification,
      experience,
      salary,
      joiningDate,
      employeeId,
    } = req.body;

    if (!name || !email) throw new AppError('Name and email are required', 400);
    const existing = await User.findOne({ email: String(email).toLowerCase(), deletedAt: null });
    if (existing) throw new AppError('A user with this email already exists', 409);

    const tempPassword = password || `Fac@${crypto.randomBytes(4).toString('hex')}`;
    const user = await User.create({
      name,
      email,
      password: tempPassword,
      role: 'faculty',
      phone,
      dob,
      gender,
      address,
      avatar,
      department,
      qualification,
      status: 'active',
    });

    const faculty = await Faculty().create({
      user: user._id,
      employeeId: employeeId || (await nextEmployeeId()),
      department,
      designation,
      subjects: subjects || [],
      qualification,
      experience,
      salary,
      joiningDate: joiningDate || new Date(),
      status: 'active',
    });

    await auditLog(req, 'Faculty.created', 'Faculty', faculty._id);
    const populated = await Faculty().findById(faculty._id).populate('user department subjects');
    created(res, { ...populated.toObject(), temporaryPassword: password ? undefined : tempPassword }, 'Faculty created');
  } catch (e) {
    next(e);
  }
}

export async function update(req, res, next) {
  try {
    const faculty = await Faculty().findOne({ _id: req.params.id, deletedAt: null });
    if (!faculty) throw new AppError('Faculty not found', 404);

    const userUpdates = {};
    for (const key of ['name', 'email', 'phone', 'dob', 'gender', 'address', 'avatar', 'qualification', 'status']) {
      if (req.body[key] !== undefined) userUpdates[key] = req.body[key];
    }
    if (Object.keys(userUpdates).length) await User.findByIdAndUpdate(faculty.user, userUpdates, { runValidators: true });

    for (const key of ['department', 'designation', 'subjects', 'qualification', 'experience', 'salary', 'joiningDate', 'employeeId', 'status']) {
      if (req.body[key] !== undefined) faculty[key] = req.body[key];
    }
    await faculty.save();
    await auditLog(req, 'Faculty.updated', 'Faculty', faculty._id);
    ok(res, await Faculty().findById(faculty._id).populate('user department subjects'), 'Faculty updated');
  } catch (e) {
    next(e);
  }
}

const base = crud('Faculty', { softDelete: true, populate: 'user department subjects' });
export const remove = base.remove;
export const restore = base.restore;

import csvParser from 'csv-parser';
import { Readable } from 'node:stream';
import User from '../models/User.js';
import { crud } from './crudController.js';
import { getModel } from '../models/catalog.js';
import { AppError } from '../middleware/errorHandler.js';
import { ok, created } from '../utils/apiResponse.js';
import { excelExport } from '../utils/excelExport.js';
import { auditLog } from '../utils/auditLogger.js';
import { page } from '../utils/pagination.js';

const Student = () => getModel('Student');

async function nextStudentId() {
  const year = new Date().getFullYear();
  const n = (await Student().countDocuments()) + 1;
  return `STU${year}${String(n).padStart(5, '0')}`;
}

export async function list(req, res, next) {
  try {
    const { limit, skip, current } = page(req.query);
    const filter = { deletedAt: null };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.department) filter.department = req.query.department;
    if (req.query.course) filter.course = req.query.course;
    if (req.query.semester) filter.semester = req.query.semester;

    const q = req.query.q || req.query.search;
    if (q) {
      const users = await User.find({
        role: 'student',
        $or: [
          { name: { $regex: q, $options: 'i' } },
          { email: { $regex: q, $options: 'i' } },
        ],
      }).select('_id');
      filter.$or = [
        { studentId: { $regex: q, $options: 'i' } },
        { admissionNumber: { $regex: q, $options: 'i' } },
        { rollNumber: { $regex: q, $options: 'i' } },
        { user: { $in: users.map((u) => u._id) } },
      ];
    }

    const [data, total] = await Promise.all([
      Student()
        .find(filter)
        .populate('user department course program classSection semester academicYear')
        .sort(req.query.sort || '-createdAt')
        .skip(skip)
        .limit(limit)
        .lean(),
      Student().countDocuments(filter),
    ]);

    ok(res, data, 'Success', 200, { page: current, limit, total, pages: Math.ceil(total / limit) || 1 });
  } catch (e) {
    next(e);
  }
}

export async function get(req, res, next) {
  try {
    const row = await Student()
      .findOne({ _id: req.params.id, deletedAt: null })
      .populate('user department course program classSection semester academicYear');
    if (!row) throw new AppError('Student not found', 404);
    if (req.user.role === 'student' && String(row.user?._id || row.user) !== String(req.user._id)) {
      throw new AppError('Insufficient permissions', 403);
    }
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
      course,
      program,
      classSection,
      semester,
      batch,
      academicYear,
      guardian,
      emergencyContact,
      documents,
      bloodGroup,
      admissionDate,
      rollNumber,
      admissionNumber,
      studentId,
      photo,
    } = req.body;

    if (!name || !email) throw new AppError('Name and email are required', 400);
    if (!phone || String(phone).trim().length < 8) {
      throw new AppError('Phone number is required (used as default login password, min 8 digits)', 400);
    }

    const existing = await User.findOne({ email: String(email).toLowerCase(), deletedAt: null });
    if (existing) throw new AppError('A user with this email already exists', 409);

    const defaultPassword = String(phone).trim();
    const user = await User.create({
      name,
      email,
      password: defaultPassword,
      role: 'student',
      phone: defaultPassword,
      dob,
      gender,
      address,
      avatar: avatar || photo,
      department,
      status: 'active',
    });

    const sid = studentId || (await nextStudentId());
    const adm = admissionNumber || `ADM-${new Date().getFullYear()}-${String((await Student().countDocuments()) + 1).padStart(4, '0')}`;

    const student = await Student().create({
      user: user._id,
      studentId: sid,
      admissionNumber: adm,
      rollNumber: rollNumber || sid,
      department,
      course,
      program,
      classSection,
      semester,
      batch,
      academicYear,
      guardian,
      emergencyContact,
      documents,
      bloodGroup,
      admissionDate: admissionDate || new Date(),
      photo: photo || avatar,
      status: 'active',
    });

    await auditLog(req, 'Student.created', 'Student', student._id, { email, passwordIsPhone: true });
    const populated = await Student().findById(student._id).populate('user department course program classSection semester');
    created(res, { ...populated.toObject(), temporaryPassword: defaultPassword }, 'Student admitted');
  } catch (e) {
    next(e);
  }
}

export async function update(req, res, next) {
  try {
    const student = await Student().findOne({ _id: req.params.id, deletedAt: null });
    if (!student) throw new AppError('Student not found', 404);

    const userFields = ['name', 'email', 'phone', 'dob', 'gender', 'address', 'avatar', 'status'];
    const userUpdates = {};
    for (const key of userFields) {
      if (req.body[key] !== undefined) userUpdates[key] = req.body[key];
    }
    if (req.body.photo && !userUpdates.avatar) userUpdates.avatar = req.body.photo;
    if (Object.keys(userUpdates).length) {
      await User.findByIdAndUpdate(student.user, userUpdates, { runValidators: true });
    }

    const profileFields = [
      'department',
      'course',
      'program',
      'classSection',
      'semester',
      'batch',
      'academicYear',
      'guardian',
      'emergencyContact',
      'documents',
      'bloodGroup',
      'admissionDate',
      'rollNumber',
      'admissionNumber',
      'studentId',
      'photo',
      'status',
      'feesBalance',
    ];
    for (const key of profileFields) {
      if (req.body[key] !== undefined) student[key] = req.body[key];
    }
    await student.save();
    await auditLog(req, 'Student.updated', 'Student', student._id);
    const populated = await Student().findById(student._id).populate('user department course program classSection semester');
    ok(res, populated, 'Student updated');
  } catch (e) {
    next(e);
  }
}

const base = crud('Student', { softDelete: true, populate: 'user department course program classSection semester' });
export const remove = base.remove;
export const restore = base.restore;

export async function getMe(req, res, next) {
  try {
    const row = await Student()
      .findOne({ user: req.user._id, deletedAt: null })
      .populate('user department course program classSection semester academicYear');
    if (!row) throw new AppError('Student profile not found', 404);
    ok(res, row);
  } catch (e) {
    next(e);
  }
}

export async function generateStudentId(req, res, next) {
  try {
    ok(res, { studentId: await nextStudentId() });
  } catch (e) {
    next(e);
  }
}

export async function deactivate(req, res, next) {
  try {
    const row = await Student().findOneAndUpdate(
      { _id: req.params.id, deletedAt: null },
      { status: 'inactive' },
      { new: true },
    );
    if (!row) throw new AppError('Student not found', 404);
    await User.findByIdAndUpdate(row.user, { status: 'inactive' });
    ok(res, row, 'Student deactivated');
  } catch (e) {
    next(e);
  }
}

export async function bulkImport(req, res, next) {
  try {
    let rows = req.body.students;
    if (req.file) {
      rows = await new Promise((resolve, reject) => {
        const out = [];
        Readable.from(req.file.buffer)
          .pipe(csvParser())
          .on('data', (row) => out.push(row))
          .on('end', () => resolve(out))
          .on('error', reject);
      });
    }
    if (!Array.isArray(rows) || !rows.length) throw new AppError('Provide a CSV file or students array', 400);

    const imported = [];
    for (const row of rows) {
      const payload = {
        name: row.name || row.Name,
        email: row.email || row.Email,
        phone: row.phone || row.Phone,
        department: row.department || row.Department,
        course: row.course || row.Course,
        rollNumber: row.rollNumber || row.RollNumber,
        batch: row.batch || row.Batch,
      };
      if (!payload.name || !payload.email) continue;
      req.body = payload;
      const fakeRes = {
        status() {
          return this;
        },
        json(body) {
          if (body?.data) imported.push(body.data);
        },
      };
      await create(req, fakeRes, (err) => {
        if (err) throw err;
      });
    }
    ok(res, { imported: imported.length }, 'Students imported');
  } catch (e) {
    next(e);
  }
}

export async function exportStudents(req, res, next) {
  try {
    const students = await Student().find({ deletedAt: null }).populate('user department course').lean();
    await excelExport(
      res,
      'students',
      students.map((s) => ({
        studentId: s.studentId,
        admissionNumber: s.admissionNumber,
        rollNumber: s.rollNumber,
        status: s.status,
        name: s.user?.name,
        email: s.user?.email,
        phone: s.user?.phone,
        department: s.department?.name,
        course: s.course?.name,
      })),
    );
  } catch (e) {
    next(e);
  }
}

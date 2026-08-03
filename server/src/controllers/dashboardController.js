import { getModel } from '../models/catalog.js';
import { ok } from '../utils/apiResponse.js';

const alive = {
  $and: [
    { $or: [{ deletedAt: null }, { deletedAt: { $exists: false } }] },
    { $or: [{ status: 'active' }, { status: { $exists: false } }, { status: { $nin: ['deleted', 'inactive', 'suspended'] } }] },
  ],
};

export async function dashboard(req, res, next) {
  try {
    const [students, faculty, departments, courses, fees, attendance, notices] = await Promise.all([
      getModel('Student').countDocuments(alive),
      getModel('Faculty').countDocuments(alive),
      getModel('Department').countDocuments(alive),
      getModel('Course').countDocuments(alive),
      getModel('FeePayment').aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      getModel('Attendance').aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      getModel('Notice').countDocuments({ $or: [{ status: 'published' }, { status: { $exists: false } }] }),
    ]);

    const attendanceMap = Object.fromEntries((attendance || []).map((r) => [r._id, r.count]));
    const present = (attendanceMap.present || 0) + (attendanceMap.late || 0) + (attendanceMap.excused || 0);
    const totalAttendance = Object.values(attendanceMap).reduce((a, b) => a + b, 0);

    ok(res, {
      students,
      faculty,
      departments,
      courses,
      notices,
      feeCollection: fees[0]?.total || 0,
      attendanceRate: totalAttendance ? Number(((present * 100) / totalAttendance).toFixed(1)) : 0,
      attendanceBreakdown: attendanceMap,
    });
  } catch (e) {
    next(e);
  }
}

import { getModel } from '../models/catalog.js';
import { AppError } from '../middleware/errorHandler.js';
import { ok, created } from '../utils/apiResponse.js';
import { page } from '../utils/pagination.js';
import { auditLog } from '../utils/auditLogger.js';

export const crud = (name, { softDelete = false, populate = '', searchFields } = {}) => {
  const Model = getModel(name);
  const active = () => (softDelete ? { $or: [{ deletedAt: null }, { deletedAt: { $exists: false } }] } : {});
  const defaults = searchFields || ['name', 'title', 'code', 'studentId', 'employeeId', 'admissionNumber', 'email', 'isbn'];

  return {
    create: async (req, res, next) => {
      try {
        const row = await Model.create(req.body);
        await auditLog(req, `${name}.created`, name, row._id);
        created(res, row);
      } catch (e) {
        next(e);
      }
    },

    list: async (req, res, next) => {
      try {
        const { limit, skip, current } = page(req.query);
        const filter = {};
        const and = [];
        if (softDelete) and.push({ $or: [{ deletedAt: null }, { deletedAt: { $exists: false } }] });

        for (const [k, v] of Object.entries(req.query)) {
          if (['page', 'limit', 'sort', 'q', 'search'].includes(k)) continue;
          if (Model.schema.path(k)) filter[k] = v;
        }

        const q = req.query.q || req.query.search;
        if (q) {
          const fields = defaults.filter((k) => Model.schema.path(k));
          if (fields.length) {
            and.push({ $or: fields.map((k) => ({ [k]: { $regex: String(q), $options: 'i' } })) });
          }
        }
        if (and.length) filter.$and = and;

        const [data, total] = await Promise.all([
          Model.find(filter)
            .populate(populate)
            .sort(req.query.sort || '-createdAt')
            .skip(skip)
            .limit(limit)
            .lean(),
          Model.countDocuments(filter),
        ]);

        ok(res, data, 'Success', 200, {
          page: current,
          limit,
          total,
          pages: Math.ceil(total / limit) || 1,
        });
      } catch (e) {
        next(e);
      }
    },

    get: async (req, res, next) => {
      try {
        const row = await Model.findOne({ _id: req.params.id, ...active() }).populate(populate);
        if (!row) throw new AppError(`${name} not found`, 404);
        ok(res, row);
      } catch (e) {
        next(e);
      }
    },

    update: async (req, res, next) => {
      try {
        const row = await Model.findOneAndUpdate({ _id: req.params.id, ...active() }, req.body, {
          new: true,
          runValidators: true,
        }).populate(populate);
        if (!row) throw new AppError(`${name} not found`, 404);
        await auditLog(req, `${name}.updated`, name, row._id);
        ok(res, row, 'Updated');
      } catch (e) {
        next(e);
      }
    },

    remove: async (req, res, next) => {
      try {
        const row = softDelete
          ? await Model.findOneAndUpdate(
              { _id: req.params.id, deletedAt: null },
              { deletedAt: new Date(), status: 'deleted' },
              { new: true },
            )
          : await Model.findByIdAndDelete(req.params.id);
        if (!row) throw new AppError(`${name} not found`, 404);
        await auditLog(req, `${name}.deleted`, name, row._id);
        ok(res, null, 'Deleted');
      } catch (e) {
        next(e);
      }
    },

    restore: async (req, res, next) => {
      try {
        if (!softDelete) throw new AppError('Restore is unavailable', 400);
        const row = await Model.findOneAndUpdate(
          { _id: req.params.id, deletedAt: { $ne: null } },
          { deletedAt: null, status: 'active' },
          { new: true },
        );
        if (!row) throw new AppError(`${name} not found`, 404);
        ok(res, row, 'Restored');
      } catch (e) {
        next(e);
      }
    },
  };
};

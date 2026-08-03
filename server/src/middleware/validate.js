import { AppError } from './errorHandler.js';
export const validate = (schema) => (req, res, next) => { const result = schema.safeParse({ body: req.body, params: req.params, query: req.query }); if (!result.success) return next(new AppError(result.error.issues.map((x) => x.message).join(', '), 400)); req.validated = result.data; next(); };

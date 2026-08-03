import { auditLog } from '../utils/auditLogger.js';
export const audit = (action, resource) => (req, res, next) => { res.on('finish', () => { if (res.statusCode < 400) auditLog(req, action, resource, req.params.id); }); next(); };

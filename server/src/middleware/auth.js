import User from '../models/User.js';
import { verifyAccess } from '../utils/jwt.js';
import { AppError } from './errorHandler.js';
export async function protect(req, res, next) { try { const header = req.headers.authorization; const token = header?.startsWith('Bearer ') ? header.slice(7) : req.cookies.accessToken; if (!token) throw new AppError('Authentication required', 401); const payload = verifyAccess(token); const user = await User.findOne({ _id: payload.sub, deletedAt: null }); if (!user || user.status !== 'active') throw new AppError('Account is unavailable', 401); req.user = user; next(); } catch (e) { next(e.name === 'JsonWebTokenError' || e.name === 'TokenExpiredError' ? new AppError('Invalid or expired access token', 401) : e); } }
export const authorize = (...roles) => (req, res, next) => roles.includes(req.user.role) || req.user.permissions?.includes('*') ? next() : next(new AppError('Insufficient permissions', 403));
export async function optionalAuth(req, res, next) { if (!req.headers.authorization && !req.cookies.accessToken) return next(); return protect(req, res, next); }

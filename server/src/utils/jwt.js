import jwt from 'jsonwebtoken';
export const signAccess = (user) => jwt.sign({ sub: user._id, role: user.role, permissions: user.permissions || [] }, process.env.JWT_ACCESS_SECRET, { expiresIn: process.env.JWT_ACCESS_EXPIRE || '15m' });
export const signRefresh = (user) => jwt.sign({ sub: user._id, type: 'refresh' }, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d' });
export const verifyAccess = (token) => jwt.verify(token, process.env.JWT_ACCESS_SECRET);
export const verifyRefresh = (token) => jwt.verify(token, process.env.JWT_REFRESH_SECRET);

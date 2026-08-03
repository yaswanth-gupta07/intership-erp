import multer from 'multer';
import { cloudinary, cloudinaryConfigured } from '../config/cloudinary.js';
import { AppError } from './errorHandler.js';
export const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
export async function uploadToCloudinary(req, res, next) { if (!req.file) return next(); if (!cloudinaryConfigured) return next(new AppError('Cloudinary is not configured', 503)); try { const result = await new Promise((resolve, reject) => cloudinary.uploader.upload_stream({ resource_type: 'auto', folder: 'edumanagepro' }, (e, r) => e ? reject(e) : resolve(r)).end(req.file.buffer)); req.upload = { url: result.secure_url, publicId: result.public_id }; next(); } catch (e) { next(e); } }

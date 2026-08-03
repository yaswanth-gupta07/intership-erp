import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
const tokenSchema = new mongoose.Schema({ token: { type: String, required: true }, expiresAt: { type: Date, required: true }, userAgent: String, ip: String }, { _id: false });
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ['super_admin','admin','faculty','student','parent'], default: 'student', index: true },
  status: { type: String, enum: ['active','inactive','suspended'], default: 'active', index: true },
  avatar: String, phone: String, dob: Date, gender: { type: String, enum: ['male','female','other','prefer_not_to_say'] }, address: mongoose.Schema.Types.Mixed,
  qualification: String, department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  emailVerified: { type: Boolean, default: false }, emailVerificationToken: { type: String, select: false }, emailVerificationExpire: Date,
  resetPasswordToken: { type: String, select: false }, resetPasswordExpire: Date,
  refreshTokens: { type: [tokenSchema], default: [], select: false }, lastLogin: Date, permissions: [String], deletedAt: { type: Date, default: null, index: true }
}, { timestamps: true });
userSchema.index({ role: 1, status: 1 });
userSchema.pre('save', async function(next) { if (!this.isModified('password')) return next(); this.password = await bcrypt.hash(this.password, 12); next(); });
userSchema.methods.matchPassword = function(candidate) { return bcrypt.compare(candidate, this.password); };
userSchema.statics.hashPassword = (value) => bcrypt.hash(value, 12);
export default mongoose.model('User', userSchema);

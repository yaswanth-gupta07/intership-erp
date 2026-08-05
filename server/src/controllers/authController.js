import User from '../models/User.js';
import { getModel } from '../models/catalog.js';
import { signAccess, signRefresh, verifyRefresh } from '../utils/jwt.js';
import { randomToken, hashToken, expiresIn } from '../utils/tokens.js';
import { sendEmail } from '../config/email.js';
import { AppError } from '../middleware/errorHandler.js';
import { ok, created } from '../utils/apiResponse.js';
import { auditLog } from '../utils/auditLogger.js';

const safeUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  status: u.status,
  avatar: u.avatar,
  phone: u.phone,
  permissions: u.permissions,
});

const notDeleted = {
  $or: [{ deletedAt: null }, { deletedAt: { $exists: false } }],
};

function cookieOptions() {
  const secure = process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure,
    sameSite: secure ? 'none' : 'lax',
    path: '/',
    maxAge: 7 * 86400000,
  };
}

async function issueTokens(res, req, user) {
  const refresh = signRefresh(user);
  const decoded = verifyRefresh(refresh);
  const tokenHash = hashToken(refresh);

  await getModel('Session').create({
    user: user._id,
    tokenHash,
    expiresAt: new Date(decoded.exp * 1000),
    userAgent: req.get('user-agent'),
    ip: req.ip,
  });

  res.cookie('refreshToken', refresh, cookieOptions());

  return {
    accessToken: signAccess(user),
    refreshToken: refresh,
    user: safeUser(user),
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password, role = 'student', ...rest } = req.body;
    if (role === 'super_admin') throw new AppError('Super admin cannot be registered via API', 403);
    if (!password || String(password).length < 8) {
      throw new AppError('Password must be at least 8 characters', 400);
    }

    const user = await User.create({ name, email, password, role, ...rest });
    const raw = randomToken();
    user.emailVerificationToken = hashToken(raw);
    user.emailVerificationExpire = expiresIn(86400000);
    await user.save({ validateBeforeSave: false });
    await sendEmail({
      to: user.email,
      subject: 'Verify your Edu Manage Pro email',
      text: `Verification token: ${raw}`,
    });
    await auditLog(req, 'user.registered', 'User', user._id);
    created(res, safeUser(user), 'User created');
  } catch (e) {
    next(e);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) throw new AppError('Email and password are required', 400);

    const user = await User.findOne({
      email: String(email).toLowerCase().trim(),
      ...notDeleted,
    }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      throw new AppError('Invalid email or password', 401);
    }
    if (!role || user.role !== role) {
      throw new AppError(`Use the ${user.role.replace('_', ' ')} login portal for this account`, 403);
    }
    if (user.status !== 'active') throw new AppError('Account is not active', 403);

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });
    await auditLog(req, 'auth.login', 'User', user._id);
    ok(res, await issueTokens(res, req, user), 'Logged in');
  } catch (e) {
    next(e);
  }
}

export async function logout(req, res, next) {
  try {
    const token = req.cookies.refreshToken || req.body.refreshToken;
    if (token) {
      await getModel('Session').updateOne(
        { tokenHash: hashToken(token), revokedAt: null },
        { revokedAt: new Date() },
      );
    }
    res.clearCookie('refreshToken', cookieOptions());
    await auditLog(req, 'auth.logout', 'User', req.user?._id);
    ok(res, null, 'Logged out');
  } catch (e) {
    next(e);
  }
}

export async function refreshToken(req, res, next) {
  try {
    const raw = req.cookies.refreshToken || req.body.refreshToken;
    if (!raw) throw new AppError('Refresh token required', 401);

    let payload;
    try {
      payload = verifyRefresh(raw);
    } catch {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    const session = await getModel('Session').findOne({
      user: payload.sub,
      tokenHash: hashToken(raw),
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });
    if (!session) throw new AppError('Invalid or expired refresh token', 401);

    // rotate session
    session.revokedAt = new Date();
    await session.save();

    const user = await User.findOne({ _id: payload.sub, ...notDeleted });
    if (!user || user.status !== 'active') throw new AppError('Account unavailable', 401);

    ok(res, await issueTokens(res, req, user), 'Token refreshed');
  } catch (e) {
    next(e instanceof AppError ? e : new AppError('Invalid or expired refresh token', 401));
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const user = await User.findOne({
      email: String(req.body.email).toLowerCase().trim(),
      ...notDeleted,
    }).select('+resetPasswordToken');

    if (user) {
      const raw = randomToken();
      user.resetPasswordToken = hashToken(raw);
      user.resetPasswordExpire = expiresIn(3600000);
      await user.save({ validateBeforeSave: false });
      await sendEmail({
        to: user.email,
        subject: 'Reset your password',
        text: `Reset token: ${raw}\nOr open: ${process.env.CLIENT_URL?.split(',')[0]}/reset-password/${raw}`,
      });
    }
    ok(res, null, 'If the account exists, reset instructions were sent');
  } catch (e) {
    next(e);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const user = await User.findOne({
      resetPasswordToken: hashToken(req.params.token),
      resetPasswordExpire: { $gt: new Date() },
    }).select('+password +resetPasswordToken');

    if (!user) throw new AppError('Invalid or expired reset token', 400);
    if (!req.body.password || String(req.body.password).length < 8) {
      throw new AppError('Password must be at least 8 characters', 400);
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();
    await getModel('Session').updateMany({ user: user._id }, { revokedAt: new Date() });
    ok(res, null, 'Password reset successfully');
  } catch (e) {
    next(e);
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const user = await User.findOne({
      emailVerificationToken: hashToken(req.params.token),
      emailVerificationExpire: { $gt: new Date() },
    }).select('+emailVerificationToken');
    if (!user) throw new AppError('Invalid or expired verification token', 400);
    user.emailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpire = undefined;
    await user.save({ validateBeforeSave: false });
    ok(res, null, 'Email verified');
  } catch (e) {
    next(e);
  }
}

export async function resendVerification(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select('+emailVerificationToken');
    if (user.emailVerified) return ok(res, null, 'Email is already verified');
    const raw = randomToken();
    user.emailVerificationToken = hashToken(raw);
    user.emailVerificationExpire = expiresIn(86400000);
    await user.save({ validateBeforeSave: false });
    await sendEmail({ to: user.email, subject: 'Verify your email', text: `Verification token: ${raw}` });
    ok(res, null, 'Verification instructions sent');
  } catch (e) {
    next(e);
  }
}

export async function changePassword(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(req.body.currentPassword))) {
      throw new AppError('Current password is incorrect', 400);
    }
    if (!req.body.newPassword || String(req.body.newPassword).length < 8) {
      throw new AppError('New password must be at least 8 characters', 400);
    }
    user.password = req.body.newPassword;
    await user.save();
    await getModel('Session').updateMany({ user: user._id }, { revokedAt: new Date() });
    ok(res, await issueTokens(res, req, user), 'Password changed');
  } catch (e) {
    next(e);
  }
}

export const getMe = (req, res) => ok(res, safeUser(req.user));

export async function updateProfile(req, res, next) {
  try {
    const allowed = ['name', 'phone', 'dob', 'gender', 'address', 'qualification', 'avatar'];
    const changes = Object.fromEntries(Object.entries(req.body).filter(([k]) => allowed.includes(k)));
    const user = await User.findByIdAndUpdate(req.user._id, changes, { new: true, runValidators: true });
    ok(res, safeUser(user), 'Profile updated');
  } catch (e) {
    next(e);
  }
}

import 'dotenv/config';
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';
import cookieParser from 'cookie-parser';

import { connectDB } from './config/db.js';
import { verifyAccess } from './utils/jwt.js';
import { apiLimiter } from './middleware/rateLimiters.js';
import { errorHandler, notFound, AppError } from './middleware/errorHandler.js';

import auth from './routes/authRoutes.js';
import users from './routes/userRoutes.js';
import students from './routes/studentRoutes.js';
import faculty from './routes/facultyRoutes.js';
import departments from './routes/departmentRoutes.js';
import courses from './routes/courseRoutes.js';
import subjects from './routes/subjectRoutes.js';
import timetable from './routes/timetableRoutes.js';
import attendance from './routes/attendanceRoutes.js';
import exams from './routes/examRoutes.js';
import assignments from './routes/assignmentRoutes.js';
import notices from './routes/noticeRoutes.js';
import fees from './routes/feeRoutes.js';
import library from './routes/libraryRoutes.js';
import hostel from './routes/hostelRoutes.js';
import transport from './routes/transportRoutes.js';
import events from './routes/eventRoutes.js';
import notifications from './routes/notificationRoutes.js';
import reports from './routes/reportRoutes.js';
import settings from './routes/settingsRoutes.js';
import upload from './routes/uploadRoutes.js';
import search from './routes/searchRoutes.js';
import dashboard from './routes/dashboardRoutes.js';
import academic from './routes/academicRoutes.js';

for (const key of ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET', 'MONGO_URI']) {
  if (!process.env[key]) throw new Error(`${key} is required`);
}

const app = express();
const server = http.createServer(app);

const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const devOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
];

const allowedOrigins = new Set([
  ...configuredOrigins,
  ...(process.env.NODE_ENV !== 'production' ? devOrigins : []),
]);

function isOriginAllowed(origin) {
  if (!origin) return true;
  if (allowedOrigins.has(origin)) return true;
  if (process.env.NODE_ENV !== 'production') {
    try {
      const url = new URL(origin);
      return ['localhost', '127.0.0.1'].includes(url.hostname);
    } catch {
      return false;
    }
  }
  return false;
}

const corsOptions = {
  origin(origin, callback) {
    if (isOriginAllowed(origin)) return callback(null, true);
    return callback(new AppError(`CORS origin not allowed: ${origin}`, 403));
  },
  credentials: true,
};

const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) return callback(null, true);
      return callback(new Error(`CORS origin not allowed: ${origin}`));
    },
    credentials: true,
  },
});
app.set('io', io);

io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
    socket.user = verifyAccess(token);
    next();
  } catch {
    next(new Error('Unauthorized socket'));
  }
});

io.on('connection', (socket) => {
  socket.join(`user:${socket.user.sub}`);
  socket.join(`role:${socket.user.role}`);
});

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors(corsOptions));
app.use(compression());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(xss());
app.use('/api', apiLimiter);

const v = '/api/v1';
app.use(`${v}/auth`, auth);
app.use(`${v}/users`, users);
app.use(`${v}/students`, students);
app.use(`${v}/faculty`, faculty);
app.use(`${v}/departments`, departments);
app.use(`${v}/courses`, courses);
app.use(`${v}/subjects`, subjects);
app.use(`${v}/timetable`, timetable);
app.use(`${v}/attendance`, attendance);
app.use(`${v}/exams`, exams);
app.use(`${v}/assignments`, assignments);
app.use(`${v}/notices`, notices);
app.use(`${v}/fees`, fees);
app.use(`${v}/library`, library);
app.use(`${v}/hostel`, hostel);
app.use(`${v}/transport`, transport);
app.use(`${v}/events`, events);
app.use(`${v}/notifications`, notifications);
app.use(`${v}/reports`, reports);
app.use(`${v}/settings`, settings);
app.use(`${v}/upload`, upload);
app.use(`${v}/search`, search);
app.use(`${v}/dashboard`, dashboard);
app.use(`${v}/academic`, academic);

app.get('/health', (req, res) => res.json({ success: true, status: 'ok' }));
app.use(notFound);
app.use(errorHandler);

async function start() {
  await connectDB();
  server.listen(Number(process.env.PORT || 5000), () => {
    console.log(`Edu Manage Pro API listening on ${process.env.PORT || 5000}`);
  });
}

start().catch((err) => {
  console.error('MongoDB connection failed; server will not start:', err.message);
  process.exit(1);
});

export { app, server, io };

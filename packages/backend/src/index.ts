import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import http from 'http';
import { config } from './config/index.js';
import { setupWebSocket } from './websocket/server.js';
import authRoutes from './modules/auth/routes/auth.routes.js';
import userRoutes from './modules/user/routes/user.routes.js';
import roleRoutes from './modules/role/routes/role.routes.js';
import departmentRoutes from './modules/department/routes/department.routes.js';
import taskRoutes from './modules/task/routes/task.routes.js';
import commentRoutes from './modules/task/routes/comment.routes.js';
import tagRoutes from './modules/task/routes/tag.routes.js';
import documentRoutes from './modules/document/routes/document.routes.js';

dotenv.config();

const app = express();
const PORT = config.port;

// 创建 HTTP 服务器
const server = http.createServer(app);

// 设置 WebSocket
setupWebSocket(server);

// Middleware
app.use(helmet());
app.use(cors({
  origin: config.corsOrigin,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api', commentRoutes);
app.use('/api/tags', tagRoutes);
app.use('/api/documents', documentRoutes);

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal server error',
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: { message: 'Not found' } });
});

server.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
  console.log(`Environment: ${config.nodeEnv}`);
  console.log(`WebSocket server ready for collaborative editing`);
});

export default app;

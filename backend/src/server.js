import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path, { dirname } from 'path';

import logger from './utils/logger.js';
import errorHandler from './middleware/errorHandler.js';
import leadRoutes from './routes/leads.js';
import vendorRoutes from './routes/vendors.js';
import userRoutes from './routes/users.js';
import aiRoutes from './routes/ai.js';
import adminRoutes from './routes/admin.js';
import webhookRoutes from './routes/webhooks.js';
import WhatsAppBotService from './services/WhatsAppBotService.js';



// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// ============ Middleware ============
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      ...helmet.contentSecurityPolicy.getDefaultDirectives(),
      "img-src": ["'self'", "data:", "https://*.tile.openstreetmap.org", "https://*.basemaps.cartocdn.com"],
      "style-src": ["'self'", "'unsafe-inline'", "https://unpkg.com", "https://fonts.googleapis.com"],
      "font-src": ["'self'", "https://fonts.gstatic.com"],
      "connect-src": ["'self'", "http://localhost:5000"]
    },
  },
}));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5174',
  credentials: true
}));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ limit: '10kb', extended: true }));

// ============ Logging ============
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// ============ Routes ============
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Pinglo Backend is Running' });
});

// Use routes
app.use('/api/leads', leadRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/users', userRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/webhooks', webhookRoutes);


// ============ Admin Portal Static Serving ============
const adminDistPath = path.resolve(__dirname, '..', '..', 'admin-portal', 'dist');
app.use('/admin', express.static(adminDistPath));

// Handle React Router for Admin Portal
app.get('/admin/*', (req, res) => {
  res.sendFile(path.join(adminDistPath, 'index.html'));
});

// ============ Error Handling ============
app.use(errorHandler);

// ============ 404 Handler ============
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.path 
  });
});

// ============ Start Server ============
app.listen(PORT, () => {
  logger.info(`✅ Pinglo Backend Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV}`);
});

export default app;

import express from 'express';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import mongoose from 'mongoose';
import swaggerUi from 'swagger-ui-express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import appointmentRoutes from './routes/appointmentRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import clientRoutes from './routes/clientRoutes.js';
import vehicleRoutes from './routes/vehicleRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import partRoutes from './routes/partRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const openApiSpec = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'docs', 'openapi.json'), 'utf8')
);

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export const createApp = () => {
  const app = express();

  // Security & performance middleware
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });
  app.use(compression());
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  // OpenAPI / Swagger Documentation
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
  app.get('/api/docs.json', (req, res) => {
    res.json(openApiSpec);
  });
  app.get('/swagger', (req, res) => {
    res.redirect('/api/docs');
  });

  // Healthcheck & Root API endpoints
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'AutoProfi Backend API',
      dbState: DB_STATES[mongoose.connection.readyState] || 'unknown',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api', (req, res) => {
    res.json({
      name: 'АвтоПрофи API',
      version: '1.0.0',
      documentation: '/api/docs',
      openApiSpec: '/api/docs.json',
      routes: [
        '/api/appointments',
        '/api/orders',
        '/api/clients',
        '/api/vehicles',
        '/api/services',
        '/api/parts',
        '/api/payments',
        '/api/settings',
        '/api/dashboard/stats',
        '/api/dashboard/reports',
      ],
    });
  });

  // REST API Routes
  app.use('/api/appointments', appointmentRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/clients', clientRoutes);
  app.use('/api/vehicles', vehicleRoutes);
  app.use('/api/services', serviceRoutes);
  app.use('/api/parts', partRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/settings', settingsRoutes);
  app.use('/api/dashboard', dashboardRoutes);

  // 404 handler for unmatched routes
  app.use((req, res) => {
    res.status(404).json({
      error: `Маршрут ${req.method} ${req.originalUrl} не найден`,
    });
  });

  // Global Error Handler
  app.use(errorHandler);

  return app;
};

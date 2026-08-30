const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const leadRoutes = require('./routes/lead.routes');
const caseRoutes = require('./routes/case.routes');
const reviewRoutes = require('./routes/review.routes');
const orderRoutes = require('./routes/order.routes');
const adminRoutes = require('./routes/admin.routes');
const errorHandler = require('./middleware/error-handler');

const ROOT = path.join(__dirname, '..');

function createApp(originResolver) {
  const app = express();

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        baseUri: ["'self'"],
        fontSrc: ["'self'", "https:", "data:"],
        styleSrc: ["'self'", "https:", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        scriptSrc: ["'self'"],
        scriptSrcAttr: ["'unsafe-inline'"],
        connectSrc: ["'self'"],
        frameAncestors: ["'self'"],
        formAction: ["'self'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: null
      }
    }
  }));
  app.set('trust proxy', process.env.TRUST_PROXY === 'true');
  app.use(express.json({ limit: '10kb' }));
  app.use(cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (originResolver(origin)) return callback(null, true);
      return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/lead', leadRoutes);
  app.use('/api/cases', caseRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/uploads', express.static(path.join(ROOT, 'backend', 'uploads')));
  app.use(express.static(path.join(ROOT, 'frontend')));

  app.use(errorHandler);

  return app;
}

module.exports = createApp;

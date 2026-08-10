const path = require('path');

// Set env vars before anything else
process.env.JWT_SECRET = process.env.JWT_SECRET || 'advokat-vercel-secret';
process.env.ADMIN_LOGIN = process.env.ADMIN_LOGIN || 'admin';
process.env.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

const ROOT = path.join(__dirname, '..');

// Initialize database
require(path.join(ROOT, 'backend', 'db', 'init'));

const express = require('express');
const cors = require('cors');

const leadRoutes = require(path.join(ROOT, 'backend', 'routes', 'lead.routes'));
const caseRoutes = require(path.join(ROOT, 'backend', 'routes', 'case.routes'));
const reviewRoutes = require(path.join(ROOT, 'backend', 'routes', 'review.routes'));
const orderRoutes = require(path.join(ROOT, 'backend', 'routes', 'order.routes'));
const adminRoutes = require(path.join(ROOT, 'backend', 'routes', 'admin.routes'));
const errorHandler = require(path.join(ROOT, 'backend', 'middleware', 'error-handler'));

const app = express();

app.set('trust proxy', 1);
app.use(express.json({ limit: '10kb' }));
app.use(cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// API routes
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/lead', leadRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Static uploads
app.use('/uploads', express.static(path.join(ROOT, 'backend', 'uploads')));

// Frontend static files
app.use(express.static(path.join(ROOT, 'frontend')));

// SPA fallback - serve index.html for non-API routes
app.get('*', (_req, res) => {
  res.sendFile(path.join(ROOT, 'frontend', 'index.html'));
});

app.use(errorHandler);

module.exports = app;

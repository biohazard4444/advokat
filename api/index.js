const path = require('path');

// Initialize database
require(path.join(__dirname, '..', 'backend', 'db', 'init'));

const createApp = require(path.join(__dirname, '..', 'backend', 'app'));

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN;

function isAllowedOrigin(origin) {
  if (ALLOWED_ORIGIN && origin === ALLOWED_ORIGIN) return true;
  if (/^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)(:\d+)?$/.test(origin)) {
    return true;
  }
  return false;
}

const app = createApp(isAllowedOrigin);

module.exports = app;

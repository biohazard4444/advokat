const requests = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 5;

setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of requests) {
    if (now - entry.windowStart > WINDOW_MS) requests.delete(ip);
  }
}, 5 * 60 * 1000).unref();

function leadRateLimit(req, res, next) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = requests.get(ip);

  if (!entry || now - entry.windowStart > WINDOW_MS) {
    requests.set(ip, { windowStart: now, count: 1 });
    return next();
  }

  entry.count += 1;
  if (entry.count > MAX_REQUESTS) {
    return res.status(429).json({ success: false, error: 'Слишком много запросов. Попробуйте позже.' });
  }

  return next();
}

module.exports = { leadRateLimit };

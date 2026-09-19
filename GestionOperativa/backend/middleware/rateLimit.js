const rateLimiters = {
  login: { max: 5, windowMs: 5 * 60 * 1000, entries: new Map() },
  write: { max: 30, windowMs: 5 * 60 * 1000, entries: new Map() }
};

const normalizeIp = (ip) => {
  if (!ip) return 'unknown';
  const trimmed = ip.trim();
  if (trimmed === '::1' || trimmed === '127.0.0.1' || trimmed === '::ffff:127.0.0.1') {
    return '127.0.0.1';
  }
  return trimmed;
};

const getClientIp = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    const first = forwarded.split(',')[0].trim();
    return normalizeIp(first);
  }
  return normalizeIp(req.socket?.remoteAddress || 'unknown');
};

const getRateLimitKey = (req, bucket) => `${bucket}:${getClientIp(req)}`;

const rateLimitMiddleware = (bucket) => (req, res, next) => {
  const { max, windowMs, entries } = rateLimiters[bucket];
  const now = Date.now();
  const key = getRateLimitKey(req, bucket);
  const current = entries.get(key) || [];
  const valid = current.filter((timestamp) => now - timestamp < windowMs);

  if (valid.length >= max) {
    const retryAfter = Math.ceil((windowMs - (now - valid[0])) / 1000);
    res.set('Retry-After', String(Math.max(retryAfter, 1)));
    return res.status(429).json({ error: 'Demasiadas solicitudes. Intente nuevamente más tarde.' });
  }

  valid.push(now);
  entries.set(key, valid);
  next();
};

const isSensitiveWriteRoute = (req) => {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    return false;
  }
  return /^\/api\/(users|templates|assignments|submissions)(\/|$)/.test(req.path);
};

const rateLimitRouter = (req, res, next) => {
  if (req.path === '/auth/login') {
    return rateLimitMiddleware('login')(req, res, next);
  }
  if (isSensitiveWriteRoute(req)) {
    return rateLimitMiddleware('write')(req, res, next);
  }
  next();
};

module.exports = { rateLimitRouter };

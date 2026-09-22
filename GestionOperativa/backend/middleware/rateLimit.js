const rateLimiters = {
  login: { max: 20, windowMs: 5 * 60 * 1000, entries: new Map() },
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

// No trust-proxy is configured for this Express app, so a client-supplied
// X-Forwarded-For header cannot be trusted; use the real socket address.
const getClientIp = (req) => normalizeIp(req.socket?.remoteAddress || 'unknown');

const getRateLimitKey = (req, bucket) => `${bucket}:${getClientIp(req)}`;

const getValidEntries = (bucket, key) => {
  const { windowMs, entries } = rateLimiters[bucket];
  const now = Date.now();
  const current = entries.get(key) || [];
  return current.filter((timestamp) => now - timestamp < windowMs);
};

const rateLimitMiddleware = (bucket) => (req, res, next) => {
  const { max, windowMs, entries } = rateLimiters[bucket];
  const now = Date.now();
  const key = getRateLimitKey(req, bucket);
  const valid = getValidEntries(bucket, key);

  if (valid.length >= max) {
    const retryAfter = Math.ceil((windowMs - (now - valid[0])) / 1000);
    res.set('Retry-After', String(Math.max(retryAfter, 1)));
    return res.status(429).json({ error: 'Demasiadas solicitudes. Intente nuevamente más tarde.' });
  }

  valid.push(now);
  entries.set(key, valid);
  next();
};

// Login attempts are only registered on failure, so successful logins never
// count towards the limit. A success clears the failure history for that IP.
const checkLoginRateLimit = (req) => {
  const { max, windowMs } = rateLimiters.login;
  const key = getRateLimitKey(req, 'login');
  const valid = getValidEntries('login', key);
  if (valid.length >= max) {
    const retryAfter = Math.ceil((windowMs - (Date.now() - valid[0])) / 1000);
    return { blocked: true, retryAfter: Math.max(retryAfter, 1) };
  }
  return { blocked: false };
};

const registerLoginFailure = (req) => {
  const key = getRateLimitKey(req, 'login');
  const valid = getValidEntries('login', key);
  valid.push(Date.now());
  rateLimiters.login.entries.set(key, valid);
};

const clearLoginFailures = (req) => {
  const key = getRateLimitKey(req, 'login');
  rateLimiters.login.entries.delete(key);
};

const isSensitiveWriteRoute = (req) => {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    return false;
  }
  return /^\/api\/(users|templates|assignments|submissions)(\/|$)/.test(req.path);
};

const rateLimitRouter = (req, res, next) => {
  if (isSensitiveWriteRoute(req)) {
    return rateLimitMiddleware('write')(req, res, next);
  }
  next();
};

module.exports = { rateLimitRouter, checkLoginRateLimit, registerLoginFailure, clearLoginFailures };

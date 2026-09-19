const createAuthMiddleware = ({ getSession }) => (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No autorizado' });
  }
  const token = authHeader.slice(7).trim();
  const session = getSession(token);
  if (!session) {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
  req.user = {
    id: session.user_id,
    username: session.username,
    name: session.name,
    role: session.role
  };
  next();
};

const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Acceso denegado' });
  }
  next();
};

module.exports = { createAuthMiddleware, requireRole };

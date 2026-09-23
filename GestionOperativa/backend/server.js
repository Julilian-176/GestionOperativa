const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const crypto = require('crypto');
const { rateLimitRouter, checkLoginRateLimit, registerLoginFailure, clearLoginFailures } = require('./middleware/rateLimit');
const { createAuthMiddleware, requireRole } = require('./middleware/auth');
const { sendSafeError, getSafeErrorMessage } = require('./utils/errors');

const app = express();
const defaultAllowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:8080',
  'http://127.0.0.1:8080'
];

const extraAllowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0);

const allowedOrigins = [...defaultAllowedOrigins, ...extraAllowedOrigins];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    const corsError = new Error('Origen no permitido por CORS');
    corsError.status = 403;
    callback(corsError);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false
}));
app.use(express.json());

app.use(rateLimitRouter);

const db = new Database('./data/cuartel.db');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE,
  name TEXT,
  role TEXT,
  password_hash TEXT,
  password_salt TEXT,
  created_at TEXT
);
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id INTEGER,
  expires_at TEXT,
  FOREIGN KEY(user_id) REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS templates (
  id TEXT PRIMARY KEY,
  name TEXT,
  data TEXT,
  created_at TEXT
);
CREATE TABLE IF NOT EXISTS areas (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE,
  created_at TEXT
);
CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  template_id TEXT,
  template_name TEXT,
  operator_name TEXT,
  operator_id INTEGER,
  operator_role TEXT,
  date TEXT,
  signature TEXT,
  results TEXT,
  created_at TEXT
);
CREATE TABLE IF NOT EXISTS assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  template_id TEXT,
  template_name TEXT,
  operator_id INTEGER,
  operator_name TEXT,
  assigned_by_id INTEGER,
  assigned_by_name TEXT,
  assigned_at TEXT,
  status TEXT DEFAULT 'assigned',
  completed_at TEXT
);
`);
try {
  db.prepare('ALTER TABLE submissions ADD COLUMN signature TEXT').run();
} catch (err) {
  // Column may already exist
}
try {
  db.prepare('ALTER TABLE templates ADD COLUMN area_id TEXT').run();
} catch (err) {
  // Column may already exist; existing templates keep working without an area
}

const DEFAULT_TEMPLATE = {
  id: 'template_movil_21',
  name: 'MOVIL: 21 (Ejemplo Bomberos)',
  categories: [
    {
      name: 'EQUIPAMIENTO',
      items: ['1 Radio de comunicación YAESU FT-2800M', '1 Linterna Seachinhtb max 800 lumens funcionando']
    },
    {
      name: 'BOLSA DE HERRAMIENTAS',
      items: ['1 Saca bujias', '1 bujia de repuesto para motobomba', '1 Destornillador de Paleta', '1 Destornillador de Philips', '1 Tijera para cortar alambre Crossmaster 300mm', '1 Pinza Crossmaster', '1 Pico loro Crossmaster', '1 calisual p/ limpiar mecheros', '1 sogita p/arranque de emergencia motobomba', '1 Tenaza Gherardi']
    },
    {
      name: 'BAJO EL ASIENTO',
      items: ['1 Linga de tela ancha(grande)', '2 Grilletes grandes', '1 Cepillo', '4 Linga telas de 3mts fina(chica)', '1 par de guantes baqueta', '2 mochilas forestales']
    },
    {
      name: 'EXTERIOR',
      items: ['1 Motobomba LUSQTOFF LMB-30', '3 Reflector redondo', '1 Manguerote de recarga amarillo', '2 Pala ancha', '1 Matafuego de 10 kilos']
    },
    {
      name: 'COMPARTIMIENTO LADO DEL CONDUCTOR',
      items: ['1 Punta de lanza 38 Protek', '1 punta de lanza 25 viper', '2 Mangas de recarga color azul una con acople Storn', '1 Manga amarilla de 38 mm', '1 Garrafa de 2kilos con mechero', '1 Acople reductor 38 a 25', '1 Manga de 25 mm roja']
    },
    {
      name: 'BOTIQUIN',
      items: ['4 pares de gasas', '1 paquete de vendas', 'gotas para ojos', 'giodopovidona', 'solucion fisiologica', '1 paquete de curitas', '1 cinta transparente', '6 pares de guantes de latex']
    }
  ]
};

const hashPassword = (password, salt = crypto.randomBytes(16).toString('hex')) => {
  const hash = crypto.scryptSync(password, salt, 64);
  return { salt, hash: hash.toString('hex') };
};

const verifyPassword = (password, salt, hash) => {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), derived);
  } catch (error) {
    return false;
  }
};

const createSession = (userId) => {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
  db.prepare('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)').run(token, userId, expiresAt);
  return token;
};

const cleanupSessions = () => {
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(new Date().toISOString());
};

const getSession = (token) => {
  cleanupSessions();
  return db.prepare(`
    SELECT s.id AS session_id, s.expires_at, u.id AS user_id, u.username, u.name, u.role
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.id = ?
  `).get(token);
};

const getUserByUsername = (username) => db.prepare('SELECT * FROM users WHERE username = ?').get(username);
const getOperators = () => db.prepare('SELECT id, username, name, role FROM users ORDER BY name').all();
const getAssignmentsForUser = (user) => {
  if (user.role === 'operator') {
    return db.prepare('SELECT * FROM assignments WHERE operator_id = ? ORDER BY assigned_at DESC').all(user.id);
  }
  return db.prepare('SELECT * FROM assignments ORDER BY assigned_at DESC').all();
};
const getAssignment = (operatorId, templateId) => db.prepare('SELECT * FROM assignments WHERE operator_id = ? AND template_id = ? ORDER BY assigned_at DESC LIMIT 1').get(operatorId, templateId);
const getActiveAssignment = (operatorId, templateId) => db.prepare('SELECT * FROM assignments WHERE operator_id = ? AND template_id = ? AND (status IS NULL OR status = ?) ORDER BY assigned_at DESC LIMIT 1').get(operatorId, templateId, 'assigned');

const ensureDefaultAdmin = () => {
  const count = db.prepare('SELECT COUNT(*) AS total FROM users').get().total;
  if (count === 0) {
    const bootstrapEnabled = process.env.BOOTSTRAP_ADMIN_CREATE === 'true';
    const bootstrapUsername = process.env.BOOTSTRAP_ADMIN_USERNAME?.trim();
    const bootstrapPassword = process.env.BOOTSTRAP_ADMIN_PASSWORD;

    if (!bootstrapEnabled) {
      console.log('Bootstrap admin disabled. No default admin created. Set BOOTSTRAP_ADMIN_CREATE=true and BOOTSTRAP_ADMIN_USERNAME/BOOTSTRAP_ADMIN_PASSWORD to create one explicitly.');
      return;
    }

    if (!bootstrapUsername || !bootstrapPassword) {
      console.log('Bootstrap admin requested but BOOTSTRAP_ADMIN_USERNAME or BOOTSTRAP_ADMIN_PASSWORD is missing. No admin created.');
      return;
    }

    const { salt, hash } = hashPassword(bootstrapPassword);
    db.prepare('INSERT INTO users (username, name, role, password_hash, password_salt, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(bootstrapUsername, 'Administrador', 'admin', hash, salt, new Date().toISOString());
    console.log(`Bootstrap admin created: username=${bootstrapUsername}`);
  }
};

ensureDefaultAdmin();

const authMiddleware = createAuthMiddleware({ getSession });

app.post('/auth/login', (req, res) => {
  const loginLimit = checkLoginRateLimit(req);
  if (loginLimit.blocked) {
    res.set('Retry-After', String(loginLimit.retryAfter));
    return res.status(429).json({ error: 'Demasiadas solicitudes. Intente nuevamente más tarde.' });
  }
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Usuario y contraseña requeridos' });
  }
  const user = getUserByUsername(username);
  if (!user || !verifyPassword(password, user.password_salt, user.password_hash)) {
    registerLoginFailure(req);
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  clearLoginFailures(req);
  const token = createSession(user.id);
  res.json({ token, user: { id: user.id, username: user.username, name: user.name, role: user.role } });
});

app.get('/auth/me', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

app.post('/auth/logout', authMiddleware, (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader.slice(7).trim();
  db.prepare('DELETE FROM sessions WHERE id = ?').run(token);
  res.json({ message: 'Sesión cerrada correctamente' });
});

app.get('/api/users', authMiddleware, requireRole('admin'), (req, res) => {
  const users = db.prepare('SELECT id, username, name, role, created_at FROM users ORDER BY id').all();
  res.json(users);
});

app.get('/api/operators', authMiddleware, requireRole('admin', 'supervisor'), (req, res) => {
  res.json(getOperators());
});

app.get('/api/assignments', authMiddleware, (req, res) => {
  res.json(getAssignmentsForUser(req.user));
});

app.post('/api/assignments', authMiddleware, requireRole('admin', 'supervisor'), (req, res) => {
  const { templateId, operatorId } = req.body || {};
  if (!templateId || !operatorId) {
    return res.status(400).json({ error: 'templateId y operatorId son obligatorios' });
  }
  const assignedUser = db.prepare('SELECT id, username, name, role FROM users WHERE id = ?').get(operatorId);
  if (!assignedUser) {
    return res.status(400).json({ error: 'Usuario no válido' });
  }
  const template = db.prepare('SELECT * FROM templates WHERE id = ?').get(templateId);
  if (!template) {
    return res.status(400).json({ error: 'Plantilla no encontrada' });
  }

  const existingActive = getActiveAssignment(assignedUser.id, template.id);
  if (existingActive) {
    return res.status(409).json({ error: 'Este checklist ya está asignado a ese usuario' });
  }

  db.prepare('INSERT INTO assignments (template_id, template_name, operator_id, operator_name, assigned_by_id, assigned_by_name, assigned_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(template.id, template.name, assignedUser.id, assignedUser.name, req.user.id, req.user.name, new Date().toISOString());
  res.status(201).json({ message: 'Checklist asignado correctamente' });
});

app.delete('/api/assignments/:id', authMiddleware, requireRole('admin', 'supervisor'), (req, res) => {
  const assignment = db.prepare('SELECT * FROM assignments WHERE id = ?').get(req.params.id);
  if (!assignment) {
    return res.status(404).json({ error: 'Asignación no encontrada' });
  }
  db.prepare('DELETE FROM assignments WHERE id = ?').run(req.params.id);
  res.json({ message: 'Asignación desasignada correctamente' });
});

app.post('/api/users', authMiddleware, requireRole('admin'), (req, res) => {
  const { username, name, password, role } = req.body || {};
  if (!username || !password || !role) {
    return res.status(400).json({ error: 'username, password y role son obligatorios' });
  }
  if (getUserByUsername(username)) {
    return res.status(409).json({ error: 'El usuario ya existe' });
  }
  const { salt, hash } = hashPassword(password);
  db.prepare('INSERT INTO users (username, name, role, password_hash, password_salt, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(username, name || username, role, hash, salt, new Date().toISOString());
  res.status(201).json({ message: 'Usuario creado correctamente' });
});

app.get('/api/templates', authMiddleware, (req, res) => {
  const rows = db.prepare(`
    SELECT t.*, a.name AS area_name
    FROM templates t
    LEFT JOIN areas a ON a.id = t.area_id
    ORDER BY t.name
  `).all();
  if (rows.length === 0) {
    db.prepare('INSERT OR REPLACE INTO templates (id, name, data, created_at) VALUES (?, ?, ?, ?)')
      .run(DEFAULT_TEMPLATE.id, DEFAULT_TEMPLATE.name, JSON.stringify(DEFAULT_TEMPLATE.categories), new Date().toISOString());
    return res.json([{ ...DEFAULT_TEMPLATE, areaId: null, areaName: null }]);
  }
  const templates = rows.map((row) => ({
    id: row.id,
    name: row.name,
    categories: JSON.parse(row.data),
    created_at: row.created_at,
    areaId: row.area_id || null,
    areaName: row.area_name || null
  }));
  res.json(templates);
});

app.post('/api/templates', authMiddleware, requireRole('admin', 'supervisor'), (req, res) => {
  const { id, name, categories, areaId } = req.body || {};
  if (!name || !Array.isArray(categories)) {
    return res.status(400).json({ error: 'name y categories son obligatorios' });
  }
  let finalAreaId = null;
  if (areaId) {
    const area = db.prepare('SELECT id FROM areas WHERE id = ?').get(areaId);
    if (!area) {
      return res.status(400).json({ error: 'Área no válida' });
    }
    finalAreaId = area.id;
  }
  const templateId = id && id.trim() ? id.trim() : `template_${Date.now()}`;
  db.prepare('INSERT OR REPLACE INTO templates (id, name, data, created_at, area_id) VALUES (?, ?, ?, ?, ?)')
    .run(templateId, name, JSON.stringify(categories), new Date().toISOString(), finalAreaId);
  res.status(201).json({ message: 'Plantilla guardada correctamente', id: templateId });
});

app.delete('/api/templates/:id', authMiddleware, requireRole('admin'), (req, res) => {
  db.prepare('DELETE FROM templates WHERE id = ?').run(req.params.id);
  res.json({ message: 'Plantilla eliminada' });
});

app.get('/api/areas', authMiddleware, (req, res) => {
  const areas = db.prepare('SELECT id, name, created_at FROM areas ORDER BY name').all();
  res.json(areas);
});

app.post('/api/areas', authMiddleware, requireRole('admin'), (req, res) => {
  const { name } = req.body || {};
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'name es obligatorio' });
  }
  const slug = name.trim().toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_-]/g, '');
  const areaId = slug ? `area_${slug}` : `area_${Date.now()}`;
  try {
    db.prepare('INSERT INTO areas (id, name, created_at) VALUES (?, ?, ?)').run(areaId, name.trim(), new Date().toISOString());
  } catch (err) {
    return res.status(409).json({ error: 'El área ya existe' });
  }
  res.status(201).json({ message: 'Área creada correctamente', id: areaId });
});

app.delete('/api/areas/:id', authMiddleware, requireRole('admin'), (req, res) => {
  const area = db.prepare('SELECT id FROM areas WHERE id = ?').get(req.params.id);
  if (!area) {
    return res.status(404).json({ error: 'Área no encontrada' });
  }
  // Unlink templates first so no checklist is ever left pointing at a deleted area.
  const deleteAreaTx = db.transaction((areaId) => {
    db.prepare('UPDATE templates SET area_id = NULL WHERE area_id = ?').run(areaId);
    db.prepare('DELETE FROM areas WHERE id = ?').run(areaId);
  });
  deleteAreaTx(req.params.id);
  res.json({ message: 'Área eliminada correctamente' });
});

app.get('/api/submissions', authMiddleware, (req, res) => {
  let rows;
  if (req.user.role === 'operator') {
    rows = db.prepare('SELECT * FROM submissions WHERE operator_id = ? ORDER BY date DESC').all(req.user.id);
  } else {
    rows = db.prepare('SELECT * FROM submissions ORDER BY date DESC').all();
  }
  const submissions = rows.map((row) => ({
    id: row.id,
    templateId: row.template_id,
    templateName: row.template_name,
    operatorName: row.operator_name,
    operatorId: row.operator_id,
    operatorRole: row.operator_role,
    date: row.date,
    signature: row.signature,
    results: JSON.parse(row.results),
    created_at: row.created_at
  }));
  res.json(submissions);
});

app.post('/api/submissions', authMiddleware, requireRole('operator', 'supervisor', 'admin'), (req, res) => {
  const { templateId, templateName, operatorName, results, date, signature } = req.body || {};
  if (!templateId || !templateName || !operatorName || !Array.isArray(results) || !date || !signature) {
    return res.status(400).json({ error: 'templateId, templateName, operatorName, date, signature y results son obligatorios' });
  }
  const invalidItem = results.find((item) => !['SI', 'NO'].includes(item.status));
  if (invalidItem) {
    return res.status(400).json({ error: 'Todos los ítems deben estar completos con SI o NO' });
  }

  if (req.user.role === 'operator') {
    const assignment = getAssignment(req.user.id, templateId);
    if (!assignment) {
      return res.status(403).json({ error: 'Checklist no asignado' });
    }
  }

  const insert = db.prepare('INSERT INTO submissions (template_id, template_name, operator_name, operator_id, operator_role, date, signature, results, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(templateId, templateName, operatorName, req.user.id, req.user.role, date, signature, JSON.stringify(results), new Date().toISOString());

  const submissionId = insert.lastInsertRowid;
  const savedRow = db.prepare('SELECT * FROM submissions WHERE id = ?').get(submissionId);
  const submission = savedRow ? {
    id: savedRow.id,
    templateId: savedRow.template_id,
    templateName: savedRow.template_name,
    operatorName: savedRow.operator_name,
    operatorId: savedRow.operator_id,
    operatorRole: savedRow.operator_role,
    date: savedRow.date,
    signature: savedRow.signature,
    results: savedRow.results ? JSON.parse(savedRow.results) : [],
    created_at: savedRow.created_at
  } : null;

  // If operator completed an assignment, return updated assignment info as well
  let updatedAssignment = null;
  if (req.user.role === 'operator') {
    const assignmentRow = db.prepare('SELECT * FROM assignments WHERE operator_id = ? AND template_id = ? ORDER BY assigned_at DESC').get(req.user.id, templateId);
    if (assignmentRow) {
      updatedAssignment = assignmentRow;
    }
  }

  res.status(201).json({ message: 'Control guardado correctamente', submission, assignment: updatedAssignment });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use((req, res) => {
  sendSafeError(res, 404, 'Recurso no encontrado');
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendSafeError(res, 400, 'Solicitud inválida');
  }

  const statusCode = Number.isInteger(err?.status) ? err.status : 500;
  const message = getSafeErrorMessage(statusCode, err);
  return sendSafeError(res, statusCode, message);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend corriendo en http://localhost:${PORT}`));

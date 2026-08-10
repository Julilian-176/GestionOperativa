const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());

const db = new Database('cuartel.db');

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
CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  template_id TEXT,
  template_name TEXT,
  operator_name TEXT,
  operator_id INTEGER,
  operator_role TEXT,
  date TEXT,
  results TEXT,
  created_at TEXT
);
`);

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

const ensureDefaultAdmin = () => {
  const count = db.prepare('SELECT COUNT(*) AS total FROM users').get().total;
  if (count === 0) {
    const { salt, hash } = hashPassword('<CONFIGURAR_PASSWORD>');
    db.prepare('INSERT INTO users (username, name, role, password_hash, password_salt, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run('admin', 'Administrador', 'admin', hash, salt, new Date().toISOString());
    console.log('Default admin created: username=admin password=<CONFIGURAR_PASSWORD>');
  }
};

ensureDefaultAdmin();

const authMiddleware = (req, res, next) => {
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

app.post('/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Usuario y contraseña requeridos' });
  }
  const user = getUserByUsername(username);
  if (!user || !verifyPassword(password, user.password_salt, user.password_hash)) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  const token = createSession(user.id);
  res.json({ token, user: { id: user.id, username: user.username, name: user.name, role: user.role } });
});

app.get('/auth/me', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

app.get('/api/users', authMiddleware, requireRole('admin'), (req, res) => {
  const users = db.prepare('SELECT id, username, name, role, created_at FROM users ORDER BY id').all();
  res.json(users);
});

app.post('/api/users', authMiddleware, requireRole('admin'), (req, res) => {
  const { username, name, password, role } = req.body || {};
  if (!username || !password || !role) {
    return res.status(400).json({ error: 'username, password y role son obligatorios' });
  }
  if (getUserByUsername(username)) {
    return res.status(400).json({ error: 'El usuario ya existe' });
  }
  const { salt, hash } = hashPassword(password);
  db.prepare('INSERT INTO users (username, name, role, password_hash, password_salt, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(username, name || username, role, hash, salt, new Date().toISOString());
  res.status(201).json({ message: 'Usuario creado correctamente' });
});

app.get('/api/templates', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT * FROM templates ORDER BY name').all();
  if (rows.length === 0) {
    db.prepare('INSERT OR REPLACE INTO templates (id, name, data, created_at) VALUES (?, ?, ?, ?)')
      .run(DEFAULT_TEMPLATE.id, DEFAULT_TEMPLATE.name, JSON.stringify(DEFAULT_TEMPLATE.categories), new Date().toISOString());
    return res.json([DEFAULT_TEMPLATE]);
  }
  const templates = rows.map((row) => ({
    id: row.id,
    name: row.name,
    categories: JSON.parse(row.data),
    created_at: row.created_at
  }));
  res.json(templates);
});

app.post('/api/templates', authMiddleware, requireRole('admin', 'supervisor'), (req, res) => {
  const { id, name, categories } = req.body || {};
  if (!name || !Array.isArray(categories)) {
    return res.status(400).json({ error: 'name y categories son obligatorios' });
  }
  const templateId = id && id.trim() ? id.trim() : `template_${Date.now()}`;
  db.prepare('INSERT OR REPLACE INTO templates (id, name, data, created_at) VALUES (?, ?, ?, ?)')
    .run(templateId, name, JSON.stringify(categories), new Date().toISOString());
  res.status(201).json({ message: 'Plantilla guardada correctamente', id: templateId });
});

app.delete('/api/templates/:id', authMiddleware, requireRole('admin'), (req, res) => {
  db.prepare('DELETE FROM templates WHERE id = ?').run(req.params.id);
  res.json({ message: 'Plantilla eliminada' });
});

app.get('/api/submissions', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT * FROM submissions ORDER BY date DESC').all();
  const submissions = rows.map((row) => ({
    id: row.id,
    templateId: row.template_id,
    templateName: row.template_name,
    operatorName: row.operator_name,
    operatorId: row.operator_id,
    operatorRole: row.operator_role,
    date: row.date,
    results: JSON.parse(row.results),
    created_at: row.created_at
  }));
  res.json(submissions);
});

app.post('/api/submissions', authMiddleware, requireRole('operator', 'supervisor', 'admin'), (req, res) => {
  const { templateId, templateName, operatorName, results, date } = req.body || {};
  if (!templateId || !templateName || !operatorName || !Array.isArray(results)) {
    return res.status(400).json({ error: 'templateId, templateName, operatorName y results son obligatorios' });
  }
  db.prepare('INSERT INTO submissions (template_id, template_name, operator_name, operator_id, operator_role, date, results, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(templateId, templateName, operatorName, req.user.id, req.user.role, date || new Date().toISOString(), JSON.stringify(results), new Date().toISOString());
  res.status(201).json({ message: 'Control guardado correctamente' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend corriendo en http://localhost:${PORT}`));

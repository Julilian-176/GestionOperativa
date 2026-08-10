import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import * as Lucide from 'lucide-react';
import './index.css';
import './App.css';

const AUTH_STORAGE_KEY = 'gestion-operativa-auth';
const API_BASE = import.meta.env.VITE_API_BASE || '';

const saveAuth = (payload) => window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload));
const clearAuth = () => window.localStorage.removeItem(AUTH_STORAGE_KEY);
const getStoredAuth = () => {
  try {
    return JSON.parse(window.localStorage.getItem(AUTH_STORAGE_KEY));
  } catch {
    return null;
  }
};

const apiFetch = async (path, options = {}) => {
  const stored = getStoredAuth();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  if (stored?.token) {
    headers.Authorization = `Bearer ${stored.token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });
  const text = await response.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }
  if (!response.ok) {
    if (response.status === 401) {
      clearAuth();
      window.location.reload();
    }
    throw new Error(body?.error || 'Error de comunicación con el backend');
  }
  return body;
};

const Button = ({ children, onClick, variant = 'primary', className = '', type = 'button', disabled = false }) => {
  const baseStyle = 'px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2';
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300',
    secondary: 'bg-slate-200 text-slate-800 hover:bg-slate-300 disabled:bg-slate-100',
    success: 'bg-green-600 text-white hover:bg-green-700 disabled:bg-green-300',
    danger: 'bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300',
    outline: 'border-2 border-slate-300 text-slate-700 hover:border-slate-400'
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden ${className}`}>
    {children}
  </div>
);

const LoginView = ({ onLogin, errorMessage }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await onLogin(username, password);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <Card className="p-8">
          <div className="text-center mb-6">
            <div className="bg-blue-600 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-200">
              <Lucide.Lock size={32} className="text-white" />
            </div>
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Ingreso Local</h1>
            <p className="text-slate-500">Configure un administrador inicial antes de usar la aplicación.</p>
          </div>
          {errorMessage && <div className="mb-4 text-sm text-red-600">{errorMessage}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Usuario</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-3 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
                placeholder="usuario"
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
                placeholder="contraseña"
                autoComplete="current-password"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Ingresando...' : 'Ingresar'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

const DashboardView = ({ user, onLogout, onOpenOperator, onOpenAdmin }) => (
  <div className="min-h-screen bg-slate-100 p-4 flex items-center justify-center">
    <div className="max-w-4xl w-full space-y-6">
      <Card className="p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Bienvenido, {user.name || user.username}</h1>
            <p className="text-slate-500 mt-2">Rol asignado: <span className="font-semibold text-slate-700">{user.role}</span></p>
          </div>
          <Button variant="outline" onClick={onLogout}>Cerrar sesión</Button>
        </div>
        <div className={`grid grid-cols-1 ${user.role === 'operator' ? '' : 'md:grid-cols-2'} gap-6`}>
          <div className="p-6 rounded-3xl border border-slate-200 bg-slate-50">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Registrar un control</h2>
            <p className="text-slate-600 mb-6">Carga un nuevo check list con el móvil y la inspección realizada.</p>
            <Button onClick={onOpenOperator} className="w-full">Ir a Check List</Button>
          </div>
          {user.role !== 'operator' && (
            <div className="p-6 rounded-3xl border border-slate-200 bg-slate-50">
              <h2 className="text-xl font-bold text-slate-800 mb-4">Administración</h2>
              <p className="text-slate-600 mb-6">Gestiona plantillas, lleva el registro y crea usuarios con roles.</p>
              <Button onClick={onOpenAdmin} className="w-full">Abrir panel</Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  </div>
);

const AdminView = ({ user, templates, submissions, users, operators, assignments, onSaveTemplate, onDeleteTemplate, onCreateUser, onAssignChecklist, onUnassignChecklist, onBack, onOpenOperator }) => {
  const [activeTab, setActiveTab] = useState('registros');
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [newUser, setNewUser] = useState({ username: '', name: '', password: '', role: 'operator' });
  const [createUserLoading, setCreateUserLoading] = useState(false);
  const [assignTemplateId, setAssignTemplateId] = useState('');
  const [assignOperatorId, setAssignOperatorId] = useState('');
  const [assignLoading, setAssignLoading] = useState(false);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState(null);
  const [filterOperatorId, setFilterOperatorId] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const selectedSubmission = submissions.find((sub) => String(sub.id) === String(selectedSubmissionId)) || null;

  const parseDate = (value) => {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  };

  const fromDate = parseDate(filterDateFrom);
  const toDate = parseDate(filterDateTo);

  const filteredSubmissions = submissions.filter((sub) => {
    const matchesOperator = !filterOperatorId || String(sub.operatorId) === String(filterOperatorId);
    const submissionDate = new Date(sub.date);
    const matchesFrom = !fromDate || submissionDate >= fromDate;
    const matchesTo = !toDate || submissionDate <= new Date(toDate.getTime() + 86400000 - 1);
    return matchesOperator && matchesFrom && matchesTo;
  });

  const filteredAssignments = assignments.filter((assignment) => {
    const matchesOperator = !filterOperatorId || String(assignment.operator_id) === String(filterOperatorId);
    const assignedDate = new Date(assignment.assigned_at);
    const matchesFrom = !fromDate || assignedDate >= fromDate;
    const matchesTo = !toDate || assignedDate <= new Date(toDate.getTime() + 86400000 - 1);
    return matchesOperator && matchesFrom && matchesTo;
  });

  const exportSubmissionToPdf = (submission) => {
    if (!submission) return;
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) return;
    const escapeHtml = (value = '') => String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    const rows = (submission.results || []).map((result, idx) => `
      <tr>
        <td style="padding:8px 6px;border-bottom:1px solid #e2e8f0;vertical-align:top;">${idx + 1}</td>
        <td style="padding:8px 6px;border-bottom:1px solid #e2e8f0;vertical-align:top;">${escapeHtml(result.item)}</td>
        <td style="padding:8px 6px;border-bottom:1px solid #e2e8f0;vertical-align:top;">${escapeHtml(result.status)}</td>
        <td style="padding:8px 6px;border-bottom:1px solid #e2e8f0;vertical-align:top;">${escapeHtml(result.observation || '-')}</td>
      </tr>
    `).join('');

    const html = `<!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${escapeHtml(submission.templateName)}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #0f172a; padding: 24px; }
            h1 { margin-bottom: 8px; }
            .meta { margin-bottom: 16px; color: #334155; }
            table { width: 100%; border-collapse: collapse; }
            th { text-align: left; background: #f8fafc; padding: 8px 6px; border-bottom: 2px solid #cbd5e1; }
          </style>
        </head>
        <body>
          <h1>${escapeHtml(submission.templateName)}</h1>
          <div class="meta">
            <div><strong>Fecha:</strong> ${escapeHtml(new Date(submission.date).toLocaleString())}</div>
            <div><strong>Responsable:</strong> ${escapeHtml(submission.operatorName || '-')}</div>
            <div><strong>Firma:</strong> ${escapeHtml(submission.signature || '-')}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Ítem</th>
                <th>Estado</th>
                <th>Observación</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </body>
      </html>`;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const handleCreateNewTemplate = () => {
    setEditingTemplate({ name: '', categories: [{ name: 'NUEVA CATEGORÍA', items: ['Nuevo ítem'] }] });
    setActiveTab('plantillas');
  };

  const saveTemplate = async () => {
    if (!editingTemplate?.name.trim()) {
      return;
    }
    await onSaveTemplate({
      ...editingTemplate,
      id: editingTemplate.id || editingTemplate.name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_-]/g, '')
    });
    setEditingTemplate(null);
  };

  const handleCreateUser = async () => {
    if (!newUser.username.trim() || !newUser.password.trim() || !newUser.role.trim()) {
      alert('Completa usuario, contraseña y rol.');
      return;
    }
    setCreateUserLoading(true);
    try {
      await onCreateUser(newUser);
      setNewUser({ username: '', name: '', password: '', role: 'operator' });
    } catch (error) {
      alert(error.message || 'No se pudo crear el usuario');
    } finally {
      setCreateUserLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!assignTemplateId || !assignOperatorId) {
      alert('Selecciona plantilla y operador.');
      return;
    }
    setAssignLoading(true);
    try {
      await onAssignChecklist({ templateId: assignTemplateId, operatorId: assignOperatorId });
      setAssignTemplateId('');
      setAssignOperatorId('');
      setActiveTab('asignaciones');
    } catch (error) {
      alert(error.message || 'No se pudo asignar el checklist');
    } finally {
      setAssignLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <button onClick={onBack} className="mb-2 flex items-center text-slate-500 hover:text-slate-800 text-sm font-medium">
              <Lucide.ArrowLeft size={16} className="mr-1" /> Volver al panel
            </button>
            <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
              <Lucide.Settings className="text-blue-600" /> Panel de Administración
            </h1>
            <p className="text-slate-500">Rol: {user.role}. Administra usuarios, plantillas y registros desde aquí.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onOpenOperator}>Completar Check List</Button>
            <Button variant="outline" onClick={onBack}>Volver</Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <button onClick={() => setActiveTab('registros')} className={`px-5 py-3 rounded-full border ${activeTab === 'registros' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200'}`}>Registros</button>
          <button onClick={() => setActiveTab('plantillas')} className={`px-5 py-3 rounded-full border ${activeTab === 'plantillas' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200'}`}>Plantillas</button>
          <button onClick={() => setActiveTab('asignaciones')} className={`px-5 py-3 rounded-full border ${activeTab === 'asignaciones' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200'}`}>Asignaciones</button>
          {user.role === 'admin' && <button onClick={() => setActiveTab('usuarios')} className={`px-5 py-3 rounded-full border ${activeTab === 'usuarios' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200'}`}>Usuarios</button>}
        </div>

        {activeTab === 'registros' && (
          <Card className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Últimos Registros</h2>
                <p className="text-slate-500">Controles guardados por el equipo.</p>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Operador</label>
                <select className="w-full p-3 border border-slate-300 rounded-lg" value={filterOperatorId} onChange={(e) => setFilterOperatorId(e.target.value)}>
                  <option value="">Todos</option>
                  {operators.map((operator) => (
                    <option key={operator.id} value={operator.id}>{operator.name || operator.username}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Desde</label>
                <input type="date" className="w-full p-3 border border-slate-300 rounded-lg" value={filterDateFrom} onChange={(e) => setFilterDateFrom(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Hasta</label>
                <input type="date" className="w-full p-3 border border-slate-300 rounded-lg" value={filterDateTo} onChange={(e) => setFilterDateTo(e.target.value)} />
              </div>
              <div className="flex items-end">
                <button type="button" onClick={() => { setFilterOperatorId(''); setFilterDateFrom(''); setFilterDateTo(''); }} className="w-full px-4 py-3 rounded-lg border border-slate-300 text-slate-700 bg-slate-50 hover:bg-slate-100">Limpiar filtros</button>
              </div>
            </div>
            {selectedSubmission && (
              <Card className="mb-6 border-blue-200 bg-blue-50">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 p-4">
                  <div>
                    <h3 className="font-semibold text-slate-800">Detalle del checklist</h3>
                    <p className="text-sm text-slate-600">{selectedSubmission.templateName} · {selectedSubmission.operatorName} · {new Date(selectedSubmission.date).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => exportSubmissionToPdf(selectedSubmission)}>Exportar PDF</Button>
                    <Button variant="outline" onClick={() => setSelectedSubmissionId(null)}>Cerrar detalle</Button>
                  </div>
                </div>
                <div className="px-4 pb-4 space-y-3">
                  {(selectedSubmission.results || []).map((result, index) => (
                    <div key={`${selectedSubmission.id}-${index}`} className="rounded-lg border border-slate-200 bg-white p-3">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                        <p className="font-medium text-slate-800">{result.item}</p>
                        <span className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-semibold ${result.status === 'SI' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {result.status}
                        </span>
                      </div>
                      {result.observation ? <p className="mt-2 text-sm text-slate-600">Observación: {result.observation}</p> : <p className="mt-2 text-sm text-slate-500">Sin observaciones.</p>}
                    </div>
                  ))}
                </div>
              </Card>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="text-xs text-slate-700 uppercase bg-slate-100">
                  <tr>
                    <th className="px-4 py-3 rounded-tl-lg">Fecha</th>
                    <th className="px-4 py-3">Plantilla</th>
                    <th className="px-4 py-3">Responsable</th>
                    <th className="px-4 py-3">Rol</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3 rounded-tr-lg">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubmissions.length === 0 ? (
                    <tr><td colSpan="6" className="text-center py-8">No hay registros según los filtros seleccionados.</td></tr>
                  ) : filteredSubmissions.map((sub) => {
                    const results = sub.results || [];
                    const missing = results.filter((r) => r.status === 'NO').length;
                    const yes = results.filter((r) => r.status === 'SI').length;
                    return (
                      <tr key={sub.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="px-4 py-3 whitespace-nowrap">{new Date(sub.date).toLocaleString()}</td>
                        <td className="px-4 py-3 font-bold text-slate-800">{sub.templateName}</td>
                        <td className="px-4 py-3">{sub.operatorName}</td>
                        <td className="px-4 py-3">{sub.operatorRole}</td>
                        <td className="px-4 py-3">
                          {missing > 0 ? (
                            <span className="bg-red-100 text-red-800 py-1 px-2 rounded-full text-xs font-bold border border-red-200">{missing} no conformes</span>
                          ) : (
                            <span className="bg-green-100 text-green-800 py-1 px-2 rounded-full text-xs font-bold border border-green-200">Sin faltantes</span>
                          )}
                          <div className="mt-2 text-xs text-slate-500">{yes} SI / {missing} NO</div>
                        </td>
                        <td className="px-4 py-3">
                          <Button variant="secondary" className="text-sm py-2" onClick={() => setSelectedSubmissionId(sub.id)}>
                            Ver respuestas
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {activeTab === 'plantillas' && (
          <Card className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Plantillas</h2>
                <p className="text-slate-500">Crea y edita los check lists que usarán los operadores.</p>
              </div>
              <Button onClick={handleCreateNewTemplate}>Crear nueva plantilla</Button>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {templates.map((template) => (
                <div key={template.id} className="rounded-3xl border border-slate-200 p-5 hover:border-blue-300 transition-colors bg-white shadow-sm">
                  <div className="flex justify-between items-start gap-4 mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">{template.name}</h3>
                      <p className="text-slate-500 text-sm mt-1">{template.categories.length} categorías</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="secondary" className="text-sm py-2" onClick={() => setEditingTemplate(JSON.parse(JSON.stringify(template)))}>Editar</Button>
                      <Button variant="danger" className="text-sm py-2" onClick={() => onDeleteTemplate(template.id)}>Borrar</Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {editingTemplate && (
              <div className="mt-8 p-6 rounded-3xl border border-blue-200 bg-slate-50 shadow-sm">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">{editingTemplate.id ? 'Editar plantilla' : 'Nueva plantilla'}</h3>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setEditingTemplate(null)}>Cancelar</Button>
                    <Button variant="success" onClick={saveTemplate}>Guardar</Button>
                  </div>
                </div>
                <div className="grid gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Nombre de la plantilla</label>
                    <input
                      value={editingTemplate.name}
                      onChange={(e) => setEditingTemplate({ ...editingTemplate, name: e.target.value })}
                      className="w-full p-3 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
                      placeholder="Móvil 21"
                    />
                  </div>
                  {editingTemplate.categories.map((category, catIndex) => (
                    <div key={catIndex} className="rounded-3xl border border-slate-200 p-4 bg-white">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                        <input
                          value={category.name}
                          onChange={(e) => {
                            const categories = [...editingTemplate.categories];
                            categories[catIndex].name = e.target.value;
                            setEditingTemplate({ ...editingTemplate, categories });
                          }}
                          className="w-full p-3 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
                          placeholder="Nombre del sector"
                        />
                        <Button variant="danger" onClick={() => setEditingTemplate({
                          ...editingTemplate,
                          categories: editingTemplate.categories.filter((_, idx) => idx !== catIndex)
                        })}>Eliminar</Button>
                      </div>
                      {category.items.map((item, itemIdx) => (
                        <div key={itemIdx} className="flex gap-2 mb-2 items-center">
                          <input
                            value={item}
                            onChange={(e) => {
                              const categories = [...editingTemplate.categories];
                              categories[catIndex].items[itemIdx] = e.target.value;
                              setEditingTemplate({ ...editingTemplate, categories });
                            }}
                            className="flex-1 p-3 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
                          />
                          <Button variant="outline" className="py-2" onClick={() => {
                            const categories = [...editingTemplate.categories];
                            categories[catIndex].items = categories[catIndex].items.filter((_, idx) => idx !== itemIdx);
                            setEditingTemplate({ ...editingTemplate, categories });
                          }}>Eliminar</Button>
                        </div>
                      ))}
                      <Button variant="secondary" onClick={() => {
                        const categories = [...editingTemplate.categories];
                        categories[catIndex].items.push('Nuevo ítem');
                        setEditingTemplate({ ...editingTemplate, categories });
                      }}>Agregar ítem</Button>
                    </div>
                  ))}
                  <Button variant="outline" onClick={() => {
                    setEditingTemplate({
                      ...editingTemplate,
                      categories: [...editingTemplate.categories, { name: 'NUEVO SECTOR', items: ['Nuevo ítem'] }]
                    });
                  }}>Agregar nuevo sector</Button>
                </div>
              </div>
            )}
          </Card>
        )}

        {activeTab === 'asignaciones' && (
          <Card className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Asignaciones</h2>
                <p className="text-slate-500">Asigna checklists a operadores y revisa el estado de cada tarea.</p>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Operador</label>
                <select className="w-full p-3 border border-slate-300 rounded-lg" value={filterOperatorId} onChange={(e) => setFilterOperatorId(e.target.value)}>
                  <option value="">Todos</option>
                  {operators.map((operator) => (
                    <option key={operator.id} value={operator.id}>{operator.name || operator.username}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Desde</label>
                <input type="date" className="w-full p-3 border border-slate-300 rounded-lg" value={filterDateFrom} onChange={(e) => setFilterDateFrom(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Hasta</label>
                <input type="date" className="w-full p-3 border border-slate-300 rounded-lg" value={filterDateTo} onChange={(e) => setFilterDateTo(e.target.value)} />
              </div>
              <div className="flex items-end">
                <button type="button" onClick={() => { setFilterOperatorId(''); setFilterDateFrom(''); setFilterDateTo(''); }} className="w-full px-4 py-3 rounded-lg border border-slate-300 text-slate-700 bg-slate-50 hover:bg-slate-100">Limpiar filtros</button>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="rounded-3xl border border-slate-200 p-5 bg-slate-50">
                <h3 className="font-semibold text-slate-800 mb-4">Asignar checklist</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Plantilla</label>
                    <select className="w-full p-3 border border-slate-300 rounded-lg" value={assignTemplateId} onChange={(e) => setAssignTemplateId(e.target.value)}>
                      <option value="">Selecciona una plantilla</option>
                      {templates.map((template) => (
                        <option key={template.id} value={template.id}>{template.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Usuario</label>
                    <select className="w-full p-3 border border-slate-300 rounded-lg" value={assignOperatorId} onChange={(e) => setAssignOperatorId(e.target.value)}>
                      <option value="">Selecciona un usuario</option>
                      {operators.map((operator) => (
                        <option key={operator.id} value={operator.id}>{operator.name || operator.username} ({operator.role})</option>
                      ))}
                    </select>
                  </div>
                  <Button variant="success" onClick={handleAssign} disabled={assignLoading}>
                    {assignLoading ? 'Asignando...' : 'Asignar checklist'}
                  </Button>
                </div>
              </div>
              <div className="rounded-3xl border border-slate-200 p-5 bg-white overflow-x-auto">
                <h3 className="font-semibold text-slate-800 mb-4">Asignaciones recientes</h3>
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="text-xs uppercase text-slate-700 bg-slate-100">
                    <tr>
                      <th className="px-3 py-2">Plantilla</th>
                      <th className="px-3 py-2">Operador</th>
                      <th className="px-3 py-2">Asignado por</th>
                      <th className="px-3 py-2">Estado</th>
      <th className="px-3 py-2">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAssignments.length === 0 ? (
                      <tr><td colSpan="5" className="px-3 py-4 text-slate-500">No hay asignaciones según los filtros seleccionados.</td></tr>
                    ) : filteredAssignments.map((assignment) => (
                      <tr key={assignment.id} className="border-t border-slate-100 hover:bg-slate-50">
                        <td className="px-3 py-3">{assignment.template_name}</td>
                        <td className="px-3 py-3">{assignment.operator_name}</td>
                        <td className="px-3 py-3">{assignment.assigned_by_name}</td>
                        <td className="px-3 py-3 uppercase">{assignment.status}</td>
                        <td className="px-3 py-3">
                          <Button variant="danger" className="text-sm py-2" onClick={() => onUnassignChecklist(assignment.id)}>
                            Desasignar
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Card>
        )}

        {activeTab === 'usuarios' && user.role === 'admin' && (
          <Card className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Gestión de usuarios</h2>
                <p className="text-slate-500">Crea cuentas con roles y administra el acceso.</p>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="rounded-3xl border border-slate-200 p-5 bg-slate-50">
                <h3 className="font-semibold text-slate-800 mb-4">Crear nuevo usuario</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Nombre</label>
                    <input className="w-full p-3 border border-slate-300 rounded-lg" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} placeholder="Nombre completo" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Usuario</label>
                    <input className="w-full p-3 border border-slate-300 rounded-lg" value={newUser.username} onChange={(e) => setNewUser({ ...newUser, username: e.target.value })} placeholder="usuario" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Contraseña</label>
                    <input type="password" className="w-full p-3 border border-slate-300 rounded-lg" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} placeholder="contraseña" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Rol</label>
                    <select className="w-full p-3 border border-slate-300 rounded-lg" value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
                      <option value="operator">Operador</option>
                      <option value="supervisor">Supervisor</option>
                      <option value="admin">Administrador</option>
                    </select>
                  </div>
                  <Button variant="success" onClick={handleCreateUser} disabled={createUserLoading}>
                    {createUserLoading ? 'Creando...' : 'Crear usuario'}
                  </Button>
                </div>
              </div>
              <div className="rounded-3xl border border-slate-200 p-5 bg-white overflow-x-auto">
                <h3 className="font-semibold text-slate-800 mb-4">Usuarios existentes</h3>
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="text-xs uppercase text-slate-700 bg-slate-100">
                    <tr>
                      <th className="px-3 py-2">Usuario</th>
                      <th className="px-3 py-2">Nombre</th>
                      <th className="px-3 py-2">Rol</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.length === 0 ? (
                      <tr><td colSpan="3" className="px-3 py-4 text-slate-500">No hay usuarios creados.</td></tr>
                    ) : users.map((item) => (
                      <tr key={item.id} className="border-t border-slate-100 hover:bg-slate-50">
                        <td className="px-3 py-3 font-medium text-slate-800">{item.username}</td>
                        <td className="px-3 py-3">{item.name}</td>
                        <td className="px-3 py-3 uppercase">{item.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

const OperatorView = ({ templates, assignments, submissions, onSubmit, onBack, user }) => {
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('');
  const [selectedSubmissionId, setSelectedSubmissionId] = useState('');
  const [operatorName, setOperatorName] = useState(user?.name || '');
  const [signature, setSignature] = useState('');
  const [formData, setFormData] = useState({});
  const [observations, setObservations] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedAssignment = assignments.find((assignment) => String(assignment.id) === String(selectedAssignmentId));
  const activeTemplate = selectedAssignment ? templates.find((template) => template.id === selectedAssignment.template_id) : null;
  const mySubmissions = (submissions || []).filter((submission) => String(submission.operatorId) === String(user?.id));
  const selectedSubmission = mySubmissions.find((submission) => String(submission.id) === String(selectedSubmissionId));

  const latestSubmission = selectedAssignment
    ? mySubmissions
        .filter((submission) => submission.templateId === selectedAssignment.template_id && submission.operatorId === user.id)
        .sort((a, b) => new Date(b.date) - new Date(a.date))[0]
    : null;

  const assignedTasks = assignments.filter((assignment) => assignment.status === 'assigned' || !assignment.status);

  const totalItems = activeTemplate ? activeTemplate.categories.reduce((sum, category) => sum + category.items.length, 0) : 0;
  const completedItems = activeTemplate ? activeTemplate.categories.reduce((sum, category) => sum + category.items.reduce((itemSum, item) => {
    const status = formData[`${category.name}::${item}`];
    return itemSum + (status === 'SI' || status === 'NO' ? 1 : 0);
  }, 0), 0) : 0;
  const missingItems = totalItems - completedItems;
  const canSubmit = (selectedAssignment?.status === 'assigned' || !selectedAssignment?.status) && operatorName.trim() && signature.trim() && missingItems === 0;

  const handleToggle = (categoryName, itemName, value) => {
    setFormData((prev) => ({ ...prev, [`${categoryName}::${itemName}`]: value }));
  };

  const handleObservation = (categoryName, itemName, value) => {
    setObservations((prev) => ({ ...prev, [`${categoryName}::${itemName}`]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedAssignment || (selectedAssignment.status && selectedAssignment.status !== 'assigned')) {
      alert('No puedes enviar este checklist.');
      return;
    }
    if (!activeTemplate || !operatorName.trim() || !signature.trim()) {
      alert('Completa tu nombre y firma antes de enviar.');
      return;
    }
    if (missingItems > 0) {
      alert('Todos los ítems del checklist deben estar completos con SI o NO antes de firmar y enviar.');
      return;
    }

    const results = [];
    activeTemplate.categories.forEach((category) => {
      category.items.forEach((item) => {
        const key = `${category.name}::${item}`;
        results.push({
          category: category.name,
          item,
          status: formData[key] || 'NO REVISADO',
          observation: observations[key] || ''
        });
      });
    });

    setIsSubmitting(true);
    await onSubmit({
      templateId: activeTemplate.id,
      templateName: activeTemplate.name,
      operatorName: operatorName.trim(),
      results,
      date: new Date().toISOString(),
      signature: signature.trim()
    });
    setIsSubmitting(false);
    setSelectedAssignmentId('');
    setFormData({});
    setObservations({});
    setSignature('');
  };

  const exportSubmissionToPdf = (submission) => {
    if (!submission) return;
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) return;
    const escapeHtml = (value = '') => String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    const rows = (submission.results || []).map((result, idx) => `
      <tr>
        <td style="padding:8px 6px;border-bottom:1px solid #e2e8f0;vertical-align:top;">${idx + 1}</td>
        <td style="padding:8px 6px;border-bottom:1px solid #e2e8f0;vertical-align:top;">${escapeHtml(result.item)}</td>
        <td style="padding:8px 6px;border-bottom:1px solid #e2e8f0;vertical-align:top;">${escapeHtml(result.status)}</td>
        <td style="padding:8px 6px;border-bottom:1px solid #e2e8f0;vertical-align:top;">${escapeHtml(result.observation || '-')}</td>
      </tr>
    `).join('');

    const html = `<!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${escapeHtml(submission.templateName)}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #0f172a; padding: 24px; }
            h1 { margin-bottom: 8px; }
            .meta { margin-bottom: 16px; color: #334155; }
            table { width: 100%; border-collapse: collapse; }
            th { text-align: left; background: #f8fafc; padding: 8px 6px; border-bottom: 2px solid #cbd5e1; }
          </style>
        </head>
        <body>
          <h1>${escapeHtml(submission.templateName)}</h1>
          <div class="meta">
            <div><strong>Fecha:</strong> ${escapeHtml(new Date(submission.date).toLocaleString())}</div>
            <div><strong>Responsable:</strong> ${escapeHtml(submission.operatorName || '-')}</div>
            <div><strong>Firma:</strong> ${escapeHtml(submission.signature || '-')}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Ítem</th>
                <th>Estado</th>
                <th>Observación</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </body>
      </html>`;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  if (selectedSubmissionId && selectedSubmission) {
    return (
      <div className="bg-slate-50 min-h-screen pb-24">
        <div className="bg-white border-b border-slate-200 p-4 sticky top-0 z-10 shadow-sm flex items-center justify-between">
          <button onClick={() => setSelectedSubmissionId('')} className="p-2 -ml-2 text-slate-600">
            <Lucide.ArrowLeft size={24} />
          </button>
          <h1 className="font-bold text-lg text-slate-800 truncate px-2">{selectedSubmission.templateName}</h1>
          <button type="button" onClick={() => exportSubmissionToPdf(selectedSubmission)} className="px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-700 hover:bg-slate-50">
            Exportar PDF
          </button>
        </div>
        <div className="p-4 max-w-3xl mx-auto space-y-6">
          <Card className="p-4">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-3">
                <span className="font-semibold">Fecha:</span>
                <span>{new Date(selectedSubmission.date).toLocaleString()}</span>
              </div>
              <div className="flex flex-wrap gap-3">
                <span className="font-semibold">Firma:</span>
                <span>{selectedSubmission.signature}</span>
              </div>
            </div>
          </Card>
          {selectedSubmission.results.map((result, idx) => (
            <Card key={idx} className="p-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-medium text-slate-800">{result.item}</p>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${result.status === 'SI' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {result.status}
                  </span>
                </div>
                {result.observation ? <p className="text-slate-600 text-sm">Observación: {result.observation}</p> : null}
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!selectedAssignmentId) {
    return (
      <div className="p-4 max-w-3xl mx-auto h-full pt-12">
        <button onClick={onBack} className="mb-6 flex items-center text-slate-500 hover:text-slate-800">
          <Lucide.ArrowLeft size={20} className="mr-2" /> Volver
        </button>
        <div className="text-center mb-8">
          <Lucide.ClipboardCheck size={64} className="mx-auto text-blue-500 mb-4" />
          <h2 className="text-2xl font-bold text-slate-800">Mis asignaciones</h2>
          <p className="text-slate-500 mt-2">Revisa los checklists asignados para realizar.</p>
        </div>
        <div className="space-y-6">
          {assignedTasks.length === 0 ? (
            <Card className="p-6 text-center text-slate-500">No tienes asignaciones activas.</Card>
          ) : (
            <div className="space-y-3">
              {assignedTasks.map((assignment) => {
                const template = templates.find((templateItem) => templateItem.id === assignment.template_id);
                return (
                  <Card key={assignment.id} className="hover:shadow-lg transition-shadow">
                    <button className="w-full text-left p-5 flex items-center justify-between" onClick={() => setSelectedAssignmentId(String(assignment.id))}>
                      <div>
                        <span className="font-semibold text-lg text-slate-700">{assignment.template_name || template?.name || 'Checklist sin plantilla'}</span>
                        <p className="text-slate-500 text-sm mt-1">Asignado el {new Date(assignment.assigned_at).toLocaleDateString()} por {assignment.assigned_by_name}</p>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">Asignado</span>
                        <Lucide.ChevronRight className="text-slate-400 mt-2" />
                      </div>
                    </button>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
        <div className="mt-12">
          <h3 className="text-xl font-semibold text-slate-800 mb-4">Mis registros</h3>
          {mySubmissions.length === 0 ? (
            <p className="text-slate-500">Aún no tienes controles realizados.</p>
          ) : (
            <div className="space-y-3">
              {mySubmissions.map((item) => (
                <Card key={item.id} className="p-4 hover:shadow-lg transition-shadow">
                  <button type="button" onClick={() => setSelectedSubmissionId(String(item.id))} className="w-full text-left">
                    <p className="text-slate-800 font-semibold">{item.templateName}</p>
                    <p className="text-slate-500 text-sm">{new Date(item.date).toLocaleString()}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                      <span>Estado: {item.results.filter((r) => r.status === 'NO').length > 0 ? 'Tiene no conformidades' : 'Sin faltantes'}</span>
                      <span className="text-slate-400">•</span>
                      <span>Respuestas: {item.results.filter((r) => r.status === 'SI').length} SI / {item.results.filter((r) => r.status === 'NO').length} NO</span>
                    </div>
                  </button>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!selectedAssignment) {
    return (
      <div className="p-4 max-w-3xl mx-auto h-full pt-12 text-center text-red-600">Asignación no encontrada.</div>
    );
  }

  const isCompleted = selectedAssignment.status === 'completed';

  if (isCompleted) {
    return (
      <div className="bg-slate-50 min-h-screen pb-24">
        <div className="bg-white border-b border-slate-200 p-4 sticky top-0 z-10 shadow-sm flex items-center justify-between">
          <button onClick={() => setSelectedAssignmentId('')} className="p-2 -ml-2 text-slate-600">
            <Lucide.ArrowLeft size={24} />
          </button>
          <h1 className="font-bold text-lg text-slate-800 truncate px-2">{selectedAssignment.template_name}</h1>
          <div className="w-8" />
        </div>
        <div className="p-4 max-w-3xl mx-auto space-y-6">
          <Card className="p-4">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-3">
                <span className="font-semibold">Estado:</span>
                <span className="text-sm bg-green-100 text-green-800 rounded-full px-3 py-1">Completado</span>
              </div>
              <div className="flex flex-wrap gap-3">
                <span className="font-semibold">Asignado:</span>
                <span>{new Date(selectedAssignment.assigned_at).toLocaleString()}</span>
              </div>
              {selectedAssignment.completed_at && (
                <div className="flex flex-wrap gap-3">
                  <span className="font-semibold">Completado:</span>
                  <span>{new Date(selectedAssignment.completed_at).toLocaleString()}</span>
                </div>
              )}
              {latestSubmission && (
                <div className="flex flex-wrap gap-3">
                  <span className="font-semibold">Firma:</span>
                  <span>{latestSubmission.signature}</span>
                </div>
              )}
            </div>
          </Card>

          {latestSubmission ? (
            <div className="space-y-4">
              {latestSubmission.results.map((result, idx) => (
                <Card key={idx} className="p-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-medium text-slate-800">{result.item}</p>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${result.status === 'SI' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {result.status}
                      </span>
                    </div>
                    {result.observation ? <p className="text-slate-600 text-sm">Observación: {result.observation}</p> : null}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-6 text-slate-500">No se encontró el detalle del control completado.</Card>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      <div className="bg-white border-b border-slate-200 p-4 sticky top-0 z-10 shadow-sm flex items-center justify-between">
        <button onClick={() => setSelectedAssignmentId('')} className="p-2 -ml-2 text-slate-600">
          <Lucide.ArrowLeft size={24} />
        </button>
        <h1 className="font-bold text-lg text-slate-800 truncate px-2">{activeTemplate?.name || selectedAssignment.template_name}</h1>
        <div className="flex gap-2 items-center">
          <span className="text-sm text-blue-700">Asignado</span>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="p-4 max-w-2xl mx-auto space-y-6">
        <Card className="p-4">
          <label className="block text-sm font-semibold text-slate-700 mb-2">Nombre del Responsable</label>
          <input
            type="text"
            required
            className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="Ej. Agustina Sequeira"
            value={operatorName}
            onChange={(e) => setOperatorName(e.target.value)}
          />
        </Card>
        {activeTemplate ? activeTemplate.categories.map((category, catIdx) => (
          <div key={catIdx} className="mb-6">
            <h3 className="bg-slate-800 text-white p-3 rounded-t-xl font-bold uppercase text-sm tracking-wider sticky top-16 z-0 shadow-sm">{category.name}</h3>
            <div className="bg-white rounded-b-xl border border-t-0 border-slate-200 shadow-sm divide-y divide-slate-100">
              {category.items.map((item, itemIdx) => {
                const key = `${category.name}::${item}`;
                const status = formData[key];
                return (
                  <div key={itemIdx} className="p-4 flex flex-col md:flex-row md:items-start gap-4">
                    <div className="flex-1">
                      <p className="font-medium text-slate-800 leading-tight">{item}</p>
                    </div>
                    <div className="flex flex-col gap-2 md:w-64 shrink-0">
                      <div className="flex rounded-lg overflow-hidden border border-slate-300">
                        <button type="button" onClick={() => handleToggle(category.name, item, 'SI')} className={`flex-1 py-2 font-bold text-sm transition-colors ${status === 'SI' ? 'bg-green-500 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>SÍ</button>
                        <button type="button" onClick={() => handleToggle(category.name, item, 'NO')} className={`flex-1 py-2 font-bold text-sm transition-colors border-l border-slate-300 ${status === 'NO' ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>NO</button>
                      </div>
                      <input
                        type="text"
                        placeholder="Observaciones (opcional)..."
                        className="w-full p-2 text-sm border border-slate-300 rounded-md outline-none focus:border-blue-500"
                        value={observations[key] || ''}
                        onChange={(e) => handleObservation(category.name, item, e.target.value)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )) : (
          <Card className="p-6 text-slate-500">No se encontró la plantilla asignada.</Card>
        )}
        <Card className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Firma electrónica</label>
            <input
              type="text"
              required
              placeholder="Escribe tu firma para validar"
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
            />
          </div>
          {missingItems > 0 && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              Faltan {missingItems} ítem{missingItems === 1 ? '' : 's'} por completar con SI o NO antes de poder firmar y enviar.
            </div>
          )}
        </Card>
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20">
          <div className="max-w-2xl mx-auto flex gap-4">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setSelectedAssignmentId('')}>Cancelar</Button>
            <Button type="submit" variant="primary" className="flex-2 w-full py-3 text-lg" disabled={isSubmitting || !canSubmit}>{isSubmitting ? 'Enviando...' : 'Firmar y Enviar'}</Button>
          </div>
        </div>
      </form>
    </div>
  );
};

const App = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [users, setUsers] = useState([]);
  const [operators, setOperators] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [view, setView] = useState('dashboard');

  const loadData = async (userRole) => {
    try {
      const sharedPromises = [
        apiFetch('/api/templates'),
        apiFetch('/api/submissions'),
        apiFetch('/api/assignments')
      ];

      const [templatesData, submissionsData, assignmentsData] = await Promise.all(sharedPromises);
      setTemplates(templatesData);
      setSubmissions(submissionsData);
      setAssignments(assignmentsData);

      if (userRole === 'admin') {
        const [usersData, operatorsData] = await Promise.all([
          apiFetch('/api/users'),
          apiFetch('/api/operators')
        ]);
        setUsers(usersData || []);
        setOperators(operatorsData || []);
      } else if (userRole === 'supervisor') {
        // Supervisors can fetch operators but not the full users list (admins only)
        const operatorsData = await apiFetch('/api/operators');
        setOperators(operatorsData || []);
        setUsers([]);
      } else {
        setUsers([]);
        setOperators([]);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    const stored = getStoredAuth();
    if (!stored?.token || !stored?.user) {
      setLoading(false);
      return;
    }
    setCurrentUser(stored.user);
    apiFetch('/auth/me')
      .then(() => loadData(stored.user.role))
      .catch(() => {
        clearAuth();
        setCurrentUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogin = async (username, password) => {
    try {
      setError(null);
      const result = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      saveAuth(result);
      setCurrentUser(result.user);
      setView(result.user.role === 'operator' ? 'operator' : 'dashboard');
      await loadData(result.user.role);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const handleLogout = () => {
    clearAuth();
    setCurrentUser(null);
    setTemplates([]);
    setSubmissions([]);
    setUsers([]);
    setView('dashboard');
  };

  const handleSaveTemplate = async (templateData) => {
    setError(null);
    await apiFetch('/api/templates', {
      method: 'POST',
      body: JSON.stringify(templateData)
    });
    await loadData(currentUser?.role);
  };

  const handleDeleteTemplate = async (templateId) => {
    if (!window.confirm('¿Eliminar esta plantilla?')) return;
    setError(null);
    await apiFetch(`/api/templates/${templateId}`, { method: 'DELETE' });
    await loadData(currentUser?.role);
  };

  const handleSubmitChecklist = async (submissionData) => {
    setError(null);
    try {
      const result = await apiFetch('/api/submissions', {
        method: 'POST',
        body: JSON.stringify(submissionData)
      });
      alert(result?.message || '¡Check list enviado exitosamente!');

      // If backend returned the created submission, prepend it to state so Mis registros se actualiza inmediatamente
      if (result?.submission) {
        setSubmissions((prev) => [result.submission, ...(prev || [])]);
      }

      // If backend returned updated assignment, replace it in assignments (or remove if completed)
      if (result?.assignment) {
        setAssignments((prev) => {
          if (!prev) return prev;
          return prev.map((a) => (String(a.id) === String(result.assignment.id) ? result.assignment : a));
        });
      } else {
        // fallback: reload data to be safe
        await loadData(currentUser?.role);
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const handleCreateUser = async (userData) => {
    setError(null);
    await apiFetch('/api/users', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    await loadData(currentUser?.role);
  };

  const handleAssignChecklist = async (assignmentData) => {
    setError(null);
    await apiFetch('/api/assignments', {
      method: 'POST',
      body: JSON.stringify(assignmentData)
    });
    await loadData(currentUser?.role);
  };

  const handleUnassignChecklist = async (assignmentId) => {
    if (!window.confirm('¿Desasignar este checklist?')) return;
    setError(null);
    await apiFetch(`/api/assignments/${assignmentId}`, { method: 'DELETE' });
    await loadData(currentUser?.role);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-500">Cargando aplicación...</p>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginView onLogin={handleLogin} errorMessage={error} />;
  }

  if (view === 'operator') {
    return <OperatorView templates={templates} assignments={assignments} submissions={submissions} onSubmit={handleSubmitChecklist} onBack={() => setView('dashboard')} user={currentUser} />;
  }

  if (view === 'admin') {
    return (
      <AdminView
        user={currentUser}
        templates={templates}
        submissions={submissions}
        users={users}
        operators={operators}
        assignments={assignments}
        onSaveTemplate={handleSaveTemplate}
        onDeleteTemplate={handleDeleteTemplate}
        onCreateUser={handleCreateUser}
        onAssignChecklist={handleAssignChecklist}
        onUnassignChecklist={handleUnassignChecklist}
        onBack={() => setView('dashboard')}
        onOpenOperator={() => setView('operator')}
      />
    );
  }

  return <DashboardView user={currentUser} onLogout={handleLogout} onOpenOperator={() => setView('operator')} onOpenAdmin={() => setView('admin')} />;
};

const root = createRoot(document.getElementById('root'));
root.render(<App />);

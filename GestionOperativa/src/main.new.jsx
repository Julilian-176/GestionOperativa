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
            <p className="text-slate-500">Usuario administrador configurado durante la instalación</p>
          </div>
          {errorMessage && <div className="mb-4 text-sm text-red-600">{errorMessage}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Usuario</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-3 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
                placeholder="admin"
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
                placeholder="<CONFIGURAR_PASSWORD>"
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-3xl border border-slate-200 bg-slate-50">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Registrar un control</h2>
            <p className="text-slate-600 mb-6">Carga un nuevo check list con el móvil y la inspección realizada.</p>
            <Button onClick={onOpenOperator} className="w-full">Ir a Check List</Button>
          </div>
          <div className="p-6 rounded-3xl border border-slate-200 bg-slate-50">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Administración</h2>
            <p className="text-slate-600 mb-6">Gestiona plantillas, lleva el registro y crea usuarios con roles.</p>
            <Button onClick={onOpenAdmin} className="w-full">Abrir panel</Button>
          </div>
        </div>
      </Card>
    </div>
  </div>
);

const AdminView = ({ user, templates, submissions, users, onSaveTemplate, onDeleteTemplate, onCreateUser, onBack, onOpenOperator }) => {
  const [activeTab, setActiveTab] = useState('registros');
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [newUser, setNewUser] = useState({ username: '', name: '', password: '', role: 'operator' });
  const [createUserLoading, setCreateUserLoading] = useState(false);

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
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="text-xs text-slate-700 uppercase bg-slate-100">
                  <tr>
                    <th className="px-4 py-3 rounded-tl-lg">Fecha</th>
                    <th className="px-4 py-3">Plantilla</th>
                    <th className="px-4 py-3">Responsable</th>
                    <th className="px-4 py-3">Rol</th>
                    <th className="px-4 py-3 rounded-tr-lg">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.length === 0 ? (
                    <tr><td colSpan="5" className="text-center py-8">No hay registros aún.</td></tr>
                  ) : submissions.map((sub) => {
                    const missing = sub.results.filter((r) => r.status === 'NO').length;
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

const OperatorView = ({ templates, onSubmit, onBack, user }) => {
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [operatorName, setOperatorName] = useState(user?.name || '');
  const [formData, setFormData] = useState({});
  const [observations, setObservations] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeTemplate = templates.find((template) => template.id === selectedTemplateId);

  const handleToggle = (categoryName, itemName, value) => {
    setFormData((prev) => ({ ...prev, [`${categoryName}::${itemName}`]: value }));
  };

  const handleObservation = (categoryName, itemName, value) => {
    setObservations((prev) => ({ ...prev, [`${categoryName}::${itemName}`]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!activeTemplate || !operatorName.trim()) {
      alert('Por favor completa tu nombre y selecciona un sector.');
      return;
    }
    setIsSubmitting(true);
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
    await onSubmit({
      templateId: activeTemplate.id,
      templateName: activeTemplate.name,
      operatorName: operatorName.trim(),
      results,
      date: new Date().toISOString()
    });
    setIsSubmitting(false);
    setSelectedTemplateId('');
    setFormData({});
    setObservations({});
  };

  if (!selectedTemplateId) {
    return (
      <div className="p-4 max-w-md mx-auto h-full flex flex-col pt-12">
        <button onClick={onBack} className="mb-6 flex items-center text-slate-500 hover:text-slate-800">
          <Lucide.ArrowLeft size={20} className="mr-2" /> Volver
        </button>
        <div className="text-center mb-8">
          <Lucide.ClipboardCheck size={64} className="mx-auto text-blue-500 mb-4" />
          <h2 className="text-2xl font-bold text-slate-800">Nuevo Check List</h2>
          <p className="text-slate-500 mt-2">Selecciona el móvil o sector a controlar.</p>
        </div>
        <div className="space-y-3">
          {templates.map((template) => (
            <Card key={template.id} className="hover:shadow-lg transition-shadow">
              <button className="w-full text-left p-5 flex items-center justify-between" onClick={() => setSelectedTemplateId(template.id)}>
                <span className="font-semibold text-lg text-slate-700">{template.name}</span>
                <Lucide.ChevronRight className="text-slate-400" />
              </button>
            </Card>
          ))}
          {templates.length === 0 && (
            <p className="text-center text-slate-500 p-4">No hay plantillas disponibles. El administrador debe crear una.</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      <div className="bg-white border-b border-slate-200 p-4 sticky top-0 z-10 shadow-sm flex items-center justify-between">
        <button onClick={() => setSelectedTemplateId('')} className="p-2 -ml-2 text-slate-600">
          <Lucide.ArrowLeft size={24} />
        </button>
        <h1 className="font-bold text-lg text-slate-800 truncate px-2">{activeTemplate.name}</h1>
        <div className="flex gap-2 items-center">
          <span className="text-sm text-slate-500">{user?.role}</span>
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
        {activeTemplate.categories.map((category, catIdx) => (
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
        ))}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20">
          <div className="max-w-2xl mx-auto flex gap-4">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setSelectedTemplateId('')}>Cancelar</Button>
            <Button type="submit" variant="primary" className="flex-2 w-full py-3 text-lg" disabled={isSubmitting}>{isSubmitting ? 'Enviando...' : 'Firmar y Enviar'}</Button>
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
  const [view, setView] = useState('dashboard');

  const loadData = async (userRole) => {
    try {
      const [templatesData, submissionsData] = await Promise.all([
        apiFetch('/api/templates'),
        apiFetch('/api/submissions')
      ]);
      setTemplates(templatesData);
      setSubmissions(submissionsData);
      if (userRole === 'admin') {
        const usersData = await apiFetch('/api/users');
        setUsers(usersData);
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
    await apiFetch('/api/submissions', {
      method: 'POST',
      body: JSON.stringify(submissionData)
    });
    alert('¡Check list enviado exitosamente!');
    await loadData(currentUser?.role);
  };

  const handleCreateUser = async (userData) => {
    setError(null);
    await apiFetch('/api/users', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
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
    return <OperatorView templates={templates} onSubmit={handleSubmitChecklist} onBack={() => setView('dashboard')} user={currentUser} />;
  }

  if (view === 'admin') {
    return (
      <AdminView
        user={currentUser}
        templates={templates}
        submissions={submissions}
        users={users}
        onSaveTemplate={handleSaveTemplate}
        onDeleteTemplate={handleDeleteTemplate}
        onCreateUser={handleCreateUser}
        onBack={() => setView('dashboard')}
        onOpenOperator={() => setView('operator')}
      />
    );
  }

  return <DashboardView user={currentUser} onLogout={handleLogout} onOpenOperator={() => setView('operator')} onOpenAdmin={() => setView('admin')} />;
};

const root = createRoot(document.getElementById('root'));
root.render(<App />);

import React from 'react';
import { Button, Card } from './ui.jsx';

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

export default DashboardView;

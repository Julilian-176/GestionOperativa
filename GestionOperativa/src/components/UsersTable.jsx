import React from 'react';

const UsersTable = ({ users }) => (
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
);

export default UsersTable;

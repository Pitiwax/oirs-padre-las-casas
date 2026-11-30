import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart3, Building2, Filter, MessageSquareQuote } from 'lucide-react';

export default function DashboardJefatura({ token }) {
  const [solicitudes, setSolicitudes] = useState([]);
  const [centros, setCentros] = useState([]);
  const [centroFiltro, setCentroFiltro] = useState('TODOS');

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` };
    axios.get('http://localhost:4000/api/solicitudes', { headers }).then(res => setSolicitudes(res.data));
    axios.get('http://localhost:4000/api/solicitudes/catalogos').then(res => setCentros(res.data.centros));
  }, [token]);

  const filtradas = centroFiltro === 'TODOS'
    ? solicitudes
    : solicitudes.filter(s => s.centro_nombre === centroFiltro);

  const motivos = ['SOME', 'Farmacia', 'Tiempos de Espera', 'Trato al Usuario', 'Infraestructura', 'Otro'];
  const conteoMotivos = motivos.map(m => ({
    motivo: m,
    total: filtradas.filter(s => s.categoria_nombre === m).length
  })).sort((a, b) => b.total - a.total);

  const maxCat = Math.max(...conteoMotivos.map(c => c.total), 1);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-200">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-institucional flex items-center gap-2">
              <BarChart3 size={28} /> Dashboard Analítico Cualitativo — Red de Salud Padre Las Casas
            </h2>
            <p className="text-gray-600 text-sm">
              Supervisión gerencial de causas raíz y trazabilidad anonimizada (Ley N° 19.628)
            </p>
          </div>

          <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-xl border border-blue-200">
            <Filter size={18} className="text-institucional" />
            <select
              value={centroFiltro}
              onChange={(e) => setCentroFiltro(e.target.value)}
              className="bg-transparent font-bold text-institucional outline-none"
            >
              <option value="TODOS">Todos los centros (10)</option>
              {centros.map(c => (
                <option key={c.id_establecimiento} value={c.nombre}>{c.nombre}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-100 border border-slate-300 rounded-2xl p-4">
            <p className="text-xs font-bold text-gray-600 uppercase">Total Filtrado</p>
            <p className="text-3xl font-black text-institucional mt-1">{filtradas.length}</p>
          </div>
          {['Reclamo', 'Sugerencia', 'Felicitacion'].map(tipo => (
            <div key={tipo} className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
              <p className="text-xs font-bold text-gray-600 uppercase">{tipo}s</p>
              <p className="text-3xl font-black text-institucional mt-1">
                {filtradas.filter(s => s.tipo_solicitud === tipo).length}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="text-lg font-bold text-institucional mb-4">Motivos de Disconformidad / Causa Raíz</h3>
            <div className="space-y-3">
              {conteoMotivos.map(cat => (
                <div key={cat.motivo}>
                  <div className="flex justify-between font-bold text-sm text-gray-700 mb-1">
                    <span>{cat.motivo}</span>
                    <span>{cat.total} ({filtradas.length ? Math.round((cat.total / filtradas.length) * 100) : 0}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                    <div
                      className="bg-institucional h-4 rounded-full transition-all duration-500"
                      style={{ width: `${(cat.total / maxCat) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-institucional mb-4 flex items-center gap-2">
              <MessageSquareQuote size={20} /> Ultimas Solicitudes Recibidas
              
            </h3>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {filtradas.slice(0, 6).map(s => (
                <div key={s.id_solicitud} className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-sm">
                  <div className="flex justify-between text-xs font-bold text-institucional mb-1">
                    <span>{s.centro_nombre} · {s.categoria_nombre}</span>
                    <span>{s.estado_actual}</span>
                  </div>
                  <p className="text-gray-700 italic">"{s.descripcion}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <h3 className="text-lg font-bold text-institucional mb-3 flex items-center gap-2">
          <Building2 size={20} /> Rendimiento Consolidado por Establecimiento
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100 text-institucional border-b-2 border-institucional">
                <th className="p-3">Establecimiento</th>
                <th className="p-3">Sector</th>
                <th className="p-3">Recibidas</th>
                <th className="p-3">Respondidas</th>
                <th className="p-3">Tasa Resolución</th>
              </tr>
            </thead>
            <tbody>
              {centros.map(c => {
                const delCentro = solicitudes.filter(s => s.centro_nombre === c.nombre);
                const resp = delCentro.filter(s => s.estado_actual === 'Respondido').length;
                const tasa = delCentro.length ? Math.round((resp / delCentro.length) * 100) : 0;
                return (
                  <tr key={c.id_establecimiento} className="border-b">
                    <td className="p-3 font-semibold">{c.nombre}</td>
                    <td className="p-3">{c.tipo_sector}</td>
                    <td className="p-3 font-bold">{delCentro.length}</td>
                    <td className="p-3 text-emerald-700 font-bold">{resp}</td>
                    <td className="p-3 font-bold">{tasa}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

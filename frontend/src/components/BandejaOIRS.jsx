import { useState, useEffect, Fragment } from 'react';
import axios from 'axios';
import { Clock, Send, ShieldAlert, History } from 'lucide-react';

export default function BandejaOIRS({ token, usuario }) {
  const [solicitudes, setSolicitudes] = useState([]);
  const [seleccionada, setSeleccionada] = useState(null);
  const [historialLogs, setHistorialLogs] = useState([]);
  const [respuesta, setRespuesta] = useState('');
  const [nuevoEstado, setNuevoEstado] = useState('Respondido');

  const cargarSolicitudes = async () => {
    const res = await axios.get('http://localhost:4000/api/solicitudes', {
      headers: { Authorization: `Bearer ${token}` }
    });
    setSolicitudes(res.data);
  };

  useEffect(() => {
    cargarSolicitudes();
  }, []);

  const alternarSeleccion = async (sol) => {
    if (seleccionada?.id_solicitud === sol.id_solicitud) {
      setSeleccionada(null);
      setHistorialLogs([]);
    } else {
      setSeleccionada(sol);
      setRespuesta(sol.respuesta_oficial || '');
      setNuevoEstado(sol.estado_actual === 'Ingresado' ? 'Respondido' : sol.estado_actual);
      try {
        const resLogs = await axios.get(`http://localhost:4000/api/solicitudes/${sol.folio}/historial`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setHistorialLogs(resLogs.data);
      } catch {
        setHistorialLogs([]);
      }
    }
  };

  const guardarGestion = async (e) => {
    e.preventDefault();
    await axios.put(
      `http://localhost:4000/api/solicitudes/${seleccionada.id_solicitud}/responder`,
      { estado_actual: nuevoEstado, respuesta_oficial: respuesta },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setSeleccionada(null);
    cargarSolicitudes();
  };

  const colorSemaforo = (color) => {
    if (color === 'ROJO') return 'bg-red-100 text-red-800 border-red-400';
    if (color === 'AMARILLO') return 'bg-amber-100 text-amber-800 border-amber-400';
    return 'bg-emerald-100 text-emerald-800 border-emerald-400';
  };
  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-200">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-institucional">Bandeja de Trazabilidad OIRS</h2>
            <p className="text-gray-600">Control de plazos legales (Ley N° 20.584 - 15 días hábiles)</p>
          </div>
          <span className="bg-blue-100 text-institucional px-4 py-2 rounded-xl font-bold">
            Total solicitudes: {solicitudes.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-institucional text-white">
                <th className="p-3 rounded-tl-xl">Semáforo Plazo</th>
                <th className="p-3">Folio</th>
                <th className="p-3">Tipo</th>
                <th className="p-3">Centro de Salud</th>
                <th className="p-3">Causa Raíz</th>
                <th className="p-3">Estado</th>
                <th className="p-3 rounded-tr-xl">Acción</th>
              </tr>
            </thead>
            <tbody>
              {solicitudes.map((sol) => {
                const estaAbierta = seleccionada?.id_solicitud === sol.id_solicitud;
                return (
                  <Fragment key={sol.id_solicitud}>
                    <tr className={`border-b transition ${estaAbierta ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
                      <td className="p-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-extrabold border inline-flex items-center gap-1 ${colorSemaforo(sol.semaforo)}`}>
                          <Clock size={14} /> {sol.semaforo} ({sol.dias_restantes}d)
                        </span>
                      </td>
                      <td className="p-3 font-bold text-institucional">{sol.folio}</td>
                      <td className="p-3">{sol.tipo_solicitud}</td>
                      <td className="p-3">{sol.centro_nombre}</td>
                      <td className="p-3 font-semibold">{sol.categoria_nombre}</td>
                      <td className="p-3">{sol.estado_actual}</td>
                      <td className="p-3">
                        <button
                          onClick={() => alternarSeleccion(sol)}
                          className={`px-4 py-1.5 rounded-lg text-sm font-bold text-white transition ${
                            estaAbierta ? 'bg-gray-600 hover:bg-gray-700' : 'bg-institucional hover:bg-institucionalHover'
                          }`}
                        >
                          {estaAbierta ? 'Cerrar' : usuario.rol === 'JEFATURA' ? 'Auditar' : 'Gestionar'}
                        </button>
                      </td>
                    </tr>

                    {estaAbierta && (
                      <tr className="bg-blue-50/70 border-b-2 border-institucional">
                        <td colSpan="7" className="p-5">
                          <div className="bg-white p-5 rounded-xl border border-blue-200 shadow-inner space-y-4">
                            <div className="flex flex-wrap justify-between items-center border-b pb-2">
                              <h3 className="text-lg font-bold text-institucional">
                                Trazabilidad Completa — Folio {sol.folio} ({sol.centro_nombre})
                              </h3>
                              <span className="text-xs font-semibold text-gray-500">
                                Ingresado: {new Date(sol.fecha_ingreso).toLocaleString('es-CL')} | Límite Legal: {new Date(sol.fecha_limite_legal).toLocaleDateString('es-CL')}
                              </span>
                            </div>

                            <p className="bg-gray-50 p-3.5 rounded-xl border text-gray-800">
                              <strong>Relato del ciudadano:</strong> {sol.descripcion}
                            </p>

                            {!sol.es_anonima && (
                              <p className="text-sm text-gray-700">
                                <strong>Solicitante:</strong> {sol.nombres} {sol.apellido_paterno} | <strong>RUT:</strong> {sol.rut} | <strong>Contacto:</strong> {sol.email || sol.telefono || 'No solicita'}
                              </p>
                            )}

                            {/* Línea de tiempo de Auditoría NoSQL (MongoDB) */}
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                              <h4 className="text-sm font-bold text-institucional flex items-center gap-1.5 mb-2">
                                <History size={16} /> Bitácora de Auditoría Inmutable (MongoDB)
                              </h4>
                              {historialLogs.length === 0 ? (
                                <p className="text-xs text-gray-500">Sin eventos registrados.</p>
                              ) : (
                                <ul className="space-y-1.5 text-xs">
                                  {historialLogs.map((log, idx) => (
                                    <li key={idx} className="flex items-center gap-2 text-gray-700">
                                      <span className="w-2 h-2 rounded-full bg-institucional"></span>
                                      <strong>{new Date(log.fecha).toLocaleString('es-CL')}</strong> — <span className="font-bold text-blue-900">{log.accion}</span> (Rol: {log.rol_usuario})
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>

                            {usuario.rol !== 'JEFATURA' ? (
                              <form onSubmit={guardarGestion} className="space-y-3 pt-2">
                                <div>
                                  <label className="block text-sm font-bold mb-1">Actualizar Estado:</label>
                                  <select
                                    value={nuevoEstado}
                                    onChange={(e) => setNuevoEstado(e.target.value)}
                                    className="border rounded-xl p-2 bg-white font-semibold"
                                  >
                                    <option value="En Revision">En Revisión</option>
                                    <option value="Respondido">Respondido</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-sm font-bold mb-1">Respuesta Oficial al Usuario:</label>
                                  <textarea
                                    rows="3"
                                    required
                                    value={respuesta}
                                    onChange={(e) => setRespuesta(e.target.value)}
                                    placeholder="Redacte la respuesta formal de la OIRS..."
                                    className="w-full border rounded-xl p-3 bg-white"
                                  />
                                </div>
                                <div className="flex gap-3">
                                  <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-xl font-bold inline-flex items-center gap-2">
                                    <Send size={16} /> Guardar y Auditar
                                  </button>
                                  <button type="button" onClick={() => setSeleccionada(null)} className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-xl font-bold">
                                    Cancelar
                                  </button>
                                </div>
                              </form>
                            ) : (
                              <div className="space-y-2 pt-1">
                                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm">
                                  <strong>Respuesta Oficial Emitida:</strong>{' '}
                                  {sol.respuesta_oficial ? sol.respuesta_oficial : <span className="italic text-gray-500">Pendiente de respuesta por funcionario OIRS.</span>}
                                </div>
                                <p className="text-amber-700 font-bold text-xs flex items-center gap-1">
                                  <ShieldAlert size={14} /> Privilegio Jefatura: Acceso de auditoría y supervisión (solo lectura, sin alteración de folios).
                                </p>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

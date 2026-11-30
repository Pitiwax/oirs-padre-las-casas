import { useState } from 'react';
import TotemCiudadano from './components/TotemCiudadano';
import LoginModal from './components/LoginModal';
import BandejaOIRS from './components/BandejaOIRS';
import DashboardJefatura from './components/DashboardJefatura';
import { ShieldCheck, LogOut, LayoutDashboard, Inbox, MonitorSmartphone } from 'lucide-react';

function LogoSaludPLC() {
  return (
    <div className="flex items-center gap-4">
      <div className="w-20 h-20 rounded-2xl bg-white p-1 shadow-md flex items-center justify-center shrink-0 overflow-hidden">
        <img
          src="/logo-plc.jfif"
          alt="Logo Departamento de Salud Municipal Padre Las Casas"
          className="w-full h-full object-contain scale-125"
        />
      </div>
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-emerald-300 block">
          Departamento de Salud Municipal
        </span>
        <h1 className="text-xl font-extrabold tracking-tight text-white leading-tight">
          Red de Salud Padre Las Casas
        </h1>
        <p className="text-xs text-blue-200">
          Sistema Integral de Gestión, Trazabilidad y Analítica OIRS
        </p>
      </div>
    </div>
  );
}


export default function App() {
  const [vista, setVista] = useState('totem');
  const [sesion, setSesion] = useState(null);
  const [mostrarLogin, setMostrarLogin] = useState(false);

  const manejarLogin = (datos) => {
    setSesion(datos);
    setMostrarLogin(false);
    setVista(datos.usuario.rol === 'JEFATURA' ? 'dashboard' : 'bandeja');
  };

  const cerrarSesion = () => {
    setSesion(null);
    setVista('totem');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9]">
      <header className="bg-institucional text-white shadow-lg border-b-4 border-emerald-500">
        <div className="max-w-6xl mx-auto px-6 py-3.5 flex flex-wrap justify-between items-center gap-4">
          <LogoSaludPLC />

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setVista('totem')}
              className={`px-4 py-2.5 rounded-xl font-bold text-sm inline-flex items-center gap-2 transition ${
                vista === 'totem' ? 'bg-white text-institucional shadow' : 'bg-blue-900/80 hover:bg-blue-800 text-white'
              }`}
            >
              <MonitorSmartphone size={18} /> Modo Tótem
            </button>

            {!sesion ? (
              <button
                onClick={() => setMostrarLogin(true)}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-bold text-sm inline-flex items-center gap-2 shadow transition"
              >
                <ShieldCheck size={18} /> Acceso Funcionario
              </button>
            ) : (
              <>
                <button
                  onClick={() => setVista('bandeja')}
                  className={`px-4 py-2.5 rounded-xl font-bold text-sm inline-flex items-center gap-2 transition ${
                    vista === 'bandeja' ? 'bg-white text-institucional shadow' : 'bg-blue-900/80 hover:bg-blue-800 text-white'
                  }`}
                >
                  <Inbox size={18} /> Bandeja OIRS
                </button>
                <button
                  onClick={() => setVista('dashboard')}
                  className={`px-4 py-2.5 rounded-xl font-bold text-sm inline-flex items-center gap-2 transition ${
                    vista === 'dashboard' ? 'bg-white text-institucional shadow' : 'bg-blue-900/80 hover:bg-blue-800 text-white'
                  }`}
                >
                  <LayoutDashboard size={18} /> Dashboard
                </button>
                <button
                  onClick={cerrarSesion}
                  className="px-3.5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 font-bold text-sm inline-flex items-center gap-1 transition"
                  title="Cerrar sesión"
                >
                  <LogOut size={18} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {sesion && (
        <div className="bg-white border-b border-gray-200 px-6 py-2 text-xs text-gray-600">
          <div className="max-w-6xl mx-auto flex justify-between items-center">
            <span>
              Sesión activa: <strong className="text-institucional">{sesion.usuario.nombre}</strong>
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
              Perfil: {sesion.usuario.rol}
            </span>
          </div>
        </div>
      )}

      <main className="flex-1 py-6">
        {vista === 'totem' && <TotemCiudadano />}
        {vista === 'bandeja' && sesion && <BandejaOIRS token={sesion.token} usuario={sesion.usuario} />}
        {vista === 'dashboard' && sesion && <DashboardJefatura token={sesion.token} />}
      </main>

      <footer className="bg-white border-t border-gray-200 py-3 px-6 text-center text-xs text-gray-500">
        Red de Salud Municipal de Padre Las Casas · Cumplimiento Ley N.º 20.584 (Plazos OIRS) y Ley N.º 19.628 (Protección de Datos)
      </footer>

      {mostrarLogin && (
        <LoginModal onLoginSuccess={manejarLogin} onClose={() => setMostrarLogin(false)} />
      )}
    </div>
  );
}

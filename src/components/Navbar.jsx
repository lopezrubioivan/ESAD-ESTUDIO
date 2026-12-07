import { LogOut, BookOpen, ClipboardCheck, ShieldCheck, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ activeTab, onNavigate, onOpenChangePassword }) {
  const { profile, isAdmin, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-[#D0D5D2] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="flex items-baseline gap-3 text-left"
        >
          <span className="font-display text-3xl tracking-wider text-black">ESAD·ESTUDIO</span>
          <span className="hidden text-xs font-medium uppercase tracking-widest text-[#4E4B66] sm:inline">
            Murcia · Interpretación
          </span>
        </button>

        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-medium transition ${
              activeTab === 'catalog'
                ? 'bg-[#212121] text-white'
                : 'text-[#4E4B66] hover:bg-[#F4F4F4] hover:text-black'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Simulacros</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('attempts')}
            className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-medium transition ${
              activeTab === 'attempts'
                ? 'bg-[#212121] text-white'
                : 'text-[#4E4B66] hover:bg-[#F4F4F4] hover:text-black'
            }`}
          >
            <ClipboardCheck className="h-4 w-4" />
            <span>Mis entregas</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-medium transition ${
                activeTab === 'admin'
                  ? 'bg-[#0056A7] text-white'
                  : 'text-[#0056A7] hover:bg-[#F4F4F4]'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Panel Profesora</span>
            </button>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden text-right md:block">
            <p className="text-xs font-semibold text-[#212121]">{profile?.display_name}</p>
            <p className="text-[11px] text-[#858585]">
              {isAdmin ? 'Profesora / Admin' : 'Alumnado'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenChangePassword}
            title="Cambiar contraseña"
            className="inline-flex items-center gap-1.5 rounded border border-[#D0D5D2] px-2.5 py-1.5 text-xs font-medium text-[#4E4B66] transition hover:border-[#0056A7] hover:text-[#0056A7]"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Contraseña</span>
          </button>
          <button
            type="button"
            onClick={signOut}
            title="Cerrar sesión"
            className="inline-flex items-center gap-1.5 rounded border border-[#D0D5D2] px-2.5 py-1.5 text-xs font-medium text-[#4E4B66] transition hover:border-[#212121] hover:text-black"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}

import { useState } from 'react';
import { Lock, User, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const STUDENT_DOMAIN = 'alumnos.unestudio.art';

function resolveLoginIdentifier(raw) {
  const clean = raw.trim().toLowerCase();
  if (!clean) return '';
  return clean.includes('@') ? clean : `${clean}@${STUDENT_DOMAIN}`;
}

export default function AuthView() {
  const { signIn } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const resolvedEmail = resolveLoginIdentifier(identifier);
    if (!resolvedEmail) {
      setError('Introduce tu usuario o correo.');
      return;
    }

    setSubmitting(true);
    try {
      await signIn(resolvedEmail, password);
    } catch (err) {
      setError('Usuario o contraseña incorrectos.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F4F4F4] px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="font-display text-5xl tracking-wider text-black">ESAD·ESTUDIO</h1>
          <p className="mt-1 text-xs font-medium uppercase tracking-[0.2em] text-[#4E4B66]">
            Pruebas de Acceso ESAD Murcia · Interpretación
          </p>
        </div>

        <div className="border border-[#D0D5D2] bg-white p-6 sm:p-8">
          <div className="mb-6 border-b border-[#EBEBEB] pb-3">
            <h2 className="font-display text-2xl text-black">Acceso al aula</h2>
            <p className="mt-0.5 text-xs text-[#4E4B66]">
              Introduce el usuario y la contraseña facilitados por tu profesora.
            </p>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2 border border-[#CF2E2E]/30 bg-[#CF2E2E]/5 p-3 text-xs text-[#CF2E2E]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-[#4E4B66]">
                Usuario o correo
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#858585]" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Ej. 01 o hola@unestudio.art"
                  className="w-full border border-[#D0D5D2] bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#0056A7]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-[#4E4B66]">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#858585]" />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tu contraseña"
                  className="w-full border border-[#D0D5D2] bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#0056A7]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#0056A7] py-2.5 text-sm font-semibold text-white transition hover:bg-[#004486] disabled:opacity-50"
            >
              {submitting ? 'Entrando...' : 'Entrar al aula'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#858585]">
            ¿No recuerdas tu contraseña? Pídesela a tu profesora.
          </p>
        </div>
      </div>

      <p className="mt-8 text-center text-[11px] text-[#858585]">
        Material de uso formativo exclusivo · Primer Ejercicio ESAD Murcia (2027–2028)
      </p>
    </div>
  );
}

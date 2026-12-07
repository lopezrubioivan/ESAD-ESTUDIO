import { useState } from 'react';
import { Lock, Mail, User, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthView() {
  const { signIn, signUp, resetPassword } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');

    if (mode === 'register') {
      if (!displayName.trim()) {
        setError('Introduce tu nombre y apellidos.');
        return;
      }
      if (!privacyAccepted) {
        setError('Debes aceptar el aviso de privacidad y protección de datos (RGPD).');
        return;
      }
      if (password.length < 6) {
        setError('La contraseña debe tener al menos 6 caracteres.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signIn(email.trim(), password);
      } else if (mode === 'forgot') {
        await resetPassword(email.trim());
        setInfo(
          'Te hemos enviado un correo con el enlace para restablecer tu contraseña. Revisa tu bandeja de entrada (o spam).'
        );
        setMode('login');
      } else {
        const res = await signUp({ email: email.trim(), password, displayName });
        if (!res.session) {
          setInfo(
            'Cuenta creada. Revisa tu correo electrónico para confirmar tu dirección y después inicia sesión.'
          );
          setMode('login');
        }
      }
    } catch (err) {
      setError(err.message || 'No se pudo completar la operación.');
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
          <div className="mb-6 flex border-b border-[#EBEBEB]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex-1 pb-3 text-sm font-semibold transition ${
                mode === 'login'
                  ? 'border-b-2 border-[#0056A7] text-[#0056A7]'
                  : 'text-[#858585] hover:text-[#212121]'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`flex-1 pb-3 text-sm font-semibold transition ${
                mode === 'register'
                  ? 'border-b-2 border-[#0056A7] text-[#0056A7]'
                  : 'text-[#858585] hover:text-[#212121]'
              }`}
            >
              Crear cuenta
            </button>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2 border border-[#CF2E2E]/30 bg-[#CF2E2E]/5 p-3 text-xs text-[#CF2E2E]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="mb-4 flex items-start gap-2 border border-[#008000]/30 bg-[#008000]/5 p-3 text-xs text-[#008000]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{info}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-[#4E4B66]">
                  Nombre y apellidos
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#858585]" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Ej. Laura Martínez"
                    className="w-full border border-[#D0D5D2] bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#0056A7]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-[#4E4B66]">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#858585]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full border border-[#D0D5D2] bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#0056A7]"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-xs font-medium uppercase tracking-wide text-[#4E4B66]">
                    Contraseña
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError('');
                        setInfo('');
                      }}
                      className="text-xs font-medium text-[#0056A7] hover:underline"
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#858585]" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full border border-[#D0D5D2] bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#0056A7]"
                  />
                </div>
              </div>
            )}

            {mode === 'register' && (
              <label className="flex items-start gap-2.5 pt-1 text-xs text-[#4E4B66]">
                <input
                  type="checkbox"
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#0056A7]"
                />
                <span>
                  Acepto el tratamiento privado de mis datos académicos exclusivamente para la
                  preparación y corrección de simulacros del taller (RGPD).
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#0056A7] py-2.5 text-sm font-semibold text-white transition hover:bg-[#004486] disabled:opacity-50"
            >
              {submitting
                ? 'Procesando...'
                : mode === 'login'
                ? 'Entrar al aula'
                : mode === 'forgot'
                ? 'Enviar enlace de recuperación'
                : 'Registrarme'}
            </button>

            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className="w-full text-center text-xs font-medium text-[#4E4B66] hover:text-black"
              >
                ← Volver a iniciar sesión
              </button>
            )}
          </form>
        </div>
      </div>

      <p className="mt-8 text-center text-[11px] text-[#858585]">
        Material de uso formativo exclusivo · Primer Ejercicio ESAD Murcia (2027–2028)
      </p>
    </div>
  );
}

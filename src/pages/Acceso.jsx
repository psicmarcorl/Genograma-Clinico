import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { api, auth } from '@/api/client';
import { Loader2, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { LogoGenograma } from '@/components/genogram/TopBar';
import { safeReturnTo } from '@/lib/authReturnTo';

const AVISO =
  'Cada cuenta es privada. Tus genogramas solo los ves tú. Usa iniciales o seudónimo del consultante, nunca nombres completos.';

const CAMPO =
  'h-12 w-full rounded-xl border border-[#7D8E8B] bg-white pl-10 pr-3 text-[14px] text-[#1F2D2C] outline-none placeholder:text-[#7D8E8B] focus:border-[#0F6E68]';

const ETIQUETA = 'mb-1 block text-[12.5px] font-semibold text-[#1F2D2C]';

/** Mensajes de Firebase Auth en español. */
const mensajeDe = (err, porDefecto) => {
  const codigo = err?.code || '';
  if (['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-login-credentials'].includes(codigo))
    return 'Correo o contraseña incorrectos.';
  if (codigo === 'auth/email-already-in-use') return 'Ya existe una cuenta con ese correo. Inicia sesión.';
  if (codigo === 'auth/invalid-email') return 'El correo no es válido.';
  if (codigo === 'auth/weak-password') return 'La contraseña es muy débil.';
  if (codigo === 'auth/too-many-requests') return 'Demasiados intentos. Espera unos minutos.';
  if (codigo === 'auth/network-request-failed') return 'Sin conexión. Revisa tu internet.';
  return porDefecto;
};

export default function Acceso({ modoInicial = 'entrar' }) {
  const [modo, setModo] = useState(modoInicial);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const volver = safeReturnTo();

  const cambiarModo = (nuevo) => {
    setModo(nuevo);
    setError('');
  };

  const entrar = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      window.location.hash = `#${volver}`;
    } catch (err) {
      setError(mensajeDe(err, 'Correo o contraseña incorrectos.'));
    } finally {
      setCargando(false);
    }
  };

  const crearCuenta = async (e) => {
    e.preventDefault();
    setError('');
    if (!nombre.trim()) {
      setError('Escribe tu nombre.');
      return;
    }
    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    setCargando(true);
    try {
      const credencial = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(credencial.user, { displayName: nombre.trim() });
      await api.auth.updateMe({ full_name: nombre.trim() });
      window.location.hash = `#${volver}`;
    } catch (err) {
      setError(mensajeDe(err, 'No se pudo crear la cuenta.'));
    } finally {
      setCargando(false);
    }
  };


  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#F3F6F5] px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex items-center gap-2">
            <LogoGenograma className="h-7 w-7" />
            <h1 className="text-[22px] font-semibold tracking-tight text-[#1F2D2C]">Genograma Clínico</h1>
          </div>
          <p className="mt-2 text-[13px] text-[#55655F]">
            Uso clínico privado · cada cuenta con su propio espacio
          </p>
        </div>

        <div className="rounded-2xl border border-[#D3DCDA] bg-white p-5 shadow-sm sm:p-6">
          <>
              <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-[#F3F6F5] p-1">
                <button
                  type="button"
                  onClick={() => cambiarModo('crear')}
                  className={`h-10 rounded-lg text-[13px] transition-colors ${
                    modo === 'crear'
                      ? 'bg-white font-semibold text-[#0B5651] shadow-sm'
                      : 'font-medium text-[#55655F]'
                  }`}
                >
                  Crear cuenta
                </button>
                <button
                  type="button"
                  onClick={() => cambiarModo('entrar')}
                  className={`h-10 rounded-lg text-[13px] transition-colors ${
                    modo === 'entrar'
                      ? 'bg-white font-semibold text-[#0B5651] shadow-sm'
                      : 'font-medium text-[#55655F]'
                  }`}
                >
                  Iniciar sesión
                </button>
              </div>

              {error && (
                <div className="mb-4 rounded-xl bg-[#FBEDF1] px-3 py-2 text-[12.5px] text-[#8A2E4A]">{error}</div>
              )}

              <form onSubmit={modo === 'crear' ? crearCuenta : entrar} className="space-y-3">
                {modo === 'crear' && (
                  <div>
                    <label htmlFor="nombre" className={ETIQUETA}>
                      Nombre
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55655F]" />
                      <input
                        id="nombre"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        autoComplete="name"
                        placeholder="Tu nombre"
                        className={CAMPO}
                        required
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="correo" className={ETIQUETA}>
                    Correo electrónico
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55655F]" />
                    <input
                      id="correo"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      placeholder="tu@correo.com"
                      className={CAMPO}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="clave" className={ETIQUETA}>
                    Contraseña
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55655F]" />
                    <input
                      id="clave"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete={modo === 'crear' ? 'new-password' : 'current-password'}
                      placeholder="Mínimo 8 caracteres"
                      className={CAMPO}
                      minLength={modo === 'crear' ? 8 : undefined}
                      required
                    />
                  </div>
                  <div className="mt-2 text-right">
                    <Link to="/forgot-password" className="text-[12px] font-medium text-[#0F6E68] hover:underline">
                      ¿Olvidaste tu contraseña? Recuperarla
                    </Link>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={cargando}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0F6E68] text-[14px] font-semibold text-white transition-colors hover:bg-[#0B5651] disabled:bg-[#B4C0BE]"
                >
                  {cargando ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {modo === 'crear'
                    ? cargando
                      ? 'Creando cuenta…'
                      : 'Crear cuenta'
                    : cargando
                      ? 'Entrando…'
                      : 'Iniciar sesión'}
                </button>
              </form>

              <div className="mt-5 rounded-xl border border-[#D3DCDA] bg-[#F3F6F5] p-3">
                <p className="flex gap-2 text-[11.5px] leading-snug text-[#55655F]">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F6E68]" />
                  {AVISO}
                </p>
              </div>
          </>
        </div>
      </div>
    </div>
  );
}
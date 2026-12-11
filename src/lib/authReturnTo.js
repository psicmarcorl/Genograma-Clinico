// Ruta interna a la que volver tras iniciar sesión. La app usa rutas con # (HashRouter),
// así que solo se acepta una ruta interna que empiece con una sola barra.
export function safeReturnTo() {
  const raw = new URLSearchParams(window.location.hash.split('?')[1] || '').get('returnTo');
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return '/';
  return raw;
}

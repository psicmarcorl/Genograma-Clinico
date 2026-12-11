import { useLocation, Link } from 'react-router-dom';

export default function PageNotFound() {
  const location = useLocation();
  const pageName = location.pathname.substring(1);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F3F6F5] p-6">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="space-y-2">
          <h1 className="text-7xl font-light text-[#B4C0BE]">404</h1>
          <div className="mx-auto h-0.5 w-16 bg-[#D3DCDA]" />
        </div>
        <div className="space-y-3">
          <h2 className="text-2xl font-medium text-[#1F2D2C]">Página no encontrada</h2>
          <p className="leading-relaxed text-[#55655F]">
            La página <span className="font-medium text-[#1F2D2C]">"{pageName}"</span> no existe en esta app.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center rounded-xl bg-[#0F6E68] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0B5651]"
        >
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}

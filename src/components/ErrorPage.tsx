import { useRouteError, isRouteErrorResponse, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function ErrorPage() {
  const error = useRouteError();
  let errorMessage = 'Terjadi kesalahan sistem.';
  let statusCode = '500';

  if (isRouteErrorResponse(error)) {
    statusCode = String(error.status);
    if (error.status === 404) {
      errorMessage = 'Halaman yang Anda cari tidak ditemukan.';
    } else {
      errorMessage = error.statusText || errorMessage;
    }
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  return (
    <div className="min-h-[70vh] bg-surface-canvas flex flex-col items-center justify-center text-center px-md py-3xl">
      <span className="inline-flex items-center gap-xs rounded-full bg-primary-tint border border-primary-border text-primary px-md py-xs font-label text-[12px] font-medium tabular-nums mb-md">
        Status {statusCode}
      </span>
      <h1 className="font-display text-[32px] md:text-[44px] leading-tight tracking-[-0.03em] font-semibold text-on-surface mb-sm">
        Halaman Tidak Tersedia
      </h1>
      <p className="font-body text-[15px] md:text-[17px] text-on-surface-muted max-w-md mb-xl">
        {errorMessage}
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-xs rounded-full bg-primary text-on-primary px-xl py-2.5 font-label text-[14px] font-medium hover:bg-primary-hover transition-colors duration-150"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        <span>Kembali ke Beranda</span>
      </Link>
    </div>
  );
}

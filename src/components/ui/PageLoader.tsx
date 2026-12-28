export default function PageLoader() {
  return (
    <div className="fixed inset-0 bg-surface-canvas/85 backdrop-blur-md z-[9999] flex flex-col items-center justify-center gap-md">
      <div className="w-10 h-10 rounded-full border-2 border-outline border-t-primary animate-spin" />
      <p className="font-label text-[12px] font-medium text-on-surface-muted">Memuat halaman...</p>
    </div>
  );
}

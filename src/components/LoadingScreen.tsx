export default function LoadingScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
      <div className="flex flex-col items-center gap-5 text-center">
        <div
          className="h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-cyan-400"
          role="status"
          aria-label="Loading"
        />
        <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
          Loading your vault
        </p>
      </div>
    </main>
  );
}

import Seo from "@/components/Seo";
import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <Seo
        title="404 - Page Not Found"
        description="Page not found on LifeVault AI. Return home or go to your dashboard."
        url="/404"
        noIndex
      />

      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        <div className="relative max-w-3xl rounded-4xl border border-white/10 bg-white/5 p-10 shadow-[0_30px_60px_rgba(15,23,42,0.25)] backdrop-blur-xl">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.18),transparent_25%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.14),transparent_20%)] rounded-4xl opacity-60" />
          <div className="relative z-10 space-y-6">
            <p className="text-sm uppercase tracking-[0.35em] text-cyan-300/80">
              404 error
            </p>
            <h1 className="text-6xl font-extrabold tracking-tight text-white sm:text-7xl">
              Page not found
            </h1>
            <p className="max-w-2xl text-base leading-7 text-slate-300">
              The page you are looking for does not exist or may have been
              moved. Use the link below to return to the dashboard.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/"
                className="inline-flex rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
              >
                Go Home
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex rounded-full border border-white/10 bg-slate-950/80 px-6 py-3 text-sm font-semibold text-white transition hover:border-cyan-400 hover:text-cyan-200"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

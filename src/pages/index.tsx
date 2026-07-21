import Head from "next/head";
import { useEffect, useState } from "react";

export default function Home() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      if (typeof window === "undefined") return;
      const token = localStorage.getItem("token");
      if (!token) return;

      setLoggedIn(true);
      try {
        const res = await fetch("/api/auth/check", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok && res.status === 401) {
          localStorage.removeItem("token");
          setLoggedIn(false);
        }
      } catch (e) {
        console.warn("Auth check failed on index:", e);
      }
    };

    checkAuth();
  }, []);

  return (
    <>
      <Head>
        <title>LifeVault AI</title>
        <meta
          name="description"
          content="AI-powered digital vault for secure personal data and life management."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.35),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.18),transparent_25%),linear-gradient(180deg,#020617_0%,#0b172f_100%)]" />
        <div className="absolute inset-0 opacity-30">
          <svg
            className="h-full w-full"
            viewBox="0 0 1600 900"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M140 120L260 90L360 150"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1"
            />
            <path
              d="M960 40L1050 120L1160 80"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1"
            />
            <path
              d="M60 720L180 650L280 700"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1"
            />
            <path
              d="M400 220L520 180L640 240"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
            <path
              d="M1180 600L1300 540L1450 620"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1"
            />
            <circle cx="260" cy="95" r="2" fill="rgba(255,255,255,0.8)" />
            <circle cx="360" cy="150" r="2" fill="rgba(255,255,255,0.8)" />
            <circle cx="1050" cy="120" r="2" fill="rgba(255,255,255,0.8)" />
            <circle cx="400" cy="220" r="2" fill="rgba(255,255,255,0.8)" />
            <circle cx="1180" cy="600" r="2" fill="rgba(255,255,255,0.8)" />
          </svg>
        </div>
        <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-8 sm:px-10 lg:px-12">
          <header className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/10">
                <img
                  src="/logo.png"
                  alt="LifeVault AI Logo"
                  className="h-8 w-8 rounded-lg object-cover"
                />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">LifeVault AI</p>
                <p className="text-xs text-slate-400">
                  AI-Powered Digital Safety
                </p>
              </div>
            </div>
            <nav className="hidden items-center gap-8 text-sm font-medium text-slate-200 md:flex">
              <a href="/" className="transition hover:text-white">
                Home
              </a>
              {loggedIn ? (
                <a href="/dashboard" className="transition hover:text-white">
                  Dashboard
                </a>
              ) : (
                <>
                  <a href="/login" className="transition hover:text-white">
                    Login
                  </a>
                  <a href="/register" className="transition hover:text-white">
                    Register
                  </a>
                </>
              )}
            </nav>
            <div className="hidden md:block">
              {loggedIn ? (
                <a
                  href="/dashboard"
                  className="inline-flex items-center rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-400"
                >
                  Dashboard
                </a>
              ) : (
                <a
                  href="/register"
                  className="inline-flex items-center rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-400"
                >
                  Register
                </a>
              )}
            </div>
          </header>

          <div className="mt-24 flex flex-1 flex-col items-center justify-center text-center">
            <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm uppercase tracking-[0.35em] text-slate-200 shadow-sm backdrop-blur-sm">
              Secure · Smart · Simplified
            </span>
            <h1 className="mt-8 max-w-4xl text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
              LifeVault AI <span className="text-sky-400">Secure</span>
              <br />
              Your Digital Life
              <span className="block text-sky-400">With AI</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              AI-Powered Personal Digital Vault & Life Management System for
              storing and protecting your most important data.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
              {loggedIn ? (
                <a
                  href="/dashboard"
                  className="inline-flex items-center justify-center rounded-full bg-sky-500 px-8 py-4 text-base font-semibold text-white shadow-xl shadow-sky-500/15 transition hover:bg-sky-400"
                >
                  Dashboard
                </a>
              ) : (
                <>
                  <a
                    href="/register"
                    className="inline-flex items-center justify-center rounded-full bg-sky-500 px-8 py-4 text-base font-semibold text-white shadow-xl shadow-sky-500/15 transition hover:bg-sky-400"
                  >
                    Register
                  </a>
                  <a
                    href="/login"
                    className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-8 py-4 text-base font-semibold text-white transition hover:border-sky-300 hover:bg-white/10"
                  >
                    Login
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Register() {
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
        console.warn("Auth check failed on register:", e);
      }
    };

    checkAuth();
  }, []);

  return (
    <>
      <Head>
        <title>Register | LifeVault AI</title>
        <meta
          name="description"
          content="Create your LifeVault AI account for secure digital storage and life management."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <main className="min-h-screen bg-slate-950 px-6 py-12 text-white sm:px-10 lg:px-16">
        <div className="mx-auto flex max-w-6xl flex-col gap-10">
          <header className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-sky-300">
                LifeVault AI
              </p>
              <h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
                Create your secure AI vault account.
              </h1>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-300">
              {loggedIn ? (
                <Link
                  href="/dashboard"
                  className="rounded-full bg-slate-800 px-4 py-2 font-semibold text-white transition hover:bg-slate-700"
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <span>Already have an account?</span>
                  <Link
                    href="/login"
                    className="rounded-full bg-slate-800 px-4 py-2 font-semibold text-white transition hover:bg-slate-700"
                  >
                    Return Home
                  </Link>
                </>
              )}
            </div>
          </header>

          <section className="grid gap-10 lg:grid-cols-[1.25fr_0.95fr]">
            <div className="space-y-6 rounded-4xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
              <div className="space-y-4">
                <span className="inline-flex rounded-full border border-white/10 bg-sky-500/10 px-4 py-2 text-xs uppercase tracking-[0.3em] text-sky-200">
                  Register
                </span>
                <h2 className="text-3xl font-bold text-white">
                  Join LifeVault AI
                </h2>
                <p className="max-w-xl text-slate-300">
                  Register now to protect your personal documents, credentials,
                  and life plans with AI-enabled security.
                </p>
              </div>

              <form
                className="space-y-5 rounded-[1.75rem] bg-slate-950/80 p-6 shadow-inner shadow-slate-900/40"
                onSubmit={async (event) => {
                  event.preventDefault();

                  const formData = new FormData(event.currentTarget);
                  const payload = {
                    fullName: formData.get("fullName"),
                    email: formData.get("email"),
                    phone_number: formData.get("Phone_number"),
                    password: formData.get("password"),
                    confirmPassword: formData.get("confirmPassword"),
                  };

                  if (payload.password !== payload.confirmPassword) {
                    alert("Passwords do not match.");
                    return;
                  }

                  const response = await fetch("/api/register", {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                  });

                  const result = await response.json();
                  if (!response.ok) {
                    alert(result.message || "Registration failed.");
                    return;
                  }

                  alert("Registration successful. You can now log in.");
                  window.location.href = "/";
                }}
              >
                <div>
                  <label
                    className="mb-2 block text-sm font-medium text-slate-200"
                    htmlFor="full-name"
                  >
                    Full Name
                  </label>
                  <input
                    required
                    id="full-name"
                    name="fullName"
                    type="text"
                    placeholder="Jane Doe"
                    className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>

                <div>
                  <label
                    className="mb-2 block text-sm font-medium text-slate-200"
                    htmlFor="email"
                  >
                    Email Address
                  </label>
                  <input
                    required
                    id="email"
                    name="email"
                    type="email"
                    placeholder="jane@example.com"
                    className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>
                <div>
                  <label
                    className="mb-2 block text-sm font-medium text-slate-200"
                    htmlFor="Phone_number"
                  >
                    Phone number
                  </label>
                  <input
                    required
                    id="Phone_number"
                    name="Phone_number"
                    type="tel"
                    placeholder="123-456-7890"
                    className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      className="mb-2 block text-sm font-medium text-slate-200"
                      htmlFor="password"
                    >
                      Password
                    </label>
                    <input
                      required
                      id="password"
                      name="password"
                      type="password"
                      placeholder="••••••••"
                      className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                  <div>
                    <label
                      className="mb-2 block text-sm font-medium text-slate-200"
                      htmlFor="confirm-password"
                    >
                      Confirm Password
                    </label>
                    <input
                      required
                      id="confirm-password"
                      name="confirmPassword"
                      type="password"
                      placeholder="••••••••"
                      className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full bg-sky-500 px-6 py-4 text-base font-semibold text-white transition hover:bg-sky-400"
                >
                  Create Account
                </button>
              </form>
            </div>

            <div className="flex flex-col justify-center rounded-4xl border border-white/10 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
              <p className="text-sm uppercase tracking-[0.35em] text-slate-400">
                Why LifeVault AI?
              </p>
              <div className="mt-6 space-y-4 text-slate-300">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <h3 className="font-semibold text-white">Secure Vault</h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Store important records and credentials with privacy-first
                    protection.
                  </p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <h3 className="font-semibold text-white">Smart Assistance</h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Let AI help you manage reminders and life-critical details.
                  </p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <h3 className="font-semibold text-white">Fast Access</h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Access your vault securely from any device.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

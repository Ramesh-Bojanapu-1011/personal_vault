import Head from "next/head";
import Link from "next/link";
import { FormEvent, useState, useEffect } from "react";

export default function Login() {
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
        console.warn("Auth check failed on login:", e);
      }
    };

    checkAuth();
  }, []);

  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleCredentialsSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    if (!response.ok) {
      setError(data.message || "Invalid credentials");
      return;
    }

    setMessage(data.message);
    setStep("otp");
  };

  const handleOtpSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const response = await fetch("/api/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp }),
    });

    const data = await response.json();
    if (!response.ok) {
      setError(data.message || "OTP verification failed");
      return;
    }

    setMessage(data.message);
    if (data.token) {
      localStorage.setItem("token", data.token);
    }

    window.location.href = "/dashboard";
  };

  return (
    <>
      <Head>
        <title>Login | LifeVault AI</title>
        <meta
          name="description"
          content="Login to LifeVault AI with two-step verification powered by OTP."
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
                Login with secure two-step verification.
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
                  <span>Need an account?</span>
                  <Link
                    href="/register"
                    className="rounded-full bg-slate-800 px-4 py-2 font-semibold text-white transition hover:bg-slate-700"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </header>

          <section className="grid gap-10 lg:grid-cols-[1.25fr_0.95fr]">
            <div className="rounded-4xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
              <div className="space-y-4">
                <span className="inline-flex rounded-full border border-white/10 bg-sky-500/10 px-4 py-2 text-xs uppercase tracking-[0.3em] text-sky-200">
                  Secure Login
                </span>
                <h2 className="text-3xl font-bold text-white">
                  Two-step verification
                </h2>
                <p className="max-w-xl text-slate-300">
                  Enter your credentials first, then verify your login with an
                  OTP code sent to your email.
                </p>
              </div>

              {error && (
                <p className="mt-4 rounded-3xl bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {error}
                </p>
              )}
              {message && (
                <p className="mt-4 rounded-3xl bg-sky-500/10 px-4 py-3 text-sm text-sky-100">
                  {message}
                </p>
              )}

              {step === "credentials" ? (
                <form
                  onSubmit={handleCredentialsSubmit}
                  className="mt-8 space-y-5"
                >
                  <div>
                    <label
                      className="mb-2 block text-sm font-medium text-slate-200"
                      htmlFor="email"
                    >
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="jane@example.com"
                      className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                  <div>
                    <label
                      className="mb-2 block text-sm font-medium text-slate-200"
                      htmlFor="password"
                    >
                      Password
                    </label>
                    <input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-full bg-sky-500 px-6 py-4 text-base font-semibold text-white transition hover:bg-sky-400"
                  >
                    Send OTP
                  </button>
                </form>
              ) : (
                <form onSubmit={handleOtpSubmit} className="mt-8 space-y-5">
                  <div>
                    <label
                      className="mb-2 block text-sm font-medium text-slate-200"
                      htmlFor="otp"
                    >
                      One-time code
                    </label>
                    <input
                      id="otp"
                      type="text"
                      value={otp}
                      onChange={(event) => setOtp(event.target.value)}
                      placeholder="123456"
                      className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-full bg-sky-500 px-6 py-4 text-base font-semibold text-white transition hover:bg-sky-400"
                  >
                    Verify OTP
                  </button>
                </form>
              )}
            </div>

            <div className="flex flex-col justify-center rounded-4xl border border-white/10 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur-xl text-slate-300">
              <p className="text-sm uppercase tracking-[0.35em] text-slate-400">
                Two-step verification
              </p>
              <div className="mt-6 space-y-4">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <h3 className="font-semibold text-white">Better Security</h3>
                  <p className="mt-2 text-sm text-slate-400">
                    OTP login makes sure only you can sign in, even if your
                    password is compromised.
                  </p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <h3 className="font-semibold text-white">5-minute code</h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Codes expire quickly to keep your account safe from replay
                    attacks.
                  </p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <h3 className="font-semibold text-white">Email based</h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Your OTP is stored securely and verified from the registered
                    email address.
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

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import Seo from "@/components/Seo";

const faqItems = [
  {
    question: "What is LifeVault AI?",
    answer:
      "LifeVault AI is an AI-powered digital vault for storing passwords, documents, banking details, and life-critical records securely in one private workspace.",
  },
  {
    question: "Is LifeVault AI good for password management?",
    answer:
      "Yes. LifeVault AI helps you organize credentials, monitor important access points, and protect sensitive information with a secure and accessible dashboard.",
  },
  {
    question: "Can I use LifeVault AI for document storage?",
    answer:
      "Absolutely. The platform is designed for personal documents, identity records, and essential life information that should be private and easy to reach.",
  },
];

export default function Home() {
  const { status } = useAuth();
  const loggedIn = status === "authenticated";

  return (
    <>
      <Seo
        title="Secure AI-powered digital vault for passwords, documents, and personal data"
        description="LifeVault AI is a secure AI-powered digital vault for protecting passwords, documents, banking details, and life-critical records in one private workspace."
        url="/"
        keywords="AI digital vault, password manager, document security, secure personal data, digital life management"
        faqItems={faqItems}
      />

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
              <Link href="/about" className="transition hover:text-white">
                About
              </Link>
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

          <div className="mt-16 flex flex-1 flex-col items-center justify-center text-center">
            <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm uppercase tracking-[0.35em] text-slate-200 shadow-sm backdrop-blur-sm">
              Secure · Smart · Simplified
            </span>
            <h1 className="mt-8 max-w-4xl text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
              Protect your digital life with an
              <span className="block text-sky-400">AI-powered vault</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              Store passwords, documents, bank details, and private records in
              one secure space built for clarity, speed, and peace of mind.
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

          <section className="mt-20 grid gap-8 rounded-4xl border border-white/10 bg-slate-900/70 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-sky-300">
                Why people choose LifeVault AI
              </p>
              <h2 className="mt-4 text-3xl font-bold text-white sm:text-4xl">
                A private, searchable vault for everyday security.
              </h2>
              <p className="mt-4 max-w-2xl text-lg text-slate-300">
                LifeVault AI brings password management, document storage, and
                secure record tracking together so your personal data is easier
                to protect and faster to find.
              </p>
              <ul className="mt-6 space-y-3 text-left text-sm text-slate-300">
                <li>
                  • Organize passwords, credentials, and secure notes in one
                  place.
                </li>
                <li>
                  • Centralize personal documents and identity records with
                  clarity.
                </li>
                <li>
                  • Keep important bank and account details safe behind a
                  simple, modern dashboard.
                </li>
              </ul>
            </div>
            <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6">
              <h3 className="text-xl font-semibold text-white">
                What’s inside the vault
              </h3>
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="font-semibold text-white">
                    Passwords & credentials
                  </p>
                  <p className="mt-1">
                    Keep your access details organized and easy to retrieve.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="font-semibold text-white">Documents & IDs</p>
                  <p className="mt-1">
                    Store important files and identity records in a private
                    workspace.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="font-semibold text-white">Banking details</p>
                  <p className="mt-1">
                    Track account information without losing control of your
                    digital footprint.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-10 rounded-4xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-slate-950/20 backdrop-blur-xl">
            <div className="max-w-3xl">
              <p className="text-sm uppercase tracking-[0.35em] text-sky-300">
                Frequently asked questions
              </p>
              <h2 className="mt-4 text-3xl font-bold text-white">
                Clear answers for secure digital organization.
              </h2>
            </div>
            <div className="mt-8 grid gap-4 lg:grid-cols-2">
              {faqItems.map((item) => (
                <details
                  key={item.question}
                  className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 text-left"
                >
                  <summary className="cursor-pointer text-base font-semibold text-white">
                    {item.question}
                  </summary>
                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

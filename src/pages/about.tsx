import Link from "next/link";
import Seo from "@/components/Seo";

const faqItems = [
  {
    question: "Why does LifeVault AI matter?",
    answer:
      "Because modern life depends on many private credentials and records. LifeVault AI makes them easier to manage without sacrificing privacy or clarity.",
  },
  {
    question: "Who is LifeVault AI for?",
    answer:
      "It is designed for individuals who want a secure and simple way to organize passwords, documents, banking details, and digital life essentials.",
  },
];

export default function About() {
  return (
    <>
      <Seo
        title="About LifeVault AI"
        description="Learn how LifeVault AI helps secure passwords, documents, and digital life records with a modern AI-powered vault experience."
        url="/about"
        keywords="about LifeVault AI, secure digital vault, password manager, document storage, digital life management"
        faqItems={faqItems}
      />

      <main className="min-h-screen bg-slate-950 px-6 py-16 text-white sm:px-10 lg:px-16">
        <div className="mx-auto flex max-w-6xl flex-col gap-10">
          <header className="rounded-4xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
            <p className="text-sm uppercase tracking-[0.35em] text-sky-300">
              About LifeVault AI
            </p>
            <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">
              Your digital life deserves a secure, intelligent home.
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-300">
              LifeVault AI helps people protect the data they rely on every day.
              From passwords and credentials to documents, IDs, and financial
              records, the platform creates one calm place for sensitive
              information that matters.
            </p>
          </header>

          <section className="grid gap-8 lg:grid-cols-2">
            <div className="rounded-4xl border border-white/10 bg-slate-900/80 p-8">
              <h2 className="text-2xl font-semibold text-white">
                What the platform does
              </h2>
              <ul className="mt-5 space-y-3 text-slate-300">
                <li>
                  • Organize passwords and sensitive credentials in one private
                  dashboard.
                </li>
                <li>
                  • Store identity documents and important files with simple
                  management tools.
                </li>
                <li>
                  • Keep banking details and critical account information
                  accessible yet protected.
                </li>
              </ul>
            </div>
            <div className="rounded-4xl border border-white/10 bg-slate-900/80 p-8">
              <h2 className="text-2xl font-semibold text-white">
                Why it helps
              </h2>
              <p className="mt-5 text-slate-300">
                Security, clarity, and effortless access are essential for
                modern personal data management. LifeVault AI balances those
                needs with a welcoming experience that is easy to use and hard
                to misplace.
              </p>
            </div>
          </section>

          <div className="flex flex-wrap gap-4">
            <Link
              href="/"
              className="rounded-full bg-sky-500 px-6 py-3 font-semibold text-white transition hover:bg-sky-400"
            >
              Visit Home
            </Link>
            <Link
              href="/register"
              className="rounded-full border border-white/10 bg-white/5 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              Create Account
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}

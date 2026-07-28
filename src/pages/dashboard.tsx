import { useAuth } from "@/context/AuthContext";
import { useDashboardData } from "@/hooks/useDashboardData";
import Seo from "@/components/Seo";
import { useRouter } from "next/router";
import { useMemo } from "react";
import Sidebar from "../components/Sidebar";

export default function Dashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const { stats, latestActivities, isLoading } = useDashboardData();

  const emptyStats = useMemo(
    () => [
      { label: "Passwords", value: 0 },
      { label: "Documents", value: 0 },
      { label: "Bank Accounts", value: 0 },
    ],
    [],
  );

  const displayStats = isLoading ? emptyStats : stats;

  const handleSignOut = () => {
    localStorage.removeItem("token");
    router.replace("/");
  };

  return (
    <>
      <Seo
        title="Dashboard"
        description="Personal dashboard for LifeVault AI showing secure usage insights, activity, and account health."
        url="/dashboard"
        noIndex
      />

      <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.22),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.18),transparent_25%),linear-gradient(180deg,#020617_0%,#0b172f_100%)]" />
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

        <div className="relative z-10 mx-auto flex flex-col px-4 py-8 sm:px-8 lg:px-12">
          <div className="grid min-h-[calc(100vh-32px)] gap-6 lg:grid-cols-[280px_1fr]">
            <Sidebar
              user={user || { email: "", fullName: "", phone_number: "" }}
            />
            <section className="space-y-8 rounded-4xl border border-white/10 bg-white/5 p-8 shadow-[0_30px_60px_rgba(15,23,42,0.18)] backdrop-blur-xl">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                    Welcome back
                  </p>
                  <h1 className="mt-3 text-4xl font-extrabold text-white sm:text-5xl">
                    Welcome, {user?.fullName || "Vault User"}
                  </h1>
                  <p className="mt-4 max-w-2xl text-slate-300">
                    Your secure vault is ready. Manage passwords, documents,
                    banking details, and personal data from one central
                    dashboard.
                  </p>
                </div>
                <button
                  onClick={handleSignOut}
                  className="inline-flex rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                >
                  Sign out
                </button>
              </div>

              <div className="grid gap-5 sm:grid-cols-3">
                {displayStats.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6 text-center shadow-[0_20px_40px_rgba(15,23,42,0.18)]"
                  >
                    <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                      {item.label}
                    </p>
                    <p className="mt-6 text-4xl font-semibold text-white">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6">
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                    Latest activity
                  </p>
                  <div className="mt-6 space-y-4 text-sm text-slate-300">
                    {latestActivities.length === 0 ? (
                      <div className="rounded-3xl bg-white/5 p-4">
                        <p className="font-semibold text-white">
                          No recent activity yet
                        </p>
                        <p className="mt-1 text-slate-400">
                          Add your first secure item to begin tracking updates.
                        </p>
                      </div>
                    ) : (
                      latestActivities.map((activity) => (
                        <div
                          key={activity.id}
                          className="rounded-3xl bg-white/5 p-4"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <span className="rounded-full bg-slate-900/80 px-3 py-1 text-xs uppercase tracking-[0.35em] text-slate-400">
                              {activity.source}
                            </span>
                            <span className="text-xs text-slate-500">
                              {new Date(
                                activity.createdAt,
                              ).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="mt-3 font-semibold text-white">
                            {activity.title}
                          </p>
                          <p className="mt-1 text-slate-400">
                            {activity.subtitle}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
                <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6">
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                    Quick actions
                  </p>
                  <div className="mt-6 grid gap-3 text-sm">
                    <button
                      type="button"
                      onClick={() => router.push("/passwords-manager")}
                      className="rounded-3xl bg-slate-900/80 px-4 py-3 text-left transition hover:bg-white/10"
                    >
                      Add password entry
                    </button>
                    <button
                      type="button"
                      onClick={() => router.push("/documents/ids")}
                      className="rounded-3xl bg-slate-900/80 px-4 py-3 text-left transition hover:bg-white/10"
                    >
                      Upload document
                    </button>
                    <button
                      type="button"
                      onClick={() => router.push("/banking/accounts")}
                      className="rounded-3xl bg-slate-900/80 px-4 py-3 text-left transition hover:bg-white/10"
                    >
                      Add bank detail
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}

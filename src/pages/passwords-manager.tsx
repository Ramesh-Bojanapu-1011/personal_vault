import Head from "next/head";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { toast } from "react-toastify";

type PasswordEntry = {
  service: string;
  username: string;
  email: string;
  password: string;
  note: string;
};

type StoredPasswordEntry = PasswordEntry & {
  _id: string;
  ownerEmail: string;
  createdAt: string;
};

const emptyForm: PasswordEntry = {
  service: "",
  username: "",
  email: "",
  password: "",
  note: "",
};

export default function PasswordsManager() {
  const [form, setForm] = useState<PasswordEntry>(emptyForm);
  const [entries, setEntries] = useState<StoredPasswordEntry[]>([]);
  // const [toast, setToast] = useState<{
  //   type: "success" | "error";
  //   text: string;
  // } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<StoredPasswordEntry | null>(
    null,
  );
  const [serviceFilter, setServiceFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const handleChange = (field: keyof PasswordEntry, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const router = useRouter();
  const [user, setUser] = useState({
    email: "",
    fullName: "",
    phone_number: "",
  });

  const loadEntries = async () => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      router.replace("/");
      return;
    }

    const authCheck = await fetch("/api/auth/check", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const authData = await authCheck.json();
    if (!authData.ok) {
      router.replace("/");
      return;
    }

    setUser(authData.user);

    const res = await fetch("/api/passwords", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;

    const data = await res.json();
    setEntries(data.entries || []);
  };

  useEffect(() => {
    loadEntries();
  }, [router]);

  // useEffect(() => {
  //   if (!toast) return;
  //   const t = setTimeout(() => setToast(null), 3000);
  //   return () => clearTimeout(t);
  // }, [toast]);

  const openAddModal = () => {
    setEditingEntry(null);
    setForm(emptyForm);
    // setToast(null);
    setIsModalOpen(true);
  };

  const openEditModal = (entry: StoredPasswordEntry) => {
    setEditingEntry(entry);
    setForm({
      service: entry.service,
      username: entry.username,
      email: entry.email,
      password: entry.password,
      note: entry.note,
    });
    // setToast(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingEntry(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // setToast(null);

    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      toast.error("User not authenticated. Please log in again.");
      return;
    }

    const method = editingEntry ? "PUT" : "POST";
    const payload = editingEntry ? { id: editingEntry._id, ...form } : form;

    const response = await fetch("/api/passwords", {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      toast.error(data.message || "Unable to save password.");
      return;
    }

    if (editingEntry) {
      setEntries((current) =>
        current.map((item) =>
          item._id === data.entry._id ? { ...item, ...data.entry } : item,
        ),
      );
      toast.success("Password updated successfully.");
    } else {
      setEntries((current) => [data.entry, ...current]);
      toast.success("Password saved successfully.");
    }

    closeModal();
  };

  const handleDelete = async (id: string) => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) return;

    const response = await fetch(`/api/passwords?id=${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) return;
    setEntries((current) => current.filter((entry) => entry._id !== id));
    toast.success("Password entry deleted.");
  };

  const handleCopy = async (entry: StoredPasswordEntry) => {
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard) {
        toast.error("Clipboard not available.");
        return;
      }
      await navigator.clipboard.writeText(entry.password || "");
      toast.success(`Password for ${entry.service} copied to clipboard.`);
    } catch (err) {
      toast.error("Unable to copy to clipboard.");
    }
  };

  const filteredEntries = entries.filter((entry) => {
    const term = searchTerm.trim().toLowerCase();
    const matchesService =
      !serviceFilter ||
      entry.service.toLowerCase() === serviceFilter.toLowerCase();
    const matchesSearch =
      !term ||
      entry.service.toLowerCase().includes(term) ||
      entry.username.toLowerCase().includes(term) ||
      entry.email.toLowerCase().includes(term);

    return matchesService && matchesSearch;
  });

  const serviceOptions = Array.from(
    new Set(entries.map((entry) => entry.service).filter(Boolean)),
  ).sort();

  return (
    <>
      <Head>
        <title>Password Manager | LifeVault AI</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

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
            <Sidebar user={user} />
            <section className="space-y-8 rounded-4xl border border-white/10 bg-white/5 p-8 shadow-[0_30px_60px_rgba(15,23,42,0.18)] backdrop-blur-xl">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                    Password manager
                  </p>
                  <h1 className="mt-3 text-4xl font-extrabold text-white sm:text-5xl">
                    Your secure vault
                  </h1>
                  <p className="mt-4 max-w-3xl text-slate-300">
                    Add, search, and manage your saved credentials in one place.
                  </p>
                </div>
                <div className="flex flex-wrap gap-4">
                  <button
                    type="button"
                    onClick={openAddModal}
                    className="inline-flex rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                  >
                    Add entry
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem("token");
                      router.replace("/");
                    }}
                    className="inline-flex rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                  >
                    logout
                  </button>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-3">
                <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6 text-center shadow-[0_20px_40px_rgba(15,23,42,0.18)]">
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                    Passwords
                  </p>
                  <p className="mt-6 text-4xl font-semibold text-white">
                    {entries.length}
                  </p>
                </div>
                <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6 text-center shadow-[0_20px_40px_rgba(15,23,42,0.18)]">
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                    Services
                  </p>
                  <p className="mt-6 text-4xl font-semibold text-white">
                    {serviceOptions.length}
                  </p>
                </div>
                <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6 text-center shadow-[0_20px_40px_rgba(15,23,42,0.18)]">
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                    Search results
                  </p>
                  <p className="mt-6 text-4xl font-semibold text-white">
                    {filteredEntries.length}
                  </p>
                </div>
              </div>

              <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6">
                <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                  Search & filter
                </p>
                <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                  <label className="block text-sm text-slate-300">
                    <span className="mb-2 block font-medium text-slate-200">
                      Search
                    </span>
                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(event) => setSearchTerm(event.target.value)}
                      placeholder="Search service, username, or email"
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                    />
                  </label>
                  <label className="block text-sm text-slate-300">
                    <span className="mb-2 block font-medium text-slate-200">
                      Service filter
                    </span>
                    <select
                      value={serviceFilter}
                      onChange={(event) => setServiceFilter(event.target.value)}
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                    >
                      <option value="">All services</option>
                      {serviceOptions.map((service) => (
                        <option key={service} value={service}>
                          {service}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6">
                <div className="space-y-4">
                  {filteredEntries.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-white/10 bg-slate-950/80 p-6 text-slate-400">
                      No password entries match your search.
                    </div>
                  ) : (
                    filteredEntries.map((entry, index) => (
                      <div
                        key={`${entry.service}-${index}`}
                        className="rounded-3xl border border-white/10 bg-slate-950/80 p-5"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-base font-semibold text-white">
                              {entry.service}
                            </p>
                            <p className="text-sm text-slate-400">
                              {entry.email}
                            </p>
                          </div>
                          <span className="rounded-full bg-slate-900/80 px-3 py-1 text-xs uppercase tracking-[0.35em] text-slate-400">
                            {entry.username}
                          </span>
                        </div>
                        <div className="mt-4 rounded-3xl bg-slate-900/70 p-4 text-sm text-slate-300">
                          <p className="font-medium text-slate-200">Password</p>
                          <p className="break-all text-slate-400">
                            {entry.password}
                          </p>
                          {entry.note && (
                            <p className="mt-3 text-slate-400">
                              Note: {entry.note}
                            </p>
                          )}
                          <p className="mt-3 text-xs uppercase tracking-[0.25em] text-slate-500">
                            Stored by: {entry.ownerEmail}
                          </p>
                          <div className="mt-4 flex flex-wrap gap-3">
                            <button
                              type="button"
                              onClick={() => handleCopy(entry)}
                              className="rounded-full border border-white/10 bg-slate-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                            >
                              Copy
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(entry)}
                              className="rounded-full border border-white/10 bg-slate-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(entry._id)}
                              className="rounded-full border border-red-500/20 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-500/20"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>

        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 py-8">
            <div className="w-full max-w-2xl rounded-4xl bg-slate-950/95 border border-white/10 p-8 shadow-[0_30px_60px_rgba(15,23,42,0.45)] backdrop-blur-xl">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-semibold text-white">
                    {editingEntry ? "Edit entry" : "Add entry"}
                  </h2>
                  <p className="mt-2 text-slate-400">
                    {editingEntry
                      ? "Update this password entry and save your changes."
                      : "Add a new password entry to your secure vault."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-full bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/20"
                >
                  Close
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                {[
                  { label: "Service", field: "service", type: "text" },
                  { label: "Username", field: "username", type: "text" },
                  { label: "Email", field: "email", type: "email" },
                  { label: "Password", field: "password", type: "text" },
                ].map(({ label, field, type }) => (
                  <label key={field} className="block text-sm text-slate-300">
                    <span className="mb-2 block font-medium text-slate-200">
                      {label}
                    </span>
                    <input
                      type={type}
                      value={form[field as keyof PasswordEntry] as string}
                      onChange={(event) =>
                        handleChange(
                          field as keyof PasswordEntry,
                          event.target.value,
                        )
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                      placeholder={`Enter ${label.toLowerCase()}`}
                      required
                    />
                  </label>
                ))}
                <label className="block text-sm text-slate-300">
                  <span className="mb-2 block font-medium text-slate-200">
                    Note
                  </span>
                  <textarea
                    value={form.note}
                    onChange={(event) =>
                      handleChange("note", event.target.value)
                    }
                    className="min-h-30 w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                    placeholder="Optional note about this account"
                  />
                </label>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className="rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                  >
                    {editingEntry ? "Update entry" : "Save entry"}
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-full border border-white/10 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

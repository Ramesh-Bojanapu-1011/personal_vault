import Sidebar from "@/components/Sidebar";
import { useAuth } from "@/context/AuthContext";
import Seo from "@/components/Seo";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";

type IdCardEntry = {
  cardType: string;
  serviceType: string;
  fileUrl: string;
  fileName: string;
};

type StoredIdCardEntry = {
  _id: string;
  serviceType: string;
  cardType: string;
  fileName: string;
  ownerEmail: string;
  createdAt: string;
  fileUrl: string;
};

const emptyForm: IdCardEntry = {
  cardType: "",
  serviceType: "",
  fileName: "",
  fileUrl: "",
};

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsDataURL(file);
  });

export default function IdsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [form, setForm] = useState<IdCardEntry>(emptyForm);
  const [entries, setEntries] = useState<StoredIdCardEntry[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<StoredIdCardEntry | null>(
    null,
  );
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadEntries = useCallback(async () => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      router.replace("/");
      return;
    }

    const res = await fetch("/api/documents/ids", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;

    const data = await res.json();
    setEntries(data.entries || []);
  }, [router]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const handleChange = (field: keyof IdCardEntry, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingEntry(null);
    setForm(emptyForm);
  };

  const openAddModal = () => {
    setEditingEntry(null);
    setForm(emptyForm);
    setIsModalOpen(true);
  };

  const openEditModal = (entry: StoredIdCardEntry) => {
    setEditingEntry(entry);
    setForm({
      cardType: entry.cardType,
      serviceType: entry.serviceType,
      fileName: entry.fileName,
      fileUrl: entry.fileUrl,
    });
    setIsModalOpen(true);
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    setIsUploading(true);
    try {
      if (file.type.startsWith("image/")) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const img = new Image();
          const objectUrl = URL.createObjectURL(file);

          img.onload = () => {
            const canvas = document.createElement("canvas");
            const maxSize = 800;
            const scale = Math.min(
              1,
              maxSize / Math.max(img.width, img.height),
            );
            canvas.width = Math.max(1, Math.floor(img.width * scale));
            canvas.height = Math.max(1, Math.floor(img.height * scale));

            const ctx = canvas.getContext("2d");
            if (!ctx) {
              URL.revokeObjectURL(objectUrl);
              reject(new Error("Canvas unavailable"));
              return;
            }

            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL(file.type, 0.7));
            URL.revokeObjectURL(objectUrl);
          };

          img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error("Image load failed"));
          };

          img.src = objectUrl;
        });

        setForm((current) => ({
          ...current,
          fileUrl: dataUrl,
          fileName: file.name,
        }));
        toast.success("File preview prepared successfully.");
      } else {
        const dataUrl = await readFileAsDataUrl(file);
        setForm((current) => ({
          ...current,
          fileUrl: dataUrl,
          fileName: file.name,
        }));
        toast.success("File attached successfully.");
      }
    } catch {
      toast.error("Unable to process the selected file.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      toast.error("User not authenticated. Please log in again.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/documents/ids", {
        method: editingEntry ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: editingEntry?._id,
          cardType: editingEntry?.cardType || "ID Card",
          serviceType: form.serviceType,
          fileUrl: form.fileUrl,
          fileName: form.fileName,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        toast.error(data?.message || "Unable to save ID card.");
        return;
      }
      if (editingEntry) {
        setEntries((current) =>
          current.map((entry) =>
            entry._id === editingEntry._id ? data.entry : entry,
          ),
        );
        toast.success("ID card updated securely.");
      } else {
        setEntries((current) => [data.entry, ...current]);
        toast.success("ID card saved securely.");
      }
      closeModal();
    } catch {
      toast.error("Unable to reach the server right now.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) return;

    const response = await fetch(`/api/documents/ids?id=${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) return;
    setEntries((current) => current.filter((entry) => entry._id !== id));
    toast.success("ID card removed.");
  };

  return (
    <>
      <Seo
        title="ID Cards"
        description="Upload and protect your ID cards securely in LifeVault AI."
        url="/documents/ids"
        noIndex
      />

      <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.22),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.18),transparent_25%),linear-gradient(180deg,#020617_0%,#0b172f_100%)]" />

        <div className="relative z-10 mx-auto flex flex-col px-4 py-8 sm:px-8 lg:px-12">
          <div className="grid min-h-[calc(100vh-32px)] gap-6 lg:grid-cols-[280px_1fr]">
            <Sidebar
              user={user || { email: "", fullName: "", phone_number: "" }}
            />
            <section className="space-y-8 rounded-4xl border border-white/10 bg-white/5 p-8 shadow-[0_30px_60px_rgba(15,23,42,0.18)] backdrop-blur-xl">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                    ID Cards
                  </p>
                  <h1 className="mt-3 text-4xl font-extrabold text-white sm:text-5xl">
                    Secure your documents
                  </h1>
                  <p className="mt-4 max-w-3xl text-slate-300">
                    Upload an ID card, choose its type, tag the service, and
                    keep it encrypted and retrievable.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                >
                  Add ID card
                </button>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6 text-center">
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                    Stored cards
                  </p>
                  <p className="mt-6 text-4xl font-semibold text-white">
                    {entries.length}
                  </p>
                </div>
                <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6 text-center">
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                    Upload status
                  </p>
                  <p className="mt-6 text-4xl font-semibold text-white">
                    {isUploading ? "Processing" : "Ready"}
                  </p>
                </div>
              </div>

              <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6">
                <div className="space-y-4">
                  {entries.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-white/10 bg-slate-950/80 p-6 text-slate-400">
                      No ID cards saved yet.
                    </div>
                  ) : (
                    entries.map((entry) => (
                      <div
                        key={entry._id}
                        className="rounded-3xl border border-white/10 bg-slate-950/80 p-5"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-base font-semibold text-white">
                              {entry.cardType}
                            </p>
                            <p className="text-sm text-slate-400">
                              Service: {entry.serviceType}
                            </p>
                          </div>
                          <span className="rounded-full bg-slate-900/80 px-3 py-1 text-xs uppercase tracking-[0.35em] text-slate-400">
                            {entry.ownerEmail}
                          </span>
                        </div>

                        <div className="mt-4 rounded-3xl bg-slate-900/70 p-4">
                          {entry.fileUrl ? (
                            <div className="space-y-3">
                              <a
                                href={entry.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-cyan-400 underline"
                              >
                                {entry.fileName}
                              </a>
                              <div className="flex flex-wrap gap-3">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(entry)}
                                  className="rounded-full bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(entry._id)}
                                  className="rounded-full border border-white/10 bg-slate-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-slate-400">No file attached.</p>
                          )}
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
            <div className="w-full max-w-2xl rounded-4xl border border-white/10 bg-slate-950/95 p-8 shadow-[0_30px_60px_rgba(15,23,42,0.45)] backdrop-blur-xl">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-semibold text-white">
                    {editingEntry ? "Edit ID card" : "Add ID card"}
                  </h2>
                  <p className="mt-2 text-slate-400">
                    Upload a file, connect it to a service, and save it
                    securely.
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
                <label className="block text-sm text-slate-300">
                  <span className="mb-2 block font-medium text-slate-200">
                    Service type
                  </span>
                  <input
                    type="text"
                    value={form.serviceType}
                    onChange={(event) =>
                      handleChange("serviceType", event.target.value)
                    }
                    className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                    placeholder="e.g. Government, Bank"
                    required
                  />
                </label>

                <label className="block text-sm text-slate-300">
                  <span className="mb-2 block font-medium text-slate-200">
                    Upload file
                  </span>
                  <input
                    type="file"
                    accept="*/*"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) handleFileUpload(file);
                    }}
                    className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                  />
                </label>

                {form.fileUrl && (
                  <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-4">
                    <p className="text-sm text-slate-300">
                      Preview URL generated({form.fileName}):
                    </p>
                    {form.fileUrl.startsWith("data:image") ? (
                      <img
                        src={form.fileUrl}
                        alt="Preview"
                        className="mt-3 max-h-72 rounded-2xl object-contain"
                      />
                    ) : (
                      <a
                        href={form.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-block text-cyan-400 underline"
                      >
                        Open file
                      </a>
                    )}
                  </div>
                )}
                {!form.fileUrl && (
                  <p className="text-sm text-slate-400">
                    No file uploaded yet.
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`rounded-full px-6 py-3 text-sm font-semibold text-slate-950 transition ${
                      isSubmitting
                        ? "cursor-not-allowed bg-cyan-400/70"
                        : "bg-cyan-500 hover:bg-cyan-400"
                    }`}
                  >
                    {isSubmitting
                      ? editingEntry
                        ? "Updating..."
                        : "Saving..."
                      : editingEntry
                        ? "Update ID card"
                        : "Save ID card"}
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

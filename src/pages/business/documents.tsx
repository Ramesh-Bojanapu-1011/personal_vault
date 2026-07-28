import Sidebar from "@/components/Sidebar";
import { useAuth } from "@/context/AuthContext";
import Seo from "@/components/Seo";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";

type BusinessDetailsForm = {
  companyName: string;
  gstNumber: string;
  panNumber_or_tanNumber: string;

  businessLicense: string;
  vendorDetails: string;
  clientInformation: string;
  employeeContacts: string;
  udyamCertificateFileName: string;
  udyamCertificateUrl: string;
  gstCertificateFileName: string;
  gstCertificateUrl: string;
  panTanDocumentFileName: string;
  panTanDocumentUrl: string;
  labourCertificateFileName: string;
  labourCertificateUrl: string;
  incomeCertificateFileName: string;
  incomeCertificateUrl: string;
  isoCertificateFileName: string;
  isoCertificateUrl: string;
};

type StoredBusinessDetailsEntry = BusinessDetailsForm & {
  _id: string;
  ownerEmail: string;
  createdAt: string;
};

const emptyForm: BusinessDetailsForm = {
  companyName: "",
  gstNumber: "",
  panNumber_or_tanNumber: "",
  businessLicense: "",
  vendorDetails: "",
  clientInformation: "",
  employeeContacts: "",
  udyamCertificateFileName: "",
  udyamCertificateUrl: "",
  gstCertificateFileName: "",
  gstCertificateUrl: "",
  panTanDocumentFileName: "",
  panTanDocumentUrl: "",
  labourCertificateFileName: "",
  labourCertificateUrl: "",
  incomeCertificateFileName: "",
  incomeCertificateUrl: "",
  isoCertificateFileName: "",
  isoCertificateUrl: "",
};

type CertificateField =
  | "udyamCertificate"
  | "gstCertificate"
  | "panTanDocument"
  | "labourCertificate"
  | "incomeCertificate"
  | "isoCertificate";

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsDataURL(file);
  });

export default function BusinessDocumentsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [form, setForm] = useState<BusinessDetailsForm>(emptyForm);
  const [entries, setEntries] = useState<StoredBusinessDetailsEntry[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] =
    useState<StoredBusinessDetailsEntry | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadEntries = useCallback(async () => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      router.replace("/");
      return;
    }

    const res = await fetch("/api/business/documents", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;

    const data = await res.json();
    setEntries(data.entries || []);
  }, [router]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const handleChange = (field: keyof BusinessDetailsForm, value: string) => {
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

  const openEditModal = (entry: StoredBusinessDetailsEntry) => {
    setEditingEntry(entry);
    setForm({ ...entry });
    setIsModalOpen(true);
  };

  const handleFileUpload = async (
    field: CertificateField,
    file: File | null,
  ) => {
    if (!file) return;
    setIsUploading(true);

    try {
      const dataUrl = await readFileAsDataUrl(file);
      const fileNameKey = `${field}FileName` as keyof BusinessDetailsForm;
      const fileUrlKey = `${field}Url` as keyof BusinessDetailsForm;
      setForm((current) => ({
        ...current,
        [fileNameKey]: file.name,
        [fileUrlKey]: dataUrl,
      }));
      toast.success(`${file.name} attached successfully.`);
    } catch {
      toast.error("Unable to process the selected file.");
    } finally {
      setIsUploading(false);
    }
  };

  const openDocumentPreview = (fileUrl: string, fileName: string) => {
    if (!fileUrl) return;

    const isImage =
      fileUrl.startsWith("data:image/") ||
      /\.(png|jpe?g|gif|webp|svg|bmp|avif)(\?.*)?$/i.test(fileName);

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${fileName}</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      background: #0f172a;
    }
    img, iframe {
      max-width: 100%;
      max-height: 100vh;
      border: none;
    }
    iframe {
      width: 100vw;
      height: 100vh;
    }
  </style>
</head>
<body>
  ${
    isImage
      ? `<img src="${fileUrl}" alt="${fileName}" />`
      : `<iframe src="${fileUrl}" title="${fileName} preview"></iframe>`
  }
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html" });
    const previewUrl = URL.createObjectURL(blob);
    const newWindow = window.open(previewUrl, "_blank");
    if (!newWindow) {
      toast.error("Unable to open file preview.");
      URL.revokeObjectURL(previewUrl);
      return;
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
      const response = await fetch("/api/business/documents", {
        method: editingEntry ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: editingEntry?._id, ...form }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        toast.error(data?.message || "Unable to save business details.");
        return;
      }

      if (editingEntry) {
        setEntries((current) =>
          current.map((entry) =>
            entry._id === editingEntry._id ? data.entry : entry,
          ),
        );
        toast.success("Business details updated successfully.");
      } else {
        setEntries((current) => [data.entry, ...current]);
        toast.success("Business details saved successfully.");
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

    const response = await fetch(`/api/business/documents?id=${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) return;
    setEntries((current) => current.filter((entry) => entry._id !== id));
    toast.success("Business details removed.");
  };

  return (
    <>
      <Seo
        title="Business Details"
        description="Save and access your business documents, licenses, and certifications securely in LifeVault AI."
        url="/business/documents"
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
                    Business details
                  </p>
                  <h1 className="mt-3 text-4xl font-extrabold text-white sm:text-5xl">
                    Secure your company profile
                  </h1>
                  <p className="mt-4 max-w-3xl text-slate-300">
                    Store your company information, certifications, and business
                    documents securely.
                  </p>
                </div>
                {entries.length === 0 && (
                  <button
                    type="button"
                    onClick={openAddModal}
                    className="inline-flex rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                  >
                    Add details
                  </button>
                )}
              </div>

              <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6">
                <div className="space-y-4">
                  {entries.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-white/10 bg-slate-950/80 p-6 text-slate-400">
                      No business details saved yet.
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
                              {entry.companyName}
                            </p>
                            <p className="text-sm text-slate-400">
                              GST: {entry.gstNumber} | PAN / Tan:{" "}
                              {entry.panNumber_or_tanNumber}
                            </p>
                          </div>
                          <span className="rounded-full bg-slate-900/80 px-3 py-1 text-xs uppercase tracking-[0.35em] text-slate-400">
                            {entry.ownerEmail}
                          </span>
                        </div>
                        <div className="mt-4 rounded-3xl bg-slate-900/70 p-4">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <p className="text-sm text-slate-400">
                                Business License
                              </p>
                              <p className="text-white">
                                {entry.businessLicense || "N/A"}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-400">
                                Vendor Details
                              </p>
                              <p className="text-white">
                                {entry.vendorDetails || "N/A"}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-400">
                                Client Information
                              </p>
                              <p className="text-white">
                                {entry.clientInformation || "N/A"}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-400">
                                Employee Contacts
                              </p>
                              <p className="text-white">
                                {entry.employeeContacts || "N/A"}
                              </p>
                            </div>
                          </div>
                          <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            {entry.udyamCertificateUrl && (
                              <div>
                                <p className="text-sm text-slate-400">
                                  Udyam Certificate
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    openDocumentPreview(
                                      entry.udyamCertificateUrl,
                                      entry.udyamCertificateFileName ||
                                        "Udyam Certificate",
                                    )
                                  }
                                  className="text-cyan-400 underline"
                                >
                                  {entry.udyamCertificateFileName ||
                                    "Udyam Certificate"}
                                </button>
                              </div>
                            )}

                            {entry.gstCertificateUrl && (
                              <div>
                                <p className="text-sm text-slate-400">
                                  GST Certificate
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    openDocumentPreview(
                                      entry.gstCertificateUrl,
                                      entry.gstCertificateFileName ||
                                        "GST Certificate",
                                    )
                                  }
                                  className="text-cyan-400 underline"
                                >
                                  {entry.gstCertificateFileName ||
                                    "GST Certificate"}
                                </button>
                              </div>
                            )}

                            {entry.panTanDocumentUrl && (
                              <div>
                                <p className="text-sm text-slate-400">
                                  Pan / TAN Document
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    openDocumentPreview(
                                      entry.panTanDocumentUrl,
                                      entry.panTanDocumentFileName ||
                                        "PAN/TAN Document",
                                    )
                                  }
                                  className="text-cyan-400 underline"
                                >
                                  {entry.panTanDocumentFileName ||
                                    "PAN/TAN Document"}
                                </button>
                              </div>
                            )}

                            {entry.labourCertificateUrl && (
                              <div>
                                <p className="text-sm text-slate-400">
                                  Labour Certificates
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    openDocumentPreview(
                                      entry.labourCertificateUrl,
                                      entry.labourCertificateFileName ||
                                        "Labour Certificate",
                                    )
                                  }
                                  className="text-cyan-400 underline"
                                >
                                  {entry.labourCertificateFileName ||
                                    "Labour Certificate"}
                                </button>
                              </div>
                            )}

                            {entry.incomeCertificateUrl && (
                              <div>
                                <p className="text-sm text-slate-400">
                                  Income Certificate
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    openDocumentPreview(
                                      entry.incomeCertificateUrl,
                                      entry.incomeCertificateFileName ||
                                        "Income Certificate",
                                    )
                                  }
                                  className="text-cyan-400 underline"
                                >
                                  {entry.incomeCertificateFileName ||
                                    "Income Certificate"}
                                </button>
                              </div>
                            )}

                            {entry.isoCertificateUrl && (
                              <div>
                                <p className="text-sm text-slate-400">
                                  ISO Certificate
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    openDocumentPreview(
                                      entry.isoCertificateUrl,
                                      entry.isoCertificateFileName ||
                                        "ISO Certificate",
                                    )
                                  }
                                  className="text-cyan-400 underline"
                                >
                                  {entry.isoCertificateFileName ||
                                    "ISO Certificate"}
                                </button>
                              </div>
                            )}
                          </div>
                          <div className="mt-4 flex flex-wrap gap-3">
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
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>

        {isModalOpen && (
          <div className="fixed  inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 py-8">
            <div className="w-full max-h-screen overflow-auto  max-w-4xl rounded-4xl border border-white/10 bg-slate-950/95 p-8 shadow-[0_30px_60px_rgba(15,23,42,0.45)] backdrop-blur-xl">
              <div className="flex  items-center justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-semibold text-white">
                    {editingEntry
                      ? "Edit business details"
                      : "Add business details"}
                  </h2>
                  <p className="mt-2 text-slate-400">
                    Store company information and upload certifications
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
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm text-slate-300">
                    <span className="mb-2 block font-medium text-slate-200">
                      Company Name
                    </span>
                    <input
                      type="text"
                      value={form.companyName}
                      onChange={(event) =>
                        handleChange("companyName", event.target.value)
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                    />
                  </label>
                  <label className="block text-sm text-slate-300">
                    <span className="mb-2 block font-medium text-slate-200">
                      GST Number
                    </span>
                    <input
                      type="text"
                      value={form.gstNumber}
                      onChange={(event) =>
                        handleChange("gstNumber", event.target.value)
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm text-slate-300">
                    <span className="mb-2 block font-medium text-slate-200">
                      PAN / TAN Number
                    </span>
                    <input
                      type="text"
                      value={form.panNumber_or_tanNumber}
                      onChange={(event) =>
                        handleChange(
                          "panNumber_or_tanNumber",
                          event.target.value,
                        )
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                    />
                  </label>
                </div>

                <label className="block text-sm text-slate-300">
                  <span className="mb-2 block font-medium text-slate-200">
                    Business License
                  </span>
                  <input
                    type="text"
                    value={form.businessLicense}
                    onChange={(event) =>
                      handleChange("businessLicense", event.target.value)
                    }
                    className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                  />
                </label>

                <label className="block text-sm text-slate-300">
                  <span className="mb-2 block font-medium text-slate-200">
                    Vendor Details
                  </span>
                  <textarea
                    value={form.vendorDetails}
                    onChange={(event) =>
                      handleChange("vendorDetails", event.target.value)
                    }
                    rows={3}
                    className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                  />
                </label>

                <label className="block text-sm text-slate-300">
                  <span className="mb-2 block font-medium text-slate-200">
                    Client Information
                  </span>
                  <textarea
                    value={form.clientInformation}
                    onChange={(event) =>
                      handleChange("clientInformation", event.target.value)
                    }
                    rows={3}
                    className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                  />
                </label>

                <label className="block text-sm text-slate-300">
                  <span className="mb-2 block font-medium text-slate-200">
                    Employee Contacts
                  </span>
                  <textarea
                    value={form.employeeContacts}
                    onChange={(event) =>
                      handleChange("employeeContacts", event.target.value)
                    }
                    rows={3}
                    className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none transition focus;border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm text-slate-300">
                    <span className="mb-2 block font-medium text-slate-200">
                      Udyam Certificate
                    </span>
                    <input
                      type="file"
                      accept="*"
                      onChange={(event) =>
                        handleFileUpload(
                          "udyamCertificate",
                          event.target.files?.[0] ?? null,
                        )
                      }
                      className="w-full text-sm text-slate-200"
                    />
                    {form.udyamCertificateFileName && (
                      <p className="mt-2 text-xs text-slate-400">
                        {form.udyamCertificateFileName}
                      </p>
                    )}
                  </label>
                  <label className="block text-sm text-slate-300">
                    <span className="mb-2 block font-medium text-slate-200">
                      GST Certificate
                    </span>
                    <input
                      type="file"
                      accept="*"
                      onChange={(event) =>
                        handleFileUpload(
                          "gstCertificate",
                          event.target.files?.[0] ?? null,
                        )
                      }
                      className="w-full text-sm text-slate-200"
                    />
                    {form.gstCertificateFileName && (
                      <p className="mt-2 text-xs text-slate-400">
                        {form.gstCertificateFileName}
                      </p>
                    )}
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm text-slate-300">
                    <span className="mb-2 block font-medium text-slate-200">
                      PAN / TAN Document
                    </span>
                    <input
                      type="file"
                      accept="*"
                      onChange={(event) =>
                        handleFileUpload(
                          "panTanDocument",
                          event.target.files?.[0] ?? null,
                        )
                      }
                      className="w-full text-sm text-slate-200"
                    />
                    {form.panTanDocumentFileName && (
                      <p className="mt-2 text-xs text-slate-400">
                        {form.panTanDocumentFileName}
                      </p>
                    )}
                  </label>
                  <label className="block text-sm text-slate-300">
                    <span className="mb-2 block font-medium text-slate-200">
                      Labour Certificate
                    </span>
                    <input
                      type="file"
                      accept="*"
                      onChange={(event) =>
                        handleFileUpload(
                          "labourCertificate",
                          event.target.files?.[0] ?? null,
                        )
                      }
                      className="w-full text-sm text-slate-200"
                    />
                    {form.labourCertificateFileName && (
                      <p className="mt-2 text-xs text-slate-400">
                        {form.labourCertificateFileName}
                      </p>
                    )}
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm text-slate-300">
                    <span className="mb-2 block font-medium text-slate-200">
                      Income Certificate
                    </span>
                    <input
                      type="file"
                      accept="*"
                      onChange={(event) =>
                        handleFileUpload(
                          "incomeCertificate",
                          event.target.files?.[0] ?? null,
                        )
                      }
                      className="w-full text-sm text-slate-200"
                    />
                    {form.incomeCertificateFileName && (
                      <p className="mt-2 text-xs text-slate-400">
                        {form.incomeCertificateFileName}
                      </p>
                    )}
                  </label>
                  <label className="block text-sm text-slate-300">
                    <span className="mb-2 block font-medium text-slate-200">
                      ISO Certificate
                    </span>
                    <input
                      type="file"
                      accept="*"
                      onChange={(event) =>
                        handleFileUpload(
                          "isoCertificate",
                          event.target.files?.[0] ?? null,
                        )
                      }
                      className="w-full text-sm text-slate-200"
                    />
                    {form.isoCertificateFileName && (
                      <p className="mt-2 text-xs text-slate-400">
                        {form.isoCertificateFileName}
                      </p>
                    )}
                  </label>
                </div>

                <div className="flex flex-wrap gap-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {editingEntry ? "Save changes" : "Save business details"}
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="inline-flex rounded-full border border-white/10 bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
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

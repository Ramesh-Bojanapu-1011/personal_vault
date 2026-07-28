import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import Sidebar from "@/components/Sidebar";
import { useAuth } from "@/context/AuthContext";
import Seo from "@/components/Seo";

type BankAccountEntry = {
  bankName: string;
  accountNumber: string;
  accountType: string;
  ifscCode: string;
  branchName: string;
  note: string;
  passbookFileName: string;
  passbookUrl: string;
};

type StoredBankAccountEntry = BankAccountEntry & {
  _id: string;
  ownerEmail: string;
  createdAt: string;
  cards: StoredBankCardEntry[];
  netBanking: StoredNetBankingEntry | null;
};

type BankCardEntry = {
  cardType: "Debit" | "Credit";
  cardNumber: string;
  cardHolderName: string;
  expiryDate: string;
  cvv: string;
  note: string;
};

type StoredBankCardEntry = BankCardEntry & {
  _id: string;
};

type NetBankingEntry = {
  username: string;
  loginPassword: string;
  transactionPassword: string;
  bankUrl: string;
  note: string;
};

type StoredNetBankingEntry = NetBankingEntry;

const emptyForm: BankAccountEntry = {
  bankName: "",
  accountNumber: "",
  accountType: "Savings",
  ifscCode: "",
  branchName: "",
  note: "",
  passbookFileName: "",
  passbookUrl: "",
};

const emptyCardForm: BankCardEntry = {
  cardType: "Debit",
  cardNumber: "",
  cardHolderName: "",
  expiryDate: "",
  cvv: "",
  note: "",
};

const emptyNetBankingForm: NetBankingEntry = {
  username: "",
  loginPassword: "",
  transactionPassword: "",
  bankUrl: "",
  note: "",
};

export default function AccountsPage() {
  const [form, setForm] = useState<BankAccountEntry>(emptyForm);
  const [entries, setEntries] = useState<StoredBankAccountEntry[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] =
    useState<StoredBankAccountEntry | null>(null);
  const [isUploadingPassbook, setIsUploadingPassbook] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [accountTypeFilter, setAccountTypeFilter] = useState("");
  const [selectedAccount, setSelectedAccount] =
    useState<StoredBankAccountEntry | null>(null);
  const [cardForm, setCardForm] = useState<BankCardEntry>(emptyCardForm);
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<StoredBankCardEntry | null>(
    null,
  );
  const [isNetBankingModalOpen, setIsNetBankingModalOpen] = useState(false);
  const [netBankingForm, setNetBankingForm] =
    useState<NetBankingEntry>(emptyNetBankingForm);
  const [isEditingNetBanking, setIsEditingNetBanking] = useState(false);

  const router = useRouter();
  const { user } = useAuth();

  const loadEntries = useCallback(async () => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      router.replace("/");
      return;
    }

    const response = await fetch("/api/banking/accounts", {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.status === 401) {
      router.replace("/");
      return;
    }

    if (!response.ok) return;

    const data = await response.json();
    setEntries(data.entries || []);
  }, [router]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const handleChange = (field: keyof BankAccountEntry, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handlePassbookUpload = async (file: File | null) => {
    if (!file) return;
    setIsUploadingPassbook(true);
    try {
      const fileUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("File read failed"));
        reader.readAsDataURL(file);
      });
      setForm((current) => ({
        ...current,
        passbookFileName: file.name,
        passbookUrl: fileUrl,
      }));
      toast.success("Passbook attached successfully.");
    } catch {
      toast.error("Unable to process the selected passbook.");
    } finally {
      setIsUploadingPassbook(false);
    }
  };

  const openPassbookPreview = (entry: StoredBankAccountEntry) => {
    if (!entry.passbookUrl) return;

    const isImage =
      entry.passbookUrl.startsWith("data:image/") ||
      /\.(png|jpe?g|gif|webp|svg|bmp|avif)(\?.*)?$/i.test(
        entry.passbookFileName,
      );

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${entry.passbookFileName}</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh; 
      display: flex;
      justify-content: center;
      align-items: center; 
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
      ? `<img src="${entry.passbookUrl}" alt="Passbook" />`
      : `<iframe src="${entry.passbookUrl}" title="Passbook preview"></iframe>`
  }
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html" });
    const previewUrl = URL.createObjectURL(blob);
    const newWindow = window.open(previewUrl, "_blank");
    if (!newWindow) {
      toast.error("Unable to open passbook preview.");
      URL.revokeObjectURL(previewUrl);
      return;
    }
  };

  const openAddModal = () => {
    setEditingEntry(null);
    setForm(emptyForm);
    setSelectedAccount(null);
    setIsModalOpen(true);
  };

  const openEditModal = (entry: StoredBankAccountEntry) => {
    setEditingEntry(entry);
    setForm({
      bankName: entry.bankName,
      accountNumber: entry.accountNumber,
      accountType: entry.accountType,
      ifscCode: entry.ifscCode,
      branchName: entry.branchName,
      note: entry.note,
      passbookFileName: entry.passbookFileName || "",
      passbookUrl: entry.passbookUrl || "",
    });
    setSelectedAccount(entry);
    setCardForm(emptyCardForm);
    setIsCardModalOpen(false);
    setNetBankingForm(entry.netBanking || emptyNetBankingForm);
    setIsEditingNetBanking(Boolean(entry.netBanking));
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingEntry(null);
    setForm(emptyForm);
    setSelectedAccount(null);
    setIsCardModalOpen(false);
    setIsNetBankingModalOpen(false);
    setEditingCard(null);
    setCardForm(emptyCardForm);
    setNetBankingForm(emptyNetBankingForm);
    setIsEditingNetBanking(false);
    setIsUploadingPassbook(false);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      toast.error("User not authenticated. Please log in again.");
      return;
    }

    const method = editingEntry ? "PUT" : "POST";
    const payload = editingEntry ? { id: editingEntry._id, ...form } : form;

    const response = await fetch("/api/banking/accounts", {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      toast.error(data.message || "Unable to save bank detail.");
      return;
    }

    if (editingEntry) {
      setEntries((current) =>
        current.map((item) =>
          item._id === data.entry._id
            ? {
                ...item,
                ...data.entry,
                cards: item.cards || [],
                netBanking: item.netBanking || null,
              }
            : item,
        ),
      );
      toast.success("Bank detail updated successfully.");
    } else {
      setEntries((current) => [
        {
          ...data.entry,
          cards: [],
          netBanking: null,
        } as StoredBankAccountEntry,
        ...current,
      ]);
      toast.success("Bank detail saved successfully.");
    }

    closeModal();
  };

  const handleSaveCard = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedAccount) {
      toast.error("Please select a bank account first.");
      return;
    }

    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      toast.error("User not authenticated. Please log in again.");
      return;
    }

    const method = editingCard ? "PUT" : "POST";
    const payload = {
      accountId: selectedAccount._id,
      cardId: editingCard?._id,
      ...cardForm,
    };

    const response = await fetch("/api/banking/accounts/cards", {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      toast.error(data.message || "Unable to save card detail.");
      return;
    }

    setEntries((current) =>
      current.map((account) =>
        account._id === selectedAccount._id
          ? {
              ...account,
              cards: editingCard
                ? account.cards.map((card) =>
                    card._id === data.card._id ? data.card : card,
                  )
                : [data.card, ...(account.cards || [])],
            }
          : account,
      ),
    );

    toast.success("Card detail saved successfully.");
    closeCardModal();
  };

  const handleDeleteCard = async (accountId: string, cardId: string) => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) return;

    const response = await fetch(
      `/api/banking/accounts/cards?accountId=${accountId}&cardId=${cardId}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    if (!response.ok) return;

    setEntries((current) =>
      current.map((account) =>
        account._id === accountId
          ? {
              ...account,
              cards: (account.cards || []).filter(
                (card) => card._id !== cardId,
              ),
            }
          : account,
      ),
    );
    toast.success("Card detail deleted.");
  };

  const handleSaveNetBanking = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!selectedAccount) {
      toast.error("Please select a bank account first.");
      return;
    }

    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      toast.error("User not authenticated. Please log in again.");
      return;
    }

    const response = await fetch("/api/banking/accounts/netbanking", {
      method: isEditingNetBanking ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        accountId: selectedAccount._id,
        ...netBankingForm,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      toast.error(data.message || "Unable to save net banking detail.");
      return;
    }

    setEntries((current) =>
      current.map((account) =>
        account._id === selectedAccount._id
          ? { ...account, netBanking: data.netBanking }
          : account,
      ),
    );

    toast.success("Net banking detail saved successfully.");
    closeNetBankingModal();
  };

  const handleDelete = async (id: string) => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) return;

    const response = await fetch(`/api/banking/accounts?id=${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) return;
    setEntries((current) => current.filter((entry) => entry._id !== id));
    toast.success("Bank detail deleted.");
  };

  const handleCopyAccountNumber = async (accountNumber: string) => {
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard) {
        toast.error("Clipboard not available.");
        return;
      }
      await navigator.clipboard.writeText(accountNumber || "");
      toast.success("Account number copied to clipboard.");
    } catch {
      toast.error("Unable to copy account number.");
    }
  };

  const openAddCardModal = (account: StoredBankAccountEntry) => {
    setSelectedAccount(account);
    setEditingCard(null);
    setCardForm(emptyCardForm);
    setIsCardModalOpen(true);
  };

  const openEditCardModal = (
    account: StoredBankAccountEntry,
    card: StoredBankCardEntry,
  ) => {
    setSelectedAccount(account);
    setEditingCard(card);
    setCardForm({
      cardType: card.cardType,
      cardNumber: card.cardNumber,
      cardHolderName: card.cardHolderName,
      expiryDate: card.expiryDate,
      cvv: card.cvv || "",
      note: card.note,
    });
    setIsCardModalOpen(true);
  };

  const handleCardChange = (field: keyof BankCardEntry, value: string) => {
    setCardForm((current) => ({ ...current, [field]: value }));
  };

  const closeCardModal = () => {
    setIsCardModalOpen(false);
    setEditingCard(null);
    setCardForm(emptyCardForm);
  };

  const openNetBankingModal = (account: StoredBankAccountEntry) => {
    setSelectedAccount(account);
    setIsEditingNetBanking(Boolean(account.netBanking));
    setNetBankingForm(account.netBanking || emptyNetBankingForm);
    setIsNetBankingModalOpen(true);
  };

  const handleNetBankingChange = (
    field: keyof NetBankingEntry,
    value: string,
  ) => {
    setNetBankingForm((current) => ({ ...current, [field]: value }));
  };

  const closeNetBankingModal = () => {
    setIsNetBankingModalOpen(false);
    setNetBankingForm(emptyNetBankingForm);
    setIsEditingNetBanking(false);
  };

  const filteredEntries = entries.filter((entry) => {
    const term = searchTerm.trim().toLowerCase();
    const matchesType =
      !accountTypeFilter ||
      entry.accountType.toLowerCase() === accountTypeFilter.toLowerCase();
    const matchesSearch = !term || entry.bankName.toLowerCase().includes(term);
    return matchesType && matchesSearch;
  });

  const accountTypes = ["Savings", "Current", "Fixed Deposit", "NRI", "Other"];

  return (
    <>
      <Seo
        title="Bank Accounts"
        description="Store bank account details, cards, and netbanking credentials securely in LifeVault AI."
        url="/banking/accounts"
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
                    Bank accounts
                  </p>
                  <h1 className="mt-3 text-4xl font-extrabold text-white sm:text-5xl">
                    Secure your bank details
                  </h1>
                  <p className="mt-4 max-w-3xl text-slate-300">
                    Save your bank account information safely and access it when
                    you need it.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                >
                  Add bank detail
                </button>
              </div>

              <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-4 shadow-[0_20px_50px_rgba(15,23,42,0.12)]">
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    list="bank_accounts"
                    placeholder="Search bank name"
                    className="rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                  />
                  <datalist id="bank_accounts">
                    {entries.map((entry) => (
                      <option key={entry._id} value={entry.bankName} />
                    ))}
                  </datalist>
                  <select
                    value={accountTypeFilter}
                    onChange={(event) =>
                      setAccountTypeFilter(event.target.value)
                    }
                    className="rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                  >
                    <option value="">All account types</option>
                    {accountTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                {filteredEntries.length === 0 ? (
                  <div className="rounded-[28px] border border-dashed border-white/10 bg-slate-950/80 p-12 text-center text-slate-400">
                    No bank details found yet. Add your first account to store
                    it securely.
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {filteredEntries.map((entry) => (
                      <div
                        key={entry._id}
                        className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6 shadow-[0_20px_40px_rgba(15,23,42,0.18)]"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="min-w-0">
                            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300 truncate">
                              {entry.bankName}
                            </p>
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-cyan-200">
                                {entry.accountType}
                              </span>
                              <span className="rounded-full bg-slate-900/80 px-3 py-1 text-xs text-slate-400">
                                {entry.ifscCode}
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(entry)}
                              className="rounded-full bg-slate-900/80 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-slate-800"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(entry._id)}
                              className="rounded-full bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/20"
                            >
                              Delete
                            </button>

                            {(!entry.cards ||
                              !entry.cards.some(
                                (card) => card.cardType === "Debit",
                              ) ||
                              !entry.cards.some(
                                (card) => card.cardType === "Credit",
                              )) && (
                              <button
                                type="button"
                                onClick={() => openAddCardModal(entry)}
                                className="rounded-full bg-linear-to-r from-cyan-500 to-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:from-cyan-400 hover:to-sky-400"
                              >
                                Add card
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => openNetBankingModal(entry)}
                              className="rounded-full bg-slate-900/80 px-4 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-slate-800"
                            >
                              Net banking
                            </button>
                          </div>
                        </div>

                        <div className="mt-6 grid gap-4 sm:grid-cols-2">
                          <div>
                            <p className="text-sm text-slate-400">
                              Account number
                            </p>
                            <p className="mt-2 text-lg text-white">
                              {entry.accountNumber.replace(/.(?=.{4})/g, "*")}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-slate-400">IFSC code</p>
                            <p className="mt-2 text-lg text-white">
                              {entry.ifscCode}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-slate-400">Branch</p>
                            <p className="mt-2 text-lg text-white">
                              {entry.branchName}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-slate-400">Stored</p>
                            <p className="mt-2 text-lg text-white">
                              {new Date(entry.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 grid gap-4">
                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyAccountNumber(entry.accountNumber)
                              }
                              className="rounded-full bg-cyan-500/10 px-4 py-2 text-sm text-cyan-200 transition hover:bg-cyan-500/20"
                            >
                              Copy account number
                            </button>
                            {entry.note ? (
                              <p className="text-sm text-slate-400">
                                {entry.note}
                              </p>
                            ) : null}
                          </div>

                          {entry.passbookUrl ? (
                            <div className="mt-4 rounded-[28px] border border-slate-700/80 bg-slate-900/80 p-4 text-sm text-slate-300">
                              <p className="mb-2 uppercase tracking-[0.3em] text-xs text-cyan-300">
                                Passbook
                              </p>
                              <button
                                type="button"
                                onClick={() => openPassbookPreview(entry)}
                                className="text-cyan-300 transition hover:text-cyan-200"
                              >
                                {entry.passbookFileName || "View passbook"}
                              </button>
                            </div>
                          ) : null}

                          {entry.cards?.length ? (
                            <div className="rounded-[28px] border border-cyan-500/10 bg-slate-900/80 p-5 shadow-[0_10px_30px_rgba(56,189,248,0.08)]">
                              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
                                Cards
                              </p>
                              <div className="mt-4 space-y-3">
                                {entry.cards.map((card) => (
                                  <div
                                    key={card._id}
                                    className="rounded-[28px] border border-cyan-500/10 bg-slate-950/90 p-5 shadow-[0_8px_24px_rgba(56,189,248,0.08)]"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                      <div>
                                        <p className="text-sm text-slate-400">
                                          {card.cardType} card
                                        </p>
                                        <p className="mt-1 text-lg text-white">
                                          {card.cardNumber}
                                        </p>
                                      </div>
                                      <div className="flex gap-2">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            openEditCardModal(entry, card)
                                          }
                                          className="rounded-full bg-white/5 px-3 py-2 text-xs text-white transition hover:bg-white/10"
                                        >
                                          Edit
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleDeleteCard(
                                              entry._id,
                                              card._id,
                                            )
                                          }
                                          className="rounded-full bg-rose-500/10 px-3 py-2 text-xs text-rose-200 transition hover:bg-rose-500/20"
                                        >
                                          Remove
                                        </button>
                                      </div>
                                    </div>
                                    <div className="mt-3 grid gap-2 text-sm text-slate-300">
                                      <p>{card.cardHolderName}</p>
                                      <p>
                                        <span className="text-slate-400">
                                          Expires:
                                        </span>{" "}
                                        <span className="text-white">
                                          {card.expiryDate}
                                        </span>
                                      </p>
                                      {card.cvv ? (
                                        <p>
                                          <span className="text-slate-400">
                                            CVV:
                                          </span>{" "}
                                          <span className="text-white">
                                            {card.cvv}
                                          </span>
                                        </p>
                                      ) : null}
                                      {card.note ? (
                                        <p className="text-slate-400">
                                          {card.note}
                                        </p>
                                      ) : null}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : null}

                          {entry.netBanking ? (
                            <div className="rounded-[28px] border border-violet-500/10 bg-slate-900/80 p-5 shadow-[0_10px_30px_rgba(124,58,237,0.12)]">
                              <p className="text-sm uppercase tracking-[0.3em] text-violet-300">
                                Net banking
                              </p>
                              <div className="mt-4 grid gap-2 text-sm text-slate-300">
                                <p>
                                  <span className="text-slate-400">
                                    Username:
                                  </span>{" "}
                                  <span className="text-white">
                                    {entry.netBanking.username}
                                  </span>
                                </p>
                                <p>
                                  <span className="text-slate-400">
                                    Login password:
                                  </span>{" "}
                                  <span className="text-white">
                                    {entry.netBanking.loginPassword}
                                  </span>
                                </p>
                                <p>
                                  <span className="text-slate-400">
                                    Transaction password:
                                  </span>{" "}
                                  <span className="text-white">
                                    {entry.netBanking.transactionPassword}
                                  </span>
                                </p>
                                <p>
                                  <span className="text-slate-400">URL:</span>{" "}
                                  <a
                                    href={entry.netBanking.bankUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-cyan-300 transition hover:text-cyan-200"
                                  >
                                    {entry.netBanking.bankUrl}
                                  </a>
                                </p>
                                {entry.netBanking.note ? (
                                  <p className="mt-2">
                                    Note: {entry.netBanking.note}
                                  </p>
                                ) : null}
                              </div>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>

        {isModalOpen ? (
          <div className="fixed inset-0 z-20 bg-slate-950/80 px-4 py-10 sm:px-8">
            <div className="mx-auto max-w-3xl rounded-4xl border border-white/10 bg-slate-950/95 p-8 shadow-[0_30px_60px_rgba(15,23,42,0.4)] backdrop-blur-xl">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                    {editingEntry ? "Edit bank detail" : "New bank detail"}
                  </p>
                  <h2 className="mt-2 text-3xl font-semibold text-white">
                    {editingEntry
                      ? "Update account information"
                      : "Add bank account"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-full bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10"
                >
                  Close
                </button>
              </div>

              <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm text-slate-300">
                    Bank name
                    <input
                      required
                      value={form.bankName}
                      onChange={(event) =>
                        handleChange("bankName", event.target.value)
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                      placeholder="e.g. State Bank of India"
                    />
                  </label>
                  <label className="space-y-2 text-sm text-slate-300">
                    Account number
                    <input
                      required
                      value={form.accountNumber}
                      onChange={(event) =>
                        handleChange("accountNumber", event.target.value)
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                      placeholder="Enter account number"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm text-slate-300">
                    Account type
                    <select
                      required
                      value={form.accountType}
                      onChange={(event) =>
                        handleChange("accountType", event.target.value)
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                    >
                      {accountTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-2 text-sm text-slate-300">
                    IFSC code
                    <input
                      required
                      value={form.ifscCode}
                      onChange={(event) =>
                        handleChange("ifscCode", event.target.value)
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                      placeholder="e.g. SBIN0001234"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm text-slate-300">
                    Branch name
                    <input
                      required
                      value={form.branchName}
                      onChange={(event) =>
                        handleChange("branchName", event.target.value)
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                      placeholder="Enter branch name"
                    />
                  </label>
                  <label className="space-y-2 text-sm text-slate-300">
                    Note
                    <input
                      value={form.note}
                      onChange={(event) =>
                        handleChange("note", event.target.value)
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                      placeholder="Optional note"
                    />
                  </label>
                </div>

                <label className="space-y-2 text-sm text-slate-300">
                  Passbook upload
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(event) =>
                      handlePassbookUpload(event.target.files?.[0] || null)
                    }
                    className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400 file:rounded-full file:border-0 file:bg-cyan-500 file:px-4 file:py-2 file:text-sm file:text-slate-950"
                  />
                  {form.passbookFileName ? (
                    <p className="text-xs text-slate-400">
                      Attached: {form.passbookFileName}
                    </p>
                  ) : null}
                </label>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                  >
                    {editingEntry ? "Save changes" : "Save bank detail"}
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-full bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : null}

        {isCardModalOpen ? (
          <div className="fixed inset-0 z-20 bg-slate-950/80 px-4 py-10 sm:px-8">
            <div className="mx-auto max-w-3xl rounded-4xl border border-white/10 bg-slate-950/95 p-8 shadow-[0_30px_60px_rgba(15,23,42,0.4)] backdrop-blur-xl">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                    {editingCard ? "Edit card detail" : "New card detail"}
                  </p>
                  <h2 className="mt-2 text-3xl font-semibold text-white">
                    {editingCard
                      ? "Update card info"
                      : "Add debit / credit card"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeCardModal}
                  className="rounded-full bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10"
                >
                  Close
                </button>
              </div>

              <form className="mt-8 space-y-6" onSubmit={handleSaveCard}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm text-slate-300">
                    Card type
                    <select
                      required
                      value={cardForm.cardType}
                      onChange={(event) =>
                        handleCardChange("cardType", event.target.value)
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                    >
                      <option value="Debit">Debit</option>
                      <option value="Credit">Credit</option>
                    </select>
                  </label>
                  <label className="space-y-2 text-sm text-slate-300">
                    Card number
                    <input
                      required
                      value={cardForm.cardNumber}
                      onChange={(event) =>
                        handleCardChange("cardNumber", event.target.value)
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                      placeholder="Enter card number"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="space-y-2 text-sm text-slate-300">
                    Card holder name
                    <input
                      required
                      value={cardForm.cardHolderName}
                      onChange={(event) =>
                        handleCardChange("cardHolderName", event.target.value)
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                      placeholder="Enter name on card"
                    />
                  </label>
                  <label className="space-y-2 text-sm text-slate-300">
                    Expiry date
                    <input
                      required
                      type="month"
                      value={cardForm.expiryDate}
                      onChange={(event) =>
                        handleCardChange("expiryDate", event.target.value)
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none  transition focus:border-cyan-400"
                      placeholder="MM/YY"
                    />
                  </label>
                  <label className="space-y-2 text-sm text-slate-300">
                    CVV
                    <input
                      required
                      value={cardForm.cvv}
                      onChange={(event) =>
                        handleCardChange("cvv", event.target.value)
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                      placeholder="CVV"
                    />
                  </label>
                </div>

                <label className="space-y-2 text-sm text-slate-300">
                  Note
                  <input
                    value={cardForm.note}
                    onChange={(event) =>
                      handleCardChange("note", event.target.value)
                    }
                    className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                    placeholder="Optional note"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                  >
                    {editingCard ? "Save changes" : "Save card detail"}
                  </button>
                  <button
                    type="button"
                    onClick={closeCardModal}
                    className="rounded-full bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : null}

        {isNetBankingModalOpen ? (
          <div className="fixed inset-0 z-20 bg-slate-950/80 px-4 py-10 sm:px-8">
            <div className="mx-auto max-w-3xl rounded-4xl border border-white/10 bg-slate-950/95 p-8 shadow-[0_30px_60px_rgba(15,23,42,0.4)] backdrop-blur-xl">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                    Net banking details
                  </p>
                  <h2 className="mt-2 text-3xl font-semibold text-white">
                    {isEditingNetBanking
                      ? "Update net banking"
                      : "Add net banking"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeNetBankingModal}
                  className="rounded-full bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10"
                >
                  Close
                </button>
              </div>

              <form className="mt-8 space-y-6" onSubmit={handleSaveNetBanking}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm text-slate-300">
                    Username
                    <input
                      required
                      value={netBankingForm.username}
                      onChange={(event) =>
                        handleNetBankingChange("username", event.target.value)
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                      placeholder="Net banking username"
                    />
                  </label>
                  <label className="space-y-2 text-sm text-slate-300">
                    Login password
                    <input
                      required
                      type="text"
                      value={netBankingForm.loginPassword}
                      onChange={(event) =>
                        handleNetBankingChange(
                          "loginPassword",
                          event.target.value,
                        )
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                      placeholder="Net banking login password"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm text-slate-300">
                    Transaction password
                    <input
                      required
                      type="text"
                      value={netBankingForm.transactionPassword}
                      onChange={(event) =>
                        handleNetBankingChange(
                          "transactionPassword",
                          event.target.value,
                        )
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                      placeholder="Net banking transaction password"
                    />
                  </label>
                  <label className="space-y-2 text-sm text-slate-300">
                    Bank URL
                    <input
                      required
                      value={netBankingForm.bankUrl}
                      onChange={(event) =>
                        handleNetBankingChange("bankUrl", event.target.value)
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                      placeholder="https://bank.example.com"
                    />
                  </label>
                  <label className="space-y-2 text-sm text-slate-300">
                    Note
                    <input
                      value={netBankingForm.note}
                      onChange={(event) =>
                        handleNetBankingChange("note", event.target.value)
                      }
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                      placeholder="Optional note"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                  >
                    {isEditingNetBanking ? "Save changes" : "Save net banking"}
                  </button>
                  <button
                    type="button"
                    onClick={closeNetBankingModal}
                    className="rounded-full bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : null}
      </main>
    </>
  );
}

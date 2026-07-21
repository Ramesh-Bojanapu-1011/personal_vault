import Image from "next/image";
import { useRouter } from "next/router";
import { useState } from "react";

type User = {
  email: string;
  fullName: string;
  phone_number: string;
};

type SidebarProps = {
  user: User;
};

const navItems = [
  {
    name: "Dashboard",
    href: "/dashboard",
  },
  {
    name: "Password Manager",
    href: "/passwords-manager",
  },
  {
    name: "Personal Details",
    href: "/profile-details",
    subItems: [
      { name: "Profile", href: "/profile-details" },
      { name: "Security", href: "/profile-details/security" },
      { name: "Notifications", href: "/profile-details/notifications" },
    ],
  },
  {
    name: "Banking",
    href: "/banking",
    subItems: [
      { name: "Accounts", href: "/banking/accounts" },
      { name: "Transactions", href: "/banking/transactions" },
      { name: "Cards", href: "/banking/cards" },
    ],
  },
  {
    name: "Business",
    href: "/business",
    subItems: [
      { name: "Contacts", href: "/business/contacts" },
      { name: "Invoices", href: "/business/invoices" },
      { name: "Reports", href: "/business/reports" },
    ],
  },
  {
    name: "Documents",
    href: "/documents",
    subItems: [
      { name: "IDs", href: "/documents/ids" },
      { name: "Contracts", href: "/documents/contracts" },
      { name: "Receipts", href: "/documents/receipts" },
    ],
  },
];

export default function Sidebar({ user }: SidebarProps) {
  const rooter = useRouter();
  const activeItem = rooter.pathname.split("/")[1] || "dashboard";
  const [openIndex, setOpenIndex] = useState<number | null>(() => {
    const path = rooter.pathname;
    const activeSubIndex = navItems.findIndex((item) =>
      item.subItems?.some((sub) => sub.href === path),
    );
    return activeSubIndex >= 0 ? activeSubIndex : null;
  });

  const isItemActive = (item: (typeof navItems)[number]) => {
    if (item.href.split("/")[1] === activeItem) return true;
    return item.subItems?.some((sub) => sub.href.split("/")[1] === activeItem);
  };

  const toggleOpen = (index: number) => {
    setOpenIndex((current) => (current === index ? null : index));
  };

  return (
    <aside className="rounded-4xl border border-white/10 bg-slate-950/70 p-6 shadow-[0_30px_60px_rgba(15,23,42,0.25)] backdrop-blur-xl">
      <div className="mb-10 flex flex-col gap-4">
        <div className="flex items-center gap-3 text-white/90">
          <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-slate-900/80 ring-1 ring-white/10">
            <Image
              width={100}
              height={100}
              src="/logo.png"
              alt="AI Vault Logo"
            />
          </div>
          <div>
            <p className="text-sm font-semibold">AI Vault</p>
            <p className="text-xs text-slate-400">Secure life data</p>
          </div>
        </div>

        <div className="rounded-3xl bg-slate-900/70 p-4 ring-1 ring-white/10">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
            Profile
          </p>
          <p className="mt-3 text-xl font-semibold">
            {user.fullName || "User"}
          </p>
          <p className="text-sm text-slate-400">
            {user.email || "user@example.com"}
          </p>
          <p className="text-sm text-slate-400">{user.phone_number || "-"}</p>
        </div>
      </div>

      <nav className="space-y-2 text-sm font-medium text-slate-300">
        {navItems.map((item, index) => {
          return (
            <div key={index} className="space-y-1">
              {item.subItems?.length ? (
                <button
                  type="button"
                  onClick={() => toggleOpen(index)}
                  className={`flex w-full items-center justify-between rounded-3xl px-4 py-3 text-left transition hover:bg-white/10 hover:text-white ${
                    isItemActive(item) ? "bg-slate-900/60 text-white" : ""
                  }`}
                >
                  <span>{item.name}</span>
                  <span
                    className={`text-slate-500 transition-transform duration-200 ${
                      openIndex === index ? "rotate-90" : ""
                    }`}
                  >
                    &#8250;
                  </span>
                </button>
              ) : (
                <a
                  href={item.href}
                  className={`flex w-full items-center justify-between rounded-3xl px-4 py-3 text-left transition hover:bg-white/10 hover:text-white ${
                    isItemActive(item) ? "bg-slate-900/60 text-white" : ""
                  }`}
                >
                  <span>{item.name}</span>
                  <span className="text-slate-500">&#8250;</span>
                </a>
              )}
              {item.subItems?.length && openIndex === index ? (
                <div className="space-y-1 rounded-3xl bg-slate-950/70 p-2 pl-6">
                  {item.subItems.map((subItem, subIndex) => {
                    const isSubActive =
                      subItem.href.split("/")[1] === activeItem;

                    return (
                      <a
                        key={subIndex}
                        href={subItem.href}
                        className={`block rounded-3xl px-4 py-2 text-left transition hover:bg-white/10 hover:text-white ${
                          isSubActive
                            ? "bg-slate-900/60 text-white"
                            : "text-slate-400"
                        }`}
                      >
                        {subItem.name}
                      </a>
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}

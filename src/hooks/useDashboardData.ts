import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export type DashboardActivitySource = "Password" | "Document" | "Bank";

export type DashboardActivityItem = {
  id: string;
  source: DashboardActivitySource;
  title: string;
  subtitle: string;
  createdAt: string;
};

export type DashboardStatItem = {
  label: string;
  value: number;
};

type DashboardSummary = {
  stats: {
    passwords: number;
    documents: number;
    bankAccounts: number;
  };
  latestActivities: DashboardActivityItem[];
};

let cachedSummary: DashboardSummary | null = null;
let cachedPromise: Promise<DashboardSummary> | null = null;

async function fetchDashboardSummary(token: string): Promise<DashboardSummary> {
  const response = await fetch("/api/dashboard/summary", {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw new Error("Failed to load dashboard summary");
  }

  return response.json();
}

export function useDashboardData() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStatItem[]>([
    { label: "Passwords", value: 0 },
    { label: "Documents", value: 0 },
    { label: "Bank Accounts", value: 0 },
  ]);
  const [latestActivities, setLatestActivities] = useState<
    DashboardActivityItem[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (typeof window === "undefined") return;

      const token = localStorage.getItem("token");
      if (!token) {
        router.replace("/login");
        setIsLoading(false);
        return;
      }

      if (cachedSummary) {
        setStats([
          { label: "Passwords", value: cachedSummary.stats.passwords },
          { label: "Documents", value: cachedSummary.stats.documents },
          { label: "Bank Accounts", value: cachedSummary.stats.bankAccounts },
        ]);
        setLatestActivities(cachedSummary.latestActivities);
        setIsLoading(false);
        return;
      }

      try {
        const summary = cachedPromise ?? fetchDashboardSummary(token);
        cachedPromise = summary;
        const data = await summary;
        cachedSummary = data;

        setStats([
          { label: "Passwords", value: data.stats.passwords },
          { label: "Documents", value: data.stats.documents },
          { label: "Bank Accounts", value: data.stats.bankAccounts },
        ]);
        setLatestActivities(data.latestActivities);
      } catch (error) {
        console.error("Failed to load dashboard summary", error);
        localStorage.removeItem("token");
        router.replace("/login");
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [router]);

  return { stats, latestActivities, isLoading };
}

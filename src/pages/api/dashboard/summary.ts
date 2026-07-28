import clientPromise from "@/lib/mongodb";
import { verifyToken } from "@/lib/jwt";
import { decryptField } from "@/lib/encryption";
import type { NextApiRequest, NextApiResponse } from "next";

export const config = {
  api: {
    responseLimit: false,
    bodyParser: false,
  },
};

type DashboardSummaryResponse = {
  stats: {
    passwords: number;
    documents: number;
    bankAccounts: number;
  };
  latestActivities: Array<{
    id: string;
    source: "Password" | "Document" | "Bank";
    title: string;
    subtitle: string;
    createdAt: string;
  }>;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<DashboardSummaryResponse | { message: string }>,
) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.split(" ")[1] : auth;

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  let payload;
  try {
    payload = verifyToken(token as string) as { email?: string };
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  if (!payload?.email) {
    return res
      .status(401)
      .json({ message: "Unable to determine user from token" });
  }

  const client = await clientPromise;
  const db = client.db();

  const [passwords, documents, banks] = await Promise.all([
    db
      .collection("passwords")
      .find({ ownerEmail: payload.email })
      .sort({ createdAt: -1 })
      .limit(3)
      .toArray(),
    db
      .collection("Documents")
      .find({ ownerEmail: payload.email })
      .sort({ createdAt: -1 })
      .limit(3)
      .toArray(),
    db
      .collection("bankAccounts")
      .find({ ownerEmail: payload.email })
      .sort({ createdAt: -1 })
      .limit(3)
      .toArray(),
  ]);

  const normalizeString = (value: unknown, fallback = "") =>
    typeof value === "string"
      ? value
      : value != null
        ? String(value)
        : fallback;

  const toIsoString = (value: string | number | Date | null | undefined) => {
    if (value == null || value === "") return "";
    const date = new Date(value);
    return isNaN(date.getTime()) ? "" : date.toISOString();
  };

  const latestActivities = [
    ...passwords.map((item: any) => ({
      id: String(item._id),
      source: "Password" as const,
      title:
        normalizeString(decryptField(item.service, item.iv)) ||
        "Password entry",
      subtitle:
        normalizeString(decryptField(item.username, item.iv)) ||
        normalizeString(item.email) ||
        "",
      createdAt: toIsoString(item.createdAt),
    })),
    ...documents.map((item: any) => ({
      id: String(item._id),
      source: "Document" as const,
      title:
        normalizeString(decryptField(item.fileName, item.iv)) ||
        normalizeString(item.serviceType) ||
        "Document",
      subtitle: normalizeString(item.serviceType),
      createdAt: toIsoString(item.createdAt),
    })),
    ...banks.map((item: any) => ({
      id: String(item._id),
      source: "Bank" as const,
      title:
        normalizeString(decryptField(item.bankName, item.iv)) || "Bank account",
      subtitle:
        normalizeString(decryptField(item.accountNumber, item.iv)) ||
        normalizeString(decryptField(item.ifscCode, item.iv)) ||
        "",
      createdAt: toIsoString(item.createdAt),
    })),
  ];

  latestActivities.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const summary = {
    stats: {
      passwords: await db
        .collection("passwords")
        .countDocuments({ ownerEmail: payload.email }),
      documents: await db
        .collection("Documents")
        .countDocuments({ ownerEmail: payload.email }),
      bankAccounts: await db
        .collection("bankAccounts")
        .countDocuments({ ownerEmail: payload.email }),
    },
    latestActivities: latestActivities.slice(0, 3),
  };

  res.status(200).json(summary);
}

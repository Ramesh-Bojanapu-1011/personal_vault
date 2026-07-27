import { encryptText, decryptField } from "@/lib/encryption";
import { verifyToken } from "@/lib/jwt";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import type { NextApiRequest, NextApiResponse } from "next";

type ResponseData = {
  message: string;
  netBanking?: Record<string, unknown>;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>,
) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.split(" ")[1] : auth;

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  let payload;
  try {
    payload = verifyToken(token as string) as { email?: string };
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  if (!payload?.email) {
    return res
      .status(401)
      .json({ message: "Unable to determine user from token" });
  }

  const client = await clientPromise;
  const db = client.db();
  const bankAccountsCollection = db.collection("bankAccounts");

  if (req.method === "POST" || req.method === "PUT") {
    const {
      accountId,
      username,
      loginPassword,
      transactionPassword,
      bankUrl,
      note,
    } = req.body;

    if (
      !accountId ||
      !username ||
      !loginPassword ||
      !transactionPassword ||
      !bankUrl
    ) {
      return res
        .status(400)
        .json({ message: "Missing required net banking fields" });
    }

    const account = await bankAccountsCollection.findOne({
      _id: new ObjectId(accountId),
      ownerEmail: payload.email,
    });
    if (!account) {
      return res.status(404).json({ message: "Bank account not found" });
    }

    const iv = Buffer.from(account.iv, "hex");
    const encryptedNetBanking = {
      username: encryptText(username, iv),
      loginPassword: encryptText(loginPassword, iv),
      transactionPassword: encryptText(transactionPassword, iv),
      bankUrl: encryptText(bankUrl, iv),
      note: note ? encryptText(note, iv) : "",
    };

    await bankAccountsCollection.updateOne(
      { _id: new ObjectId(accountId), ownerEmail: payload.email },
      { $set: { netBanking: encryptedNetBanking } },
    );

    return res.status(200).json({
      message: "Net banking saved",
      netBanking: {
        username,
        loginPassword,
        transactionPassword,
        bankUrl,
        note: note || "",
      },
    });
  }

  return res.status(405).json({ message: "Method not allowed" });
}

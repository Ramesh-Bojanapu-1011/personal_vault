import {
  createEncryptionIv,
  decryptField,
  encryptText,
} from "@/lib/encryption";
import { verifyToken } from "@/lib/jwt";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import type { NextApiRequest, NextApiResponse } from "next";

export const config = {
  api: {
    responseLimit: false,
    bodyParser: {
      sizeLimit: "50mb",
    },
  },
};

type ResponseData = {
  message: string;
  entries?: Array<Record<string, unknown>>;
  entry?: Record<string, unknown>;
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

  if (req.method === "GET") {
    const encryptedEntries = await bankAccountsCollection
      .find({ ownerEmail: payload.email })
      .sort({ createdAt: -1 })
      .toArray();

    const entries = encryptedEntries.map((item) => ({
      _id: item._id,
      bankName: decryptField(item.bankName, item.iv),
      accountNumber: decryptField(item.accountNumber, item.iv),
      accountType: decryptField(item.accountType, item.iv),
      ifscCode: decryptField(item.ifscCode, item.iv),
      branchName: decryptField(item.branchName, item.iv),
      note: decryptField(item.note, item.iv) || "",
      passbookFileName: decryptField(item.passbookFileName, item.iv) || "",
      passbookUrl: decryptField(item.passbookUrl, item.iv) || "",
      cards: (item.cards || []).map((card: any) => ({
        _id: card._id,
        cardType: decryptField(card.cardType, item.iv),
        cardNumber: decryptField(card.cardNumber, item.iv),
        cardHolderName: decryptField(card.cardHolderName, item.iv),
        expiryDate: decryptField(card.expiryDate, item.iv),
        cvv: decryptField(card.cvv, item.iv) || "",
        note: decryptField(card.note, item.iv) || "",
      })),
      netBanking: item.netBanking
        ? {
            username: decryptField(item.netBanking.username, item.iv),
            loginPassword:
              decryptField(item.netBanking.loginPassword, item.iv) ||
              decryptField(item.netBanking.password, item.iv) ||
              "",
            transactionPassword:
              decryptField(item.netBanking.transactionPassword, item.iv) || "",
            bankUrl: decryptField(item.netBanking.bankUrl, item.iv),
            note: decryptField(item.netBanking.note, item.iv) || "",
          }
        : null,
      ownerEmail: item.ownerEmail,
      createdAt: item.createdAt,
    }));

    return res.status(200).json({ message: "Entries fetched", entries });
  }

  if (req.method === "POST") {
    const {
      bankName,
      accountNumber,
      accountType,
      ifscCode,
      branchName,
      note,
      passbookFileName,
      passbookUrl,
    } = req.body;

    if (
      !bankName ||
      !accountNumber ||
      !accountType ||
      !ifscCode ||
      !branchName
    ) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const iv = createEncryptionIv();
    const entry = {
      bankName: encryptText(bankName, iv),
      accountNumber: encryptText(accountNumber, iv),
      accountType: encryptText(accountType, iv),
      ifscCode: encryptText(ifscCode, iv),
      branchName: encryptText(branchName, iv),
      note: note ? encryptText(note, iv) : "",
      passbookFileName: passbookFileName
        ? encryptText(passbookFileName, iv)
        : "",
      passbookUrl: passbookUrl ? encryptText(passbookUrl, iv) : "",
      iv: iv.toString("hex"),
      ownerEmail: payload.email,
      createdAt: new Date(),
    };

    const result = await bankAccountsCollection.insertOne(entry);
    const createdEntry = await bankAccountsCollection.findOne({
      _id: result.insertedId,
    });

    return res.status(201).json({
      message: "Bank detail saved",
      entry: {
        _id: createdEntry?._id,
        bankName,
        accountNumber,
        accountType,
        ifscCode,
        branchName,
        note: note || "",
        passbookFileName: passbookFileName || "",
        passbookUrl: passbookUrl || "",
        ownerEmail: payload.email,
        createdAt: createdEntry?.createdAt,
      },
    });
  }

  if (req.method === "PUT") {
    const {
      id,
      bankName,
      accountNumber,
      accountType,
      ifscCode,
      branchName,
      note,
      passbookFileName,
      passbookUrl,
    } = req.body;

    if (
      !id ||
      !bankName ||
      !accountNumber ||
      !accountType ||
      !ifscCode ||
      !branchName
    ) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const iv = createEncryptionIv();
    const update = {
      bankName: encryptText(bankName, iv),
      accountNumber: encryptText(accountNumber, iv),
      accountType: encryptText(accountType, iv),
      ifscCode: encryptText(ifscCode, iv),
      branchName: encryptText(branchName, iv),
      note: note ? encryptText(note, iv) : "",
      passbookFileName: passbookFileName
        ? encryptText(passbookFileName, iv)
        : "",
      passbookUrl: passbookUrl ? encryptText(passbookUrl, iv) : "",
      iv: iv.toString("hex"),
    };

    await bankAccountsCollection.updateOne(
      { _id: new ObjectId(id), ownerEmail: payload.email },
      { $set: update },
    );

    return res.status(200).json({
      message: "Bank detail updated",
      entry: {
        _id: id,
        bankName,
        accountNumber,
        accountType,
        ifscCode,
        branchName,
        note: note || "",
        passbookFileName: passbookFileName || "",
        passbookUrl: passbookUrl || "",
        ownerEmail: payload.email,
        createdAt: new Date(),
      },
    });
  }

  if (req.method === "DELETE") {
    const { id } = req.query;
    if (!id || typeof id !== "string") {
      return res.status(400).json({ message: "Missing entry id" });
    }

    await bankAccountsCollection.deleteOne({
      _id: new ObjectId(id),
      ownerEmail: payload.email,
    });

    return res.status(200).json({ message: "Bank detail deleted" });
  }

  return res.status(405).json({ message: "Method not allowed" });
}

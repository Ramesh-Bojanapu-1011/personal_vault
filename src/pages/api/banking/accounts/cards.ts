import { createEncryptionIv, encryptText } from "@/lib/encryption";
import { verifyToken } from "@/lib/jwt";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import type { NextApiRequest, NextApiResponse } from "next";

type ResponseData = {
  message: string;
  card?: Record<string, unknown>;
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
  const bankAccountsCollection = db.collection("bankAccounts") as any;

  if (req.method === "POST") {
    const {
      accountId,
      cardType,
      cardNumber,
      cardHolderName,
      expiryDate,
      cvv,
      note,
    } = req.body;

    if (
      !accountId ||
      !cardType ||
      !cardNumber ||
      !cardHolderName ||
      !expiryDate ||
      !cvv
    ) {
      return res.status(400).json({ message: "Missing required card fields" });
    }

    const account = await bankAccountsCollection.findOne({
      _id: new ObjectId(accountId),
      ownerEmail: payload.email,
    });
    if (!account) {
      return res.status(404).json({ message: "Bank account not found" });
    }

    const iv = createEncryptionIv();
    const cardId = new ObjectId().toString();
    const encryptedCard = {
      _id: cardId,
      cardType: encryptText(cardType, iv),
      cardNumber: encryptText(cardNumber, iv),
      cardHolderName: encryptText(cardHolderName, iv),
      expiryDate: encryptText(expiryDate, iv),
      cvv: encryptText(cvv, iv),
      note: note ? encryptText(note, iv) : "",
    };

    await bankAccountsCollection.updateOne(
      { _id: new ObjectId(accountId), ownerEmail: payload.email },
      { $push: { cards: encryptedCard as unknown } },
    );

    return res.status(201).json({
      message: "Card saved",
      card: {
        _id: cardId,
        cardType,
        cardNumber,
        cardHolderName,
        expiryDate,
        cvv,
        note: note || "",
      },
    });
  }

  if (req.method === "PUT") {
    const {
      accountId,
      cardId,
      cardType,
      cardNumber,
      cardHolderName,
      expiryDate,
      cvv,
      note,
    } = req.body;

    if (
      !accountId ||
      !cardId ||
      !cardType ||
      !cardNumber ||
      !cardHolderName ||
      !expiryDate ||
      !cvv
    ) {
      return res.status(400).json({ message: "Missing required card fields" });
    }

    const account = await bankAccountsCollection.findOne({
      _id: new ObjectId(accountId),
      ownerEmail: payload.email,
    });
    if (!account) {
      return res.status(404).json({ message: "Bank account not found" });
    }

    const iv = createEncryptionIv();
    const updatedCard = {
      _id: cardId,
      cardType: encryptText(cardType, iv),
      cardNumber: encryptText(cardNumber, iv),
      cardHolderName: encryptText(cardHolderName, iv),
      expiryDate: encryptText(expiryDate, iv),
      cvv: encryptText(cvv, iv),
      note: note ? encryptText(note, iv) : "",
    };

    await bankAccountsCollection.updateOne(
      {
        _id: new ObjectId(accountId),
        ownerEmail: payload.email,
        "cards._id": cardId,
      },
      { $set: { "cards.$": updatedCard } },
    );

    return res.status(200).json({
      message: "Card updated",
      card: {
        _id: cardId,
        cardType,
        cardNumber,
        cardHolderName,
        expiryDate,
        cvv,
        note: note || "",
      },
    });
  }

  if (req.method === "DELETE") {
    const { accountId, cardId } = req.query;
    if (
      !accountId ||
      typeof accountId !== "string" ||
      !cardId ||
      typeof cardId !== "string"
    ) {
      return res.status(400).json({ message: "Missing account or card id" });
    }

    await bankAccountsCollection.updateOne(
      { _id: new ObjectId(accountId), ownerEmail: payload.email },
      { $pull: { cards: { _id: cardId } as unknown } },
    );

    return res.status(200).json({ message: "Card deleted" });
  }

  return res.status(405).json({ message: "Method not allowed" });
}

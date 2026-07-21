import type { NextApiRequest, NextApiResponse } from "next";
import { createCipheriv, createDecipheriv, randomBytes } from "crypto";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { verifyToken } from "@/lib/jwt";

type ResponseData = {
  message: string;
  entries?: Array<Record<string, unknown>>;
  entry?: Record<string, unknown>;
};

const ENCRYPTION_KEY = Buffer.from(
  "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p".padEnd(32, "0").slice(0, 32),
  "utf8",
);

function encrypt(text: string, iv: Buffer) {
  const cipher = createCipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
  return cipher.update(text, "utf8", "hex") + cipher.final("hex");
}

function decrypt(encrypted: string, ivHex: string | undefined) {
  if (!ivHex) {
    return encrypted;
  }

  const iv = Buffer.from(ivHex, "hex");
  const decipher = createDecipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
  return decipher.update(encrypted, "hex", "utf8") + decipher.final("utf8");
}

function decryptField(field: unknown, ivHex: string | undefined) {
  if (typeof field !== "string") return field;
  if (!ivHex) return field;

  try {
    return decrypt(field, ivHex);
  } catch {
    return field;
  }
}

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
    payload = verifyToken(token as string) as {
      email?: string;
      fullName?: string;
      phone_number?: string;
    };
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
  const passwordsCollection = db.collection("passwords");

  if (req.method === "GET") {
    const encryptedEntries = await passwordsCollection
      .find({ ownerEmail: payload.email })
      .sort({ createdAt: -1 })
      .toArray();

    const entries = encryptedEntries.map((item) => ({
      _id: item._id,
      service: decryptField(item.service, item.iv),
      username: decryptField(item.username, item.iv),
      email: decryptField(item.email, item.iv),
      note: decryptField(item.note, item.iv) || "",
      password: decryptField(item.password, item.iv),
      ownerEmail: item.ownerEmail,
      createdAt: item.createdAt,
    }));

    return res.status(200).json({ message: "Entries fetched", entries });
  }

  if (req.method === "POST") {
    const { service, username, email, password, note } = req.body;

    if (!service || !username || !email || !password) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const iv = randomBytes(16);

    const entry = {
      service: encrypt(service, iv),
      username: encrypt(username, iv),
      email: encrypt(email, iv),
      note: note ? encrypt(note, iv) : "",
      password: encrypt(password, iv),
      iv: iv.toString("hex"),
      ownerEmail: payload.email,
      createdAt: new Date(),
    };

    const result = await passwordsCollection.insertOne(entry);
    const createdEntry = await passwordsCollection.findOne({
      _id: result.insertedId,
    });

    return res.status(201).json({
      message: "Password entry saved",
      entry: {
        _id: createdEntry?._id,
        service,
        username,
        email,
        note: note || "",
        password,
        ownerEmail: payload.email,
        createdAt: createdEntry?.createdAt,
      },
    });
  }

  if (req.method === "PUT") {
    const { id, service, username, email, password, note } = req.body;

    if (!id || !service || !username || !email || !password) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const iv = randomBytes(16);
    const update = {
      service: encrypt(service, iv),
      username: encrypt(username, iv),
      email: encrypt(email, iv),
      note: note ? encrypt(note, iv) : "",
      password: encrypt(password, iv),
      iv: iv.toString("hex"),
    };

    await passwordsCollection.updateOne(
      { _id: new ObjectId(id), ownerEmail: payload.email },
      { $set: update },
    );

    const updatedEntry = await passwordsCollection.findOne({
      _id: new ObjectId(id),
      ownerEmail: payload.email,
    });

    return res.status(200).json({
      message: "Password entry updated",
      entry: {
        _id: updatedEntry?._id,
        service,
        username,
        email,
        note: note || "",
        password,
        ownerEmail: updatedEntry?.ownerEmail,
        createdAt: updatedEntry?.createdAt,
      },
    });
  }

  if (req.method === "DELETE") {
    const { id } = req.query;
    if (!id || typeof id !== "string") {
      return res.status(400).json({ message: "Missing entry id" });
    }

    await passwordsCollection.deleteOne({
      _id: new ObjectId(id),
      ownerEmail: payload.email,
    });

    return res.status(200).json({ message: "Password entry deleted" });
  }

  return res.status(405).json({ message: "Method not allowed" });
}

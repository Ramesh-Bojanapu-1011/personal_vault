import {
  decryptField,
  encryptText
} from "@/lib/encryption";
import { verifyToken } from "@/lib/jwt";
import clientPromise from "@/lib/mongodb";
import { randomBytes } from "crypto";
import { ObjectId } from "mongodb";
import type { NextApiRequest, NextApiResponse } from "next";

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
      service: encryptText(service, iv),
      username: encryptText(username, iv),
      email: encryptText(email, iv),
      note: note ? encryptText(note, iv) : "",
      password: encryptText(password, iv),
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
      service: encryptText(service, iv),
      username: encryptText(username, iv),
      email: encryptText(email, iv),
      note: note ? encryptText(note, iv) : "",
      password: encryptText(password, iv),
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

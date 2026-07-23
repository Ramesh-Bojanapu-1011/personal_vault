import type { NextApiRequest, NextApiResponse } from "next";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { verifyToken } from "@/lib/jwt";
import {
  createEncryptionIv,
  decryptField,
  encryptText,
} from "@/lib/encryption";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "50mb", // Change as needed: 5mb, 20mb, 50mb, etc.
      responseLimit: false, // Disable response size limit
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
    payload = verifyToken(token as string) as {
      email?: string;
    };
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
  const collection = db.collection("Documents");

  if (req.method === "GET") {
    const encryptedEntries = await collection
      .find({ ownerEmail: payload.email })
      .sort({ createdAt: -1 })
      .toArray();

    const entries = encryptedEntries.map((item) => ({
      _id: item._id,
      cardType: decryptField(item.cardType, item.iv),
      serviceType: decryptField(item.serviceType, item.iv),
      fileName: decryptField(item.fileName, item.iv), //
      fileUrl: decryptField(item.fileUrl, item.iv),
      ownerEmail: item.ownerEmail,
      createdAt: item.createdAt,
    }));

    return res.status(200).json({ message: "ID cards fetched", entries });
  }

  if (req.method === "POST") {
    try {
      const parsedBody =
        typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
      const { cardType, serviceType, fileUrl, fileName } = parsedBody;

      if (!cardType || !serviceType || !fileUrl) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const iv = createEncryptionIv();
      const entry = {
        cardType: encryptText(cardType, iv),
        serviceType: encryptText(serviceType, iv),
        fileName: encryptText(fileName || "", iv), // Store the original file name if provided
        fileUrl: encryptText(fileUrl, iv),
        iv: iv.toString("hex"),
        ownerEmail: payload.email,
        createdAt: new Date(),
      };

      const result = await collection.insertOne(entry);
      const createdEntry = await collection.findOne({ _id: result.insertedId });

      return res.status(201).json({
        message: "ID card stored",
        entry: {
          _id: createdEntry?._id,
          cardType,
          serviceType,
          fileName: fileName || "",
          fileUrl,
          ownerEmail: payload.email,
          createdAt: createdEntry?.createdAt,
        },
      });
    } catch {
      return res.status(500).json({ message: "Unable to save ID card" });
    }
  }

  if (req.method === "PUT") {
    try {
      const parsedBody =
        typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
      const { id, cardType, serviceType, fileUrl, fileName } = parsedBody;

      if (!id || !cardType || !serviceType || !fileUrl) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const iv = createEncryptionIv();
      const result = await collection.updateOne(
        { _id: new ObjectId(id), ownerEmail: payload.email },
        {
          $set: {
            cardType: encryptText(cardType, iv),
            serviceType: encryptText(serviceType, iv),
            fileName: encryptText(fileName || "", iv),
            fileUrl: encryptText(fileUrl, iv),
            iv: iv.toString("hex"),
          },
        },
      );

      if (!result.matchedCount) {
        return res.status(404).json({ message: "ID card not found" });
      }

      return res.status(200).json({
        message: "ID card updated",
        entry: {
          _id: id,
          cardType,
          serviceType,
          fileName: fileName || "",
          fileUrl,
          ownerEmail: payload.email,
          createdAt: new Date(),
        },
      });
    } catch {
      return res.status(500).json({ message: "Unable to update ID card" });
    }
  }

  if (req.method === "DELETE") {
    const { id } = req.query;
    if (!id || typeof id !== "string") {
      return res.status(400).json({ message: "Missing entry id" });
    }

    await collection.deleteOne({
      _id: new ObjectId(id),
      ownerEmail: payload.email,
    });

    return res.status(200).json({ message: "ID card deleted" });
  }

  return res.status(405).json({ message: "Method not allowed" });
}

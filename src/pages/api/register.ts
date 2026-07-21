import type { NextApiRequest, NextApiResponse } from "next";
import { randomBytes, scryptSync } from "crypto";
import clientPromise from "@/lib/mongodb";

type ResponseData = {
  message: string;
  user?: any;
};

function hashPassword(password: string, salt: string) {
  const derivedKey = scryptSync(password, salt, 64);
  return derivedKey.toString("hex");
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { fullName, email, password, phone_number } = req.body;

  if (!fullName || !email || !password) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    const client = await clientPromise;
    const db = client.db();
    const usersCollection = db.collection("users");

    const existingUser = await usersCollection.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        message: "A user with that email already exists",
        user: existingUser,
      });
    }

    const salt = randomBytes(16).toString("hex");
    const passwordHash = hashPassword(password, salt);

    await usersCollection.insertOne({
      fullName,
      email,
      phone_number,
      passwordHash,
      salt,
      createdAt: new Date(),
    });
    const created_user = await usersCollection.findOne({ email });

    return res
      .status(201)
      .json({ message: "User registered successfully", user: created_user });
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({ message: "Unable to register user" });
  }
}

import type { NextApiRequest, NextApiResponse } from "next";
import { randomBytes, scryptSync } from "crypto";
import clientPromise from "@/lib/mongodb";
import { sendOtpEmail } from "@/lib/mailer";

type ResponseData = {
  message: string;
  error?: any;
};

function hashPassword(password: string, salt: string) {
  return scryptSync(password, salt, 64).toString("hex");
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const client = await clientPromise;
    const db = client.db();
    const usersCollection = db.collection("users");

    const user = await usersCollection.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "user not found" });
    }

    const passwordHash = hashPassword(password, user.salt);
    if (passwordHash !== user.passwordHash) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    await usersCollection.updateOne(
      { email },
      {
        $set: {
          otp,
          otpExpiry,
          otpGeneratedAt: new Date(),
        },
      },
    );

    await sendOtpEmail(email, otp);

    return res.status(200).json({
      message: "OTP sent to your email. Enter the code to complete login.",
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Unable to process login", error });
  }
}

import { signToken } from "@/lib/jwt";
import clientPromise from "@/lib/mongodb";
import type { NextApiRequest, NextApiResponse } from "next";

type ResponseData = {
  message: string;
  token?: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ message: "Email and OTP are required" });
  }

  try {
    const client = await clientPromise;
    const db = client.db();
    const usersCollection = db.collection("users");

    const user = await usersCollection.findOne({ email });
    if (!user || !user.otp || !user.otpExpiry) {
      return res.status(401).json({ message: "OTP verification failed" });
    }

    const now = new Date();
    const expiry = new Date(user.otpExpiry);
    if (now > expiry) {
      return res.status(401).json({ message: "OTP has expired" });
    }

    if (otp !== user.otp) {
      return res.status(401).json({ message: "Invalid OTP" });
    }

    await usersCollection.updateOne(
      { email },
      {
        $unset: { otp: "", otpExpiry: "", otpGeneratedAt: "" },
        $set: { lastLoginAt: new Date() },
      },
    );

    const token = signToken({
      email: user.email,
      fullName: user.fullName,
      phone_number: user.phone_number,
    });

    return res.status(200).json({ message: "Login successful", token });
  } catch (error) {
    console.error("OTP verification error:", error);
    return res.status(500).json({ message: "Unable to verify OTP" });
  }
}

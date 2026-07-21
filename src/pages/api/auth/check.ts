import type { NextApiRequest, NextApiResponse } from "next";
import { verifyToken } from "../../../lib/jwt";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.split(" ")[1] : auth;
  if (!token) return res.status(401).json({ error: "No token provided" });

  try {
    const payload = verifyToken(token as string);
    return res.status(200).json({ ok: true, user: payload });
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

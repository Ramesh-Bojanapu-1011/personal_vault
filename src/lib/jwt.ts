import jwt from "jsonwebtoken";

const JWT_SECRET =
  "669b28d731b89bf08b2bbdc5b0ed42d624f6316f381791107085daaf742081f948a171f0fbb878f534f2c301ab87c9440788efc0b20313ce2236a2bf047ad677";
const JWT_EXPIRES_IN = "7d";

export function signToken(payload: object) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string) {
  return jwt.verify(token, JWT_SECRET);
}

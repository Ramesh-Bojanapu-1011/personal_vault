// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import clientPromise from "@/lib/mongodb";
import type { NextApiRequest, NextApiResponse } from "next";

type Data = {
  message: string;
  collections?: any;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>,
) {
  try {
    req.query; // Access query parameters if needed
    const client = await clientPromise;
    const db = client.db();
    const collections = await db.listCollections().toArray();

    res.status(200).json({
      message: "Connected to MongoDB successfully",
      collections: collections.map((collection) => collection),
    });
  } catch (error) {
    console.error("MongoDB connection error", error);
    res.status(500).json({ message: "Unable to connect to MongoDB" });
  }
}

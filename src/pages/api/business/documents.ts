import {
  createEncryptionIv,
  decryptField,
  encryptText,
} from "@/lib/encryption";
import { verifyToken } from "@/lib/jwt";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import type { NextApiRequest, NextApiResponse } from "next";

export const config = {
  api: {
    responseLimit: false,
    bodyParser: {
      sizeLimit: "50mb",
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
    payload = verifyToken(token as string) as { email?: string };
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
  const collection = db.collection("businessDocuments");

  if (req.method === "GET") {
    const encryptedEntries = await collection
      .find({ ownerEmail: payload.email })
      .sort({ createdAt: -1 })
      .toArray();

    const entries = encryptedEntries.map((item) => ({
      _id: item._id,
      companyName: decryptField(item.companyName, item.iv),
      gstNumber: decryptField(item.gstNumber, item.iv),
      panNumber_or_tanNumber: decryptField(
        item.panNumber_or_tanNumber,
        item.iv,
      ),
      businessLicense: decryptField(item.businessLicense, item.iv) || "",
      vendorDetails: decryptField(item.vendorDetails, item.iv) || "",
      clientInformation: decryptField(item.clientInformation, item.iv) || "",
      employeeContacts: decryptField(item.employeeContacts, item.iv) || "",
      udyamCertificateFileName:
        decryptField(item.udyamCertificateFileName, item.iv) || "",
      udyamCertificateUrl:
        decryptField(item.udyamCertificateUrl, item.iv) || "",
      gstCertificateFileName:
        decryptField(item.gstCertificateFileName, item.iv) || "",
      gstCertificateUrl: decryptField(item.gstCertificateUrl, item.iv) || "",
      panTanDocumentFileName:
        decryptField(item.panTanDocumentFileName, item.iv) || "",
      panTanDocumentUrl: decryptField(item.panTanDocumentUrl, item.iv) || "",
      labourCertificateFileName:
        decryptField(item.labourCertificateFileName, item.iv) || "",
      labourCertificateUrl:
        decryptField(item.labourCertificateUrl, item.iv) || "",
      incomeCertificateFileName:
        decryptField(item.incomeCertificateFileName, item.iv) || "",
      incomeCertificateUrl:
        decryptField(item.incomeCertificateUrl, item.iv) || "",
      isoCertificateFileName:
        decryptField(item.isoCertificateFileName, item.iv) || "",
      isoCertificateUrl: decryptField(item.isoCertificateUrl, item.iv) || "",
      ownerEmail: item.ownerEmail,
      createdAt: item.createdAt,
    }));

    return res
      .status(200)
      .json({ message: "Business entries fetched", entries });
  }

  if (req.method === "POST") {
    try {
      const parsedBody =
        typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
      const {
        companyName,
        gstNumber,
        panNumber_or_tanNumber,
        businessLicense,
        vendorDetails,
        clientInformation,
        employeeContacts,
        udyamCertificateFileName,
        udyamCertificateUrl,
        gstCertificateFileName,
        gstCertificateUrl,
        panTanDocumentFileName,
        panTanDocumentUrl,
        labourCertificateFileName,
        labourCertificateUrl,
        incomeCertificateFileName,
        incomeCertificateUrl,
        isoCertificateFileName,
        isoCertificateUrl,
      } = parsedBody;

      if (!companyName || !gstNumber || !panNumber_or_tanNumber) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const iv = createEncryptionIv();
      const entry = {
        companyName: encryptText(companyName, iv),
        gstNumber: encryptText(gstNumber, iv),
        panNumber_or_tanNumber: encryptText(panNumber_or_tanNumber, iv),
        businessLicense: encryptText(businessLicense || "", iv),
        vendorDetails: encryptText(vendorDetails || "", iv),
        clientInformation: encryptText(clientInformation || "", iv),
        employeeContacts: encryptText(employeeContacts || "", iv),
        udyamCertificateFileName: encryptText(
          udyamCertificateFileName || "",
          iv,
        ),
        udyamCertificateUrl: encryptText(udyamCertificateUrl || "", iv),
        gstCertificateFileName: encryptText(gstCertificateFileName || "", iv),
        gstCertificateUrl: encryptText(gstCertificateUrl || "", iv),
        panTanDocumentFileName: encryptText(panTanDocumentFileName || "", iv),
        panTanDocumentUrl: encryptText(panTanDocumentUrl || "", iv),
        labourCertificateFileName: encryptText(
          labourCertificateFileName || "",
          iv,
        ),
        labourCertificateUrl: encryptText(labourCertificateUrl || "", iv),
        incomeCertificateFileName: encryptText(
          incomeCertificateFileName || "",
          iv,
        ),
        incomeCertificateUrl: encryptText(incomeCertificateUrl || "", iv),
        isoCertificateFileName: encryptText(isoCertificateFileName || "", iv),
        isoCertificateUrl: encryptText(isoCertificateUrl || "", iv),
        iv: iv.toString("hex"),
        ownerEmail: payload.email,
        createdAt: new Date(),
      };

      const result = await collection.insertOne(entry);
      const createdEntry = await collection.findOne({ _id: result.insertedId });

      return res.status(201).json({
        message: "Business entry saved",
        entry: {
          _id: createdEntry?._id,
          companyName,
          gstNumber,
          panNumber_or_tanNumber,
          businessLicense: businessLicense || "",
          vendorDetails: vendorDetails || "",
          clientInformation: clientInformation || "",
          employeeContacts: employeeContacts || "",
          udyamCertificateFileName: udyamCertificateFileName || "",
          udyamCertificateUrl: udyamCertificateUrl || "",
          gstCertificateFileName: gstCertificateFileName || "",
          gstCertificateUrl: gstCertificateUrl || "",
          panTanDocumentFileName: panTanDocumentFileName || "",
          panTanDocumentUrl: panTanDocumentUrl || "",
          labourCertificateFileName: labourCertificateFileName || "",
          labourCertificateUrl: labourCertificateUrl || "",
          incomeCertificateFileName: incomeCertificateFileName || "",
          incomeCertificateUrl: incomeCertificateUrl || "",
          isoCertificateFileName: isoCertificateFileName || "",
          isoCertificateUrl: isoCertificateUrl || "",
          ownerEmail: payload.email,
          createdAt: createdEntry?.createdAt,
        },
      });
    } catch {
      return res.status(500).json({ message: "Unable to save business entry" });
    }
  }

  if (req.method === "PUT") {
    try {
      const parsedBody =
        typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
      const {
        id,
        companyName,
        gstNumber,
        panNumber_or_tanNumber,
        businessLicense,
        vendorDetails,
        clientInformation,
        employeeContacts,
        udyamCertificateFileName,
        udyamCertificateUrl,
        gstCertificateFileName,
        gstCertificateUrl,
        panTanDocumentFileName,
        panTanDocumentUrl,
        labourCertificateFileName,
        labourCertificateUrl,
        incomeCertificateFileName,
        incomeCertificateUrl,
        isoCertificateFileName,
        isoCertificateUrl,
      } = parsedBody;

      if (!id || !companyName || !gstNumber || !panNumber_or_tanNumber) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const iv = createEncryptionIv();
      const update = {
        companyName: encryptText(companyName, iv),
        gstNumber: encryptText(gstNumber, iv),
        panNumber_or_tanNumber: encryptText(panNumber_or_tanNumber, iv),
        businessLicense: encryptText(businessLicense || "", iv),
        vendorDetails: encryptText(vendorDetails || "", iv),
        clientInformation: encryptText(clientInformation || "", iv),
        employeeContacts: encryptText(employeeContacts || "", iv),
        udyamCertificateFileName: encryptText(
          udyamCertificateFileName || "",
          iv,
        ),
        udyamCertificateUrl: encryptText(udyamCertificateUrl || "", iv),
        gstCertificateFileName: encryptText(gstCertificateFileName || "", iv),
        gstCertificateUrl: encryptText(gstCertificateUrl || "", iv),
        panTanDocumentFileName: encryptText(panTanDocumentFileName || "", iv),
        panTanDocumentUrl: encryptText(panTanDocumentUrl || "", iv),
        labourCertificateFileName: encryptText(
          labourCertificateFileName || "",
          iv,
        ),
        labourCertificateUrl: encryptText(labourCertificateUrl || "", iv),
        incomeCertificateFileName: encryptText(
          incomeCertificateFileName || "",
          iv,
        ),
        incomeCertificateUrl: encryptText(incomeCertificateUrl || "", iv),
        isoCertificateFileName: encryptText(isoCertificateFileName || "", iv),
        isoCertificateUrl: encryptText(isoCertificateUrl || "", iv),
        iv: iv.toString("hex"),
      };

      const result = await collection.updateOne(
        { _id: new ObjectId(id), ownerEmail: payload.email },
        { $set: update },
      );

      if (!result.matchedCount) {
        return res.status(404).json({ message: "Business entry not found" });
      }

      return res.status(200).json({
        message: "Business entry updated",
        entry: {
          _id: id,
          companyName,
          gstNumber,
          panNumber_or_tanNumber,
          businessLicense: businessLicense || "",
          vendorDetails: vendorDetails || "",
          clientInformation: clientInformation || "",
          employeeContacts: employeeContacts || "",
          udyamCertificateFileName: udyamCertificateFileName || "",
          udyamCertificateUrl: udyamCertificateUrl || "",
          gstCertificateFileName: gstCertificateFileName || "",
          gstCertificateUrl: gstCertificateUrl || "",
          panTanDocumentFileName: panTanDocumentFileName || "",
          panTanDocumentUrl: panTanDocumentUrl || "",
          labourCertificateFileName: labourCertificateFileName || "",
          labourCertificateUrl: labourCertificateUrl || "",
          incomeCertificateFileName: incomeCertificateFileName || "",
          incomeCertificateUrl: incomeCertificateUrl || "",
          isoCertificateFileName: isoCertificateFileName || "",
          isoCertificateUrl: isoCertificateUrl || "",
          ownerEmail: payload.email,
          createdAt: new Date(),
        },
      });
    } catch {
      return res
        .status(500)
        .json({ message: "Unable to update business entry" });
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

    return res.status(200).json({ message: "Business entry deleted" });
  }

  return res.status(405).json({ message: "Method not allowed" });
}

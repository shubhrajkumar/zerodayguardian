import mongoose from "mongoose";
import crypto from "node:crypto";

// A completion certificate. It attests to one thing only: the learner answered the
// checked questions in every lesson of this course, on the server, and the record
// of that is still here. It is not a certification, a qualification or an
// accreditation, and nothing on the certificate or its page may imply one.
const CertificateSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true, ref: "User" },
    courseSlug: { type: String, required: true, trim: true, lowercase: true, index: true },
    courseTitle: { type: String, required: true, trim: true },
    recipientName: { type: String, required: true, trim: true },
    lessonsChecked: { type: Number, required: true, min: 0 },
    // Which revision of the course this certificate attests to. Without it a
    // certificate issued today would quietly claim the course as it exists later.
    contentVersion: { type: String, default: "" },
    issuedAt: { type: Date, required: true, default: Date.now, index: true },
    revokedAt: { type: Date, default: null },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
    collection: "certificates",
  }
);

// One certificate per learner per course.
CertificateSchema.index({ userId: 1, courseSlug: 1 }, { unique: true });

export const newCertificateCode = () => crypto.randomBytes(9).toString("base64url");

export const Certificate =
  mongoose.models.Certificate || mongoose.model("Certificate", CertificateSchema);
export default Certificate;

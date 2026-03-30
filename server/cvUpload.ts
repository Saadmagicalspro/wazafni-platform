/**
 * CV Upload Handler
 * - Accepts PDF/DOCX via multipart/form-data (max 10MB)
 * - Extracts text using pdf-parse
 * - Uploads original file to S3 via storagePut
 * - Returns { fileUrl, fileKey, extractedText } for LLM analysis
 */
import multer from "multer";
import type { Request, Response, Express } from "express";
import { storagePut } from "./storage";

// ─── Multer config (memory storage, 10MB limit) ───────────────────────────────
export const cvUploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF and Word documents are allowed"));
    }
  },
}).single("cv");

// ─── Extract text from PDF buffer ─────────────────────────────────────────────
async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pdfModule = await import("pdf-parse") as any;
    const pdfParse = pdfModule.default ?? pdfModule;
    const data = await pdfParse(buffer);
    return data.text?.trim() || "";
  } catch (e) {
    console.error("[CV] PDF parse error:", e);
    return "";
  }
}

// ─── Extract text from DOCX (basic XML extraction) ───────────────────────────
function extractTextFromDocx(buffer: Buffer): string {
  try {
    const content = buffer.toString("latin1").slice(0, 500000);
    const matches = content.match(/<w:t[^>]*>([^<]+)<\/w:t>/g) || [];
    return matches
      .map((m) => m.replace(/<[^>]+>/g, ""))
      .join(" ")
      .trim();
  } catch {
    return "";
  }
}

// ─── Register CV upload route ─────────────────────────────────────────────────
export function registerCvUploadRoute(app: Express) {
  app.post("/api/cv/upload", (req: Request, res: Response) => {
    cvUploadMiddleware(req, res, async (err) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }

      const file = (req as any).file as Express.Multer.File | undefined;
      if (!file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      try {
        // 1. Upload to S3
        const randomSuffix = Math.random().toString(36).slice(2, 8);
        const ext = file.originalname.split(".").pop() || "pdf";
        const fileKey = `cv-uploads/${Date.now()}-${randomSuffix}.${ext}`;
        const { url: fileUrl } = await storagePut(
          fileKey,
          file.buffer,
          file.mimetype
        );

        // 2. Extract text
        let extractedText = "";
        if (file.mimetype === "application/pdf") {
          extractedText = await extractTextFromPdf(file.buffer);
        } else {
          extractedText = extractTextFromDocx(file.buffer);
        }

        // 3. Return result
        return res.json({
          success: true,
          fileUrl,
          fileKey,
          fileName: file.originalname,
          fileSize: file.size,
          mimeType: file.mimetype,
          extractedText: extractedText.slice(0, 8000), // limit for LLM
          textLength: extractedText.length,
        });
      } catch (uploadErr: any) {
        console.error("[CV Upload] Error:", uploadErr);
        return res.status(500).json({ error: "Upload failed: " + uploadErr.message });
      }
    });
  });
}

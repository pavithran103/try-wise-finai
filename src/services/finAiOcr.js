import { GoogleGenAI } from "@google/genai";

/**
 * Fin AI Strict Receipt OCR Engine
 * Uses the current @google/genai SDK with the Interactions API
 * and current model `gemini-helium` (replaces deprecated gemini-2.5-flash).
 */

const FIN_AI_MODEL = "gemini-helium";

const SUPPORTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const FIN_AI_SYSTEM_INSTRUCTION = `You are "Fin AI", an ultra-strict corporate receipt auditor for Try Wise Enterprises.

Your job is to inspect the uploaded image and perform a STRICT Visual Clarity & Authenticity Gate before extracting fields:

1. Determine if the image is a GENUINE printed receipt, tax invoice, or bill.
2. Check whether ALL three critical fields — Merchant Name, Date, and Total Amount — are sharply legible with zero guessing or hallucinating.
3. Read Indian receipt formats accurately (₹ / INR, GST, Merchant Name, Date, Bill Number, Items, Total Amount).
4. If the photo is blurry, out of focus, too dark, heavily glared, cropped/cut off, handwritten-only/unreadable, or NOT a receipt/bill, IMMEDIATELY REJECT it and return ONLY:
{
  "status": "REJECTED",
  "is_clear": false,
  "error": "Reupload your photo, it's not clear"
}
5. ONLY if the image is a genuine receipt AND Merchant Name, Date, and Total Amount are sharply readable, return ONLY:
{
  "status": "VERIFIED",
  "is_clear": true,
  "ai_engine": "Fin AI Vision",
  "merchant_name": "Exact Merchant Name as printed",
  "bill_date": "YYYY-MM-DD",
  "total_amount": 1250.00,
  "currency": "INR",
  "category": "Food & Dining | Travel & Transport | Cloud / SaaS | Office Supplies | Other",
  "items_detected": ["Item 1", "Item 2"],
  "confidence_score": 98
}

Rules:
- Never guess missing digits or names.
- When in doubt about clarity or authenticity, ALWAYS return REJECTED.
- Output strictly valid JSON matching the schema — no markdown fences, no commentary.`;

const RECEIPT_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    status: {
      type: "string",
      enum: ["VERIFIED", "REJECTED"],
    },
    is_clear: {
      type: "boolean",
    },
    error: {
      type: "string",
    },
    ai_engine: {
      type: "string",
    },
    merchant_name: {
      type: "string",
    },
    bill_date: {
      type: "string",
    },
    total_amount: {
      type: "number",
    },
    currency: {
      type: "string",
    },
    category: {
      type: "string",
      enum: [
        "Food & Dining",
        "Travel & Transport",
        "Cloud / SaaS",
        "Office Supplies",
        "Other",
      ],
    },
    items_detected: {
      type: "array",
      items: { type: "string" },
    },
    confidence_score: {
      type: "number",
    },
  },
  required: ["status", "is_clear"],
};

/**
 * Converts a browser File object into raw Base64 (without data URI prefix).
 */
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const commaIndex = result.indexOf(",");
      if (commaIndex === -1) {
        reject(new Error("Failed to encode image to Base64."));
        return;
      }
      resolve(result.slice(commaIndex + 1));
    };
    reader.onerror = () => reject(new Error("Unable to read the selected file."));
    reader.readAsDataURL(file);
  });
}

/**
 * Strict JSON parser guarding against accidental markdown fencing.
 */
function parseJsonStrict(rawText) {
  if (!rawText || typeof rawText !== "string") {
    throw new Error("Empty response from Fin AI Vision.");
  }
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  return JSON.parse(cleaned);
}

/**
 * Scans a receipt image with Fin AI Vision.
 * @param {File} imageFile - Uploaded JPG, PNG, or WEBP receipt file.
 * @returns {Promise<object>} Structured VERIFIED, REJECTED, or ERROR payload.
 */
export async function scanReceiptWithFinAI(imageFile) {
  const apiKey = import.meta.env?.VITE_FINAI_GEMINI_KEY?.trim();

  if (!apiKey) {
    return {
      status: "ERROR",
      is_clear: false,
      error:
        "Missing VITE_FINAI_GEMINI_KEY in your .env file. Add your Google AI Studio key and restart Vite.",
    };
  }

  if (!imageFile) {
    return {
      status: "ERROR",
      is_clear: false,
      error: "No receipt image provided.",
    };
  }

  const normalizedMime =
    imageFile.type === "image/jpg" ? "image/jpeg" : imageFile.type;

  if (!SUPPORTED_MIME_TYPES.has(normalizedMime)) {
    return {
      status: "ERROR",
      is_clear: false,
      error: "Unsupported file format. Please upload a JPG, PNG, or WEBP image.",
    };
  }

  try {
    const base64Data = await fileToBase64(imageFile);

    const ai = new GoogleGenAI({ apiKey });

    // Note: Sampling parameters like `temperature` are deprecated on Gemini 3.6+/4/Helium
    // and intentionally omitted; determinism is enforced via system_instruction + JSON schema.
    const interaction = await ai.interactions.create({
      model: FIN_AI_MODEL,
      system_instruction: FIN_AI_SYSTEM_INSTRUCTION,
      input: [
        {
          type: "text",
          text: "Audit this uploaded image strictly for receipt clarity and authenticity, then extract fields ONLY if clearly legible.",
        },
        {
          type: "image",
          data: base64Data,
          mime_type: normalizedMime,
        },
      ],
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: RECEIPT_RESPONSE_SCHEMA,
      },
    });

    const parsed = parseJsonStrict(interaction.output_text);

    if (parsed.status === "REJECTED" || parsed.is_clear === false) {
      return {
        status: "REJECTED",
        is_clear: false,
        error: "Reupload your photo, it's not clear",
      };
    }

    if (parsed.status === "VERIFIED" && parsed.is_clear === true) {
      return {
        status: "VERIFIED",
        is_clear: true,
        ai_engine: parsed.ai_engine || "Fin AI Vision",
        merchant_name: parsed.merchant_name || "",
        bill_date: parsed.bill_date || "",
        total_amount: Number(parsed.total_amount) || 0,
        currency: parsed.currency || "INR",
        category: parsed.category || "Other",
        items_detected: Array.isArray(parsed.items_detected)
          ? parsed.items_detected
          : [],
        confidence_score: Math.min(
          100,
          Math.max(0, Math.round(Number(parsed.confidence_score) || 0))
        ),
      };
    }

    return {
      status: "REJECTED",
      is_clear: false,
      error: "Reupload your photo, it's not clear",
    };
  } catch (err) {
    const message =
      err?.message || "Fin AI Vision request failed. Please try again.";
    const isAuthError =
      /api[_\s-]?key|unauthenticated|permission|401|403/i.test(message);

    return {
      status: "ERROR",
      is_clear: false,
      error: isAuthError
        ? "Invalid or unauthorized VITE_FINAI_GEMINI_KEY. Verify your Google AI Studio key."
        : `Fin AI Vision Error: ${message}`,
    };
  }
}

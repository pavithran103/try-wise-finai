import React, { useRef, useState } from "react";
import { scanReceiptWithFinAI } from "../services/finAiOcr";

const CATEGORIES = [
  "Food & Dining",
  "Travel & Transport",
  "Cloud / SaaS",
  "Office Supplies",
  "Other",
];

const PROJECTS = [
  "Project Apollo",
  "Project Orion",
  "Project Titan",
  "Client Operations",
];

const EMPTY_FORM = {
  merchant: "",
  billDate: "",
  totalAmount: "",
  category: "Food & Dining",
  project: "Project Apollo",
  notes: "",
};

/**
 * Try Wise | FinAI — Strict Receipt OCR Page Component
 * Styled to match @trywise_dark_gold_saas (#0E0F12, #17191E, #D4AF37, #E5C158, emerald verified).
 */
export default function ScanReceipt({ onSubmitClaim }) {
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileMeta, setFileMeta] = useState(null);

  // "idle" | "scanning" | "verified" | "rejected" | "error"
  const [scanState, setScanState] = useState("idle");
  const [confidence, setConfidence] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitNotice, setSubmitNotice] = useState("");

  function clearAll() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setFileMeta(null);
    setScanState("idle");
    setConfidence(null);
    setErrorMsg("");
    setSubmitNotice("");
    setForm(EMPTY_FORM);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  }

  async function processFile(file) {
    if (!file) return;

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const objectUrl = URL.createObjectURL(file);

    setPreviewUrl(objectUrl);
    setFileMeta({
      name: file.name,
      sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
    });
    setScanState("scanning");
    setConfidence(null);
    setErrorMsg("");
    setSubmitNotice("");
    setForm(EMPTY_FORM);

    const result = await scanReceiptWithFinAI(file);

    if (result.status === "VERIFIED" && result.is_clear === true) {
      setScanState("verified");
      setConfidence(result.confidence_score);
      setForm((prev) => ({
        ...prev,
        merchant: result.merchant_name || "",
        billDate: result.bill_date || "",
        totalAmount: result.total_amount
          ? Number(result.total_amount).toFixed(2)
          : "",
        category: CATEGORIES.includes(result.category)
          ? result.category
          : "Other",
        notes: Array.isArray(result.items_detected)
          ? result.items_detected.join(", ")
          : "",
      }));
      return;
    }

    if (result.status === "REJECTED" || !result.is_clear) {
      setScanState(result.status === "ERROR" ? "error" : "rejected");
      setErrorMsg(
        result.error || "Reupload your photo, it's not clear"
      );
      setForm(EMPTY_FORM);
      return;
    }

    setScanState("error");
    setErrorMsg(result.error || "Unable to verify receipt. Please try again.");
    setForm(EMPTY_FORM);
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) processFile(file);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (scanState !== "verified") return;

    const payload = {
      merchant_name: form.merchant.trim(),
      bill_date: form.billDate.trim(),
      total_amount: Number(form.totalAmount) || 0,
      currency: "INR",
      category: form.category,
      project: form.project,
      notes: form.notes.trim(),
      confidence_score: confidence,
      ai_engine: "Fin AI Vision",
      submitted_at: new Date().toISOString(),
    };

    if (typeof onSubmitClaim === "function") {
      onSubmitClaim(payload);
    }

    setSubmitNotice(
      `Claim submitted: ${payload.merchant_name} (₹${payload.total_amount.toFixed(
        2
      )}) under ${payload.project}.`
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.grid}>
        {/* LEFT COLUMN: Upload / Capture Receipt */}
        <section style={styles.card}>
          <div>
            <h2 style={styles.cardTitle}>Upload / Capture Receipt</h2>
            <p style={styles.cardSub}>
              Upload a sharp receipt image for Fin AI strict clarity audit &amp; OCR
            </p>
          </div>

          <div
            onDragEnter={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setIsDragging(false);
            }}
            onDrop={handleDrop}
            style={{
              ...styles.dropZone,
              borderColor: isDragging ? "#E5C158" : "rgba(212, 175, 55, 0.55)",
              background: isDragging
                ? "rgba(212, 175, 55, 0.14)"
                : "rgba(212, 175, 55, 0.06)",
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={(e) => processFile(e.target.files?.[0])}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              hidden
              onChange={(e) => processFile(e.target.files?.[0])}
            />

            <p style={styles.dropHint}>
              Drag &amp; drop receipt image (JPG, PNG, WEBP)
            </p>

            <div style={styles.btnRow}>
              <button
                type="button"
                style={styles.goldBtn}
                onClick={() => cameraInputRef.current?.click()}
              >
                Take Photo
              </button>
              <button
                type="button"
                style={styles.outlineBtn}
                onClick={() => fileInputRef.current?.click()}
              >
                Browse Files
              </button>
            </div>
          </div>

          {/* Preview Box */}
          <div style={styles.previewBox}>
            <div style={styles.previewHead}>
              <span style={styles.previewTitle}>Receipt Preview</span>
              {scanState === "verified" && (
                <span style={styles.verifiedBadge}>
                  Fin AI Verified &bull; {confidence}% Confidence
                </span>
              )}
              {(scanState === "rejected" || scanState === "error") && (
                <span style={styles.rejectedBadge}>Audit Rejected</span>
              )}
              {scanState === "idle" && (
                <span style={styles.idleBadge}>Awaiting Receipt</span>
              )}
            </div>

            <div style={styles.previewStage}>
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Uploaded receipt preview"
                  style={styles.previewImg}
                />
              ) : (
                <p style={styles.emptyText}>
                  No receipt uploaded yet. Upload a clear bill to begin.
                </p>
              )}

              {scanState === "scanning" && (
                <div style={styles.spinnerOverlay}>
                  <div style={styles.spinner} />
                  <p style={styles.spinnerText}>
                    Fin AI is verifying receipt clarity &amp; reading characters...
                  </p>
                </div>
              )}
            </div>

            {fileMeta && (
              <p style={styles.fileCaption}>
                {fileMeta.name} &bull; {fileMeta.sizeLabel}
              </p>
            )}

            {(scanState === "rejected" || scanState === "error") && (
              <div style={styles.alertBanner} role="alert">
                <span>{errorMsg}</span>
                <button
                  type="button"
                  style={styles.retakeBtn}
                  onClick={clearAll}
                >
                  Clear / Retake
                </button>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: AI Extracted Details */}
        <section style={styles.card}>
          <div>
            <h2 style={styles.cardTitle}>AI Extracted Details</h2>
            <p style={styles.cardSub}>
              Review and edit fields extracted by Fin AI Vision
            </p>
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Merchant / Vendor</label>
              <input
                style={styles.input}
                value={form.merchant}
                placeholder="Extracted automatically after verification"
                onChange={(e) =>
                  setForm((f) => ({ ...f, merchant: e.target.value }))
                }
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Date</label>
              <input
                style={styles.input}
                value={form.billDate}
                placeholder="YYYY-MM-DD"
                onChange={(e) =>
                  setForm((f) => ({ ...f, billDate: e.target.value }))
                }
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Total Amount (₹)</label>
              <input
                style={styles.input}
                value={form.totalAmount}
                placeholder="0.00"
                onChange={(e) =>
                  setForm((f) => ({ ...f, totalAmount: e.target.value }))
                }
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Auto-Category</label>
              <div style={styles.selectWrap}>
                <select
                  style={{ ...styles.input, paddingRight: 104 }}
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, category: e.target.value }))
                  }
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {scanState === "verified" && (
                  <span style={styles.aiMatchBadge}>AI Match</span>
                )}
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Project / Cost Center</label>
              <select
                style={styles.input}
                value={form.project}
                onChange={(e) =>
                  setForm((f) => ({ ...f, project: e.target.value }))
                }
              >
                {PROJECTS.map((proj) => (
                  <option key={proj} value={proj}>
                    {proj}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Notes / Items Detected</label>
              <input
                style={styles.input}
                value={form.notes}
                placeholder="Detected line items will appear here"
                onChange={(e) =>
                  setForm((f) => ({ ...f, notes: e.target.value }))
                }
              />
            </div>

            {submitNotice && (
              <div style={styles.successNotice}>{submitNotice}</div>
            )}

            <div style={styles.formActions}>
              <button
                type="button"
                style={styles.outlineBtn}
                onClick={clearAll}
              >
                Clear / Retake
              </button>
              <button
                type="submit"
                disabled={scanState !== "verified"}
                style={{
                  ...styles.goldBtn,
                  opacity: scanState === "verified" ? 1 : 0.45,
                  cursor: scanState === "verified" ? "pointer" : "not-allowed",
                }}
              >
                Submit Claim &rarr;
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100%",
    background: "#0E0F12",
    color: "#F5F2EA",
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
    padding: 20,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
    gap: 16,
  },
  card: {
    background: "#17191E",
    border: "1px solid rgba(212, 175, 55, 0.25)",
    borderRadius: 12,
    padding: 20,
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  cardTitle: {
    margin: 0,
    fontSize: 17,
    fontWeight: 700,
    color: "#FFFFFF",
  },
  cardSub: {
    margin: "4px 0 0",
    fontSize: 12,
    color: "#9E998E",
  },
  dropZone: {
    border: "1.5px dashed rgba(212, 175, 55, 0.55)",
    borderRadius: 10,
    padding: "24px 16px",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
  },
  dropHint: {
    margin: 0,
    fontSize: 12.5,
    color: "#DFD8C8",
  },
  btnRow: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  goldBtn: {
    height: 36,
    padding: "0 16px",
    borderRadius: 7,
    border: "1px solid rgba(229, 193, 88, 0.7)",
    background: "linear-gradient(90deg, #D4AF37, #E5C158)",
    color: "#15120A",
    fontWeight: 700,
    fontSize: 12.5,
    cursor: "pointer",
  },
  outlineBtn: {
    height: 36,
    padding: "0 15px",
    borderRadius: 7,
    border: "1px solid rgba(212, 175, 55, 0.45)",
    background: "rgba(212, 175, 55, 0.08)",
    color: "#E5C158",
    fontWeight: 600,
    fontSize: 12.5,
    cursor: "pointer",
  },
  previewBox: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: 10,
    background: "#121418",
    border: "1px solid rgba(212, 175, 55, 0.18)",
    borderRadius: 10,
    padding: 14,
  },
  previewHead: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  previewTitle: {
    fontSize: 13,
    fontWeight: 600,
  },
  verifiedBadge: {
    fontSize: 10.5,
    fontWeight: 600,
    color: "#5EE292",
    background: "rgba(34, 138, 78, 0.22)",
    border: "1px solid rgba(56, 201, 118, 0.44)",
    padding: "3px 10px",
    borderRadius: 999,
  },
  rejectedBadge: {
    fontSize: 10.5,
    fontWeight: 600,
    color: "#FF9B85",
    background: "rgba(188, 52, 42, 0.24)",
    border: "1px solid rgba(241, 91, 91, 0.48)",
    padding: "3px 10px",
    borderRadius: 999,
  },
  idleBadge: {
    fontSize: 10.5,
    color: "#ABA69A",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    padding: "3px 10px",
    borderRadius: 999,
  },
  previewStage: {
    position: "relative",
    flex: 1,
    minHeight: 210,
    borderRadius: 8,
    background: "#0E0F12",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    overflow: "hidden",
  },
  previewImg: {
    maxWidth: "100%",
    maxHeight: 260,
    borderRadius: 6,
    objectFit: "contain",
    border: "1px solid rgba(212, 175, 55, 0.4)",
  },
  emptyText: {
    fontSize: 12,
    color: "#7E7A71",
    textAlign: "center",
  },
  spinnerOverlay: {
    position: "absolute",
    inset: 0,
    background: "rgba(14, 15, 18, 0.86)",
    backdropFilter: "blur(4px)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 16,
    textAlign: "center",
  },
  spinner: {
    width: 34,
    height: 34,
    borderRadius: "50%",
    border: "3px solid rgba(212, 175, 55, 0.22)",
    borderTopColor: "#E5C158",
    animation: "spin 0.85s linear infinite",
  },
  spinnerText: {
    margin: 0,
    fontSize: 12.5,
    fontWeight: 500,
    color: "#E5C158",
  },
  fileCaption: {
    margin: 0,
    fontSize: 11,
    color: "#9E998E",
    textAlign: "center",
  },
  alertBanner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    padding: "10px 12px",
    borderRadius: 8,
    background: "rgba(155, 42, 34, 0.24)",
    border: "1px solid rgba(241, 91, 91, 0.5)",
    color: "#FFB4A2",
    fontSize: 12,
    fontWeight: 600,
  },
  retakeBtn: {
    padding: "5px 10px",
    borderRadius: 6,
    border: "1px solid rgba(229, 193, 88, 0.5)",
    background: "rgba(212, 175, 55, 0.14)",
    color: "#E5C158",
    fontSize: 11,
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    flex: 1,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
  },
  label: {
    fontSize: 12,
    color: "#DFD9CC",
    fontWeight: 500,
  },
  input: {
    width: "100%",
    height: 39,
    padding: "0 12px",
    borderRadius: 7,
    border: "1px solid rgba(255, 245, 220, 0.12)",
    background: "#0E0F12",
    color: "#F5F2EA",
    fontSize: 12.5,
    outline: "none",
    boxSizing: "border-box",
  },
  selectWrap: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  aiMatchBadge: {
    position: "absolute",
    right: 30,
    padding: "2px 8px",
    borderRadius: 999,
    fontSize: 10,
    fontWeight: 600,
    color: "#5EE292",
    background: "rgba(34, 138, 78, 0.24)",
    border: "1px solid rgba(56, 201, 118, 0.44)",
    pointerEvents: "none",
  },
  successNotice: {
    padding: "9px 12px",
    borderRadius: 7,
    background: "rgba(34, 138, 78, 0.2)",
    border: "1px solid rgba(56, 201, 118, 0.42)",
    color: "#76EA9E",
    fontSize: 12,
  },
  formActions: {
    marginTop: "auto",
    paddingTop: 10,
    display: "flex",
    justifyContent: "flex-end",
    gap: 10,
  },
};

(() => {
  const SESSION_KEY = "finai_gemini_api_key";
  const CLAIMS_KEY = "trywise_submitted_ocr_claims";
  const FIN_AI_MODEL = "gemini-helium"; // Replaces deprecated gemini-2.5-flash

  const SUPPORTED_MIMES = new Set([
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
  ]);

  const SYSTEM_INSTRUCTION = `You are "Fin AI", an ultra-strict corporate receipt auditor for Try Wise Enterprises.

1. Verify if the image is a GENUINE printed receipt, tax invoice, or bill.
2. Check if Merchant Name, Date, and Total Amount are ALL sharply legible with zero guessing or hallucinating.
3. Read Indian receipt formats accurately (₹ / INR, GST, Merchant Name, Date, Bill Number, Items, Total Amount).
4. If the photo is blurry, out of focus, too dark, cropped, or NOT a receipt/bill, immediately reject it and return ONLY:
{
  "status": "REJECTED",
  "is_clear": false,
  "error": "Reupload your photo, it's not clear"
}
5. Only if all key characters are clearly readable, return ONLY:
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
}`;

  const RESPONSE_SCHEMA = {
    type: "object",
    properties: {
      status: { type: "string", enum: ["VERIFIED", "REJECTED"] },
      is_clear: { type: "boolean" },
      error: { type: "string" },
      ai_engine: { type: "string" },
      merchant_name: { type: "string" },
      bill_date: { type: "string" },
      total_amount: { type: "number" },
      currency: { type: "string" },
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
      items_detected: { type: "array", items: { type: "string" } },
      confidence_score: { type: "number" },
    },
    required: ["status", "is_clear"],
  };

  const dropZone = document.getElementById("dropZone");
  const fileInput = document.getElementById("receiptFileInput");
  const emptyPreviewState = document.getElementById("emptyPreviewState");
  const uploadedPreviewImg = document.getElementById("uploadedPreviewImg");
  const ocrSpinnerOverlay = document.getElementById("ocrSpinnerOverlay");
  const ocrAlertBanner = document.getElementById("ocrAlertBanner");
  const ocrAlertText = document.getElementById("ocrAlertText");
  const previewFileCaption = document.getElementById("previewFileCaption");
  const ocrConfidencePill = document.getElementById("ocrConfidencePill");
  const aiMatchBadge = document.getElementById("aiMatchBadge");
  const apiKeyBtn = document.getElementById("apiKeyBtn");
  const apiKeyStatusLabel = document.getElementById("apiKeyStatusLabel");

  const extMerchant = document.getElementById("extMerchant");
  const extDate = document.getElementById("extDate");
  const extAmount = document.getElementById("extAmount");
  const extCategory = document.getElementById("extCategory");
  const extProject = document.getElementById("extProject");
  const extNotes = document.getElementById("extNotes");
  const submitClaimBtn = document.getElementById("submitClaimBtn");
  const toast = document.getElementById("toast");

  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalPrimaryBtn = document.getElementById("modalPrimaryBtn");
  const modalSecondaryBtn = document.getElementById("modalSecondaryBtn");

  let modalPrimaryHandler = null;
  let modalSecondaryHandler = null;
  let toastTimer = null;
  let currentVerified = false;
  let currentConfidence = 0;

  function showToast(msg) {
    clearTimeout(toastTimer);
    toast.textContent = msg;
    toast.classList.remove("hidden");
    toastTimer = setTimeout(() => toast.classList.add("hidden"), 3400);
  }

  function openModal(title, html, { primaryText = "OK", secondaryText = null, onPrimary = null, onSecondary = null } = {}) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalPrimaryBtn.textContent = primaryText;
    if (secondaryText) {
      modalSecondaryBtn.textContent = secondaryText;
      modalSecondaryBtn.classList.remove("hidden");
    } else {
      modalSecondaryBtn.classList.add("hidden");
    }
    modalPrimaryHandler = onPrimary;
    modalSecondaryHandler = onSecondary;
    modalBackdrop.classList.remove("hidden");
  }

  function closeModal() {
    modalBackdrop.classList.add("hidden");
    modalPrimaryHandler = null;
    modalSecondaryHandler = null;
  }

  modalCloseBtn.addEventListener("click", closeModal);
  modalSecondaryBtn.addEventListener("click", () => {
    const fn = modalSecondaryHandler;
    closeModal();
    if (typeof fn === "function") fn();
  });
  modalPrimaryBtn.addEventListener("click", () => {
    if (typeof modalPrimaryHandler === "function") {
      if (modalPrimaryHandler() === false) return;
    }
    closeModal();
  });
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  function getApiKey() {
    try {
      return (sessionStorage.getItem(SESSION_KEY) || "").trim();
    } catch {
      return "";
    }
  }

  function refreshApiKeyBadge() {
    const hasKey = Boolean(getApiKey());
    apiKeyBtn.classList.toggle("is-configured", hasKey);
    apiKeyStatusLabel.textContent = hasKey ? "API Key Ready" : "Set API Key";
  }

  function promptApiKey(onSaved) {
    const existing = getApiKey();
    openModal(
      "Configure Fin AI API Key",
      `<div class="modal-form">
        <p style="font-size:12px;color:#b4afa3;line-height:1.5;margin-bottom:4px;">
          Enter your Google AI Studio key for live <strong>${FIN_AI_MODEL}</strong> Vision OCR. Stored only in this browser tab's <code>sessionStorage</code> (never hardcoded).
        </p>
        <div class="modal-field">
          <label for="geminiKeyInput">VITE_FINAI_GEMINI_KEY</label>
          <input id="geminiKeyInput" type="password" value="${existing}" placeholder="AIza..." autocomplete="off" />
        </div>
      </div>`,
      {
        primaryText: "Save Key",
        secondaryText: existing ? "Clear Key" : "Cancel",
        onSecondary: existing
          ? () => {
              try {
                sessionStorage.removeItem(SESSION_KEY);
              } catch {}
              refreshApiKeyBadge();
              showToast("Cleared Fin AI API key from this session.");
            }
          : null,
        onPrimary: () => {
          const val = document.getElementById("geminiKeyInput").value.trim();
          if (!val) {
            showToast("Please enter a valid Google AI Studio API key.");
            return false;
          }
          try {
            sessionStorage.setItem(SESSION_KEY, val);
          } catch {}
          refreshApiKeyBadge();
          showToast("Fin AI API key saved for this session.");
          if (typeof onSaved === "function") onSaved();
        },
      }
    );
  }

  apiKeyBtn.addEventListener("click", () => promptApiKey());

  function clearFormFields() {
    extMerchant.value = "";
    extDate.value = "";
    extAmount.value = "";
    extCategory.value = "Food & Dining";
    extNotes.value = "";
    aiMatchBadge.classList.add("hidden");
    submitClaimBtn.disabled = true;
    currentVerified = false;
    currentConfidence = 0;
  }

  function clearAll() {
    fileInput.value = "";
    uploadedPreviewImg.classList.add("hidden");
    uploadedPreviewImg.removeAttribute("src");
    emptyPreviewState.classList.remove("hidden");
    ocrSpinnerOverlay.classList.add("hidden");
    ocrAlertBanner.classList.add("hidden");
    previewFileCaption.textContent = "Supported: JPG, PNG, WEBP";
    ocrConfidencePill.className = "ocr-idle-pill";
    ocrConfidencePill.textContent = "Awaiting Receipt";
    clearFormFields();
  }

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const str = String(reader.result || "");
        const idx = str.indexOf(",");
        if (idx === -1) return reject(new Error("Failed to encode image."));
        resolve(str.slice(idx + 1));
      };
      reader.onerror = () => reject(new Error("Failed to read file."));
      reader.readAsDataURL(file);
    });
  }

  async function scanWithGemini(file) {
    const apiKey = getApiKey();
    if (!apiKey) {
      return {
        status: "ERROR",
        is_clear: false,
        error: "Missing API key. Click 'Set API Key' to enter your Google AI Studio key.",
      };
    }

    const mimeType = file.type === "image/jpg" ? "image/jpeg" : file.type;
    if (!SUPPORTED_MIMES.has(mimeType)) {
      return {
        status: "ERROR",
        is_clear: false,
        error: "Unsupported file format. Please upload JPG, PNG, or WEBP.",
      };
    }

    try {
      const base64Data = await fileToBase64(file);

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/interactions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            model: FIN_AI_MODEL,
            system_instruction: SYSTEM_INSTRUCTION,
            input: [
              {
                type: "text",
                text: "Audit this receipt image strictly for clarity and authenticity, then return JSON only.",
              },
              {
                type: "image",
                data: base64Data,
                mime_type: mimeType,
              },
            ],
            response_format: {
              type: "text",
              mime_type: "application/json",
              schema: RESPONSE_SCHEMA,
            },
          }),
        }
      );

      if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        if (response.status === 401 || response.status === 403) {
          return {
            status: "ERROR",
            is_clear: false,
            error: "Invalid or unauthorized API key. Please check your Google AI Studio key.",
          };
        }
        return {
          status: "ERROR",
          is_clear: false,
          error: `Fin AI Vision API error (${response.status}): ${errBody.slice(0, 140)}`,
        };
      }

      const data = await response.json();
      const rawText = extractOutputText(data);
      const cleaned = rawText
        .trim()
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/, "")
        .trim();
      const parsed = JSON.parse(cleaned);

      if (parsed.status === "REJECTED" || parsed.is_clear === false) {
        return {
          status: "REJECTED",
          is_clear: false,
          error: "Reupload your photo, it's not clear",
        };
      }

      if (parsed.status === "VERIFIED" && parsed.is_clear === true) {
        return parsed;
      }

      return {
        status: "REJECTED",
        is_clear: false,
        error: "Reupload your photo, it's not clear",
      };
    } catch (err) {
      return {
        status: "ERROR",
        is_clear: false,
        error: `Fin AI Vision Error: ${err?.message || "Request failed."}`,
      };
    }
  }

  function extractOutputText(payload) {
    if (typeof payload?.output_text === "string") return payload.output_text;
    const steps = Array.isArray(payload?.steps) ? payload.steps : [];
    for (let i = steps.length - 1; i >= 0; i--) {
      const step = steps[i];
      if (step?.type === "model_output" && Array.isArray(step.content)) {
        const texts = step.content
          .filter((c) => c?.type === "text" && typeof c.text === "string")
          .map((c) => c.text);
        if (texts.length) return texts.join("");
      }
    }
    throw new Error("Empty model output from Fin AI Vision.");
  }

  function formatKB(bytes) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  async function handleFile(file) {
    if (!file) return;

    clearFormFields();
    ocrAlertBanner.classList.add("hidden");
    previewFileCaption.textContent = `${file.name} • ${formatKB(file.size)}`;

    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        emptyPreviewState.classList.add("hidden");
        uploadedPreviewImg.src = reader.result;
        uploadedPreviewImg.classList.remove("hidden");
      };
      reader.readAsDataURL(file);
    }

    if (!getApiKey()) {
      ocrConfidencePill.className = "ocr-rejected-pill";
      ocrConfidencePill.textContent = "API Key Required";
      ocrAlertText.textContent = "Set your Google AI Studio key to run live Fin AI OCR.";
      ocrAlertBanner.classList.remove("hidden");
      promptApiKey(() => handleFile(file));
      return;
    }

    ocrSpinnerOverlay.classList.remove("hidden");
    ocrConfidencePill.className = "ocr-idle-pill";
    ocrConfidencePill.textContent = "Auditing Receipt...";

    const result = await scanWithGemini(file);
    ocrSpinnerOverlay.classList.add("hidden");

    if (result.status === "VERIFIED" && result.is_clear === true) {
      const conf = Math.min(100, Math.max(0, Math.round(Number(result.confidence_score) || 0)));
      currentVerified = true;
      currentConfidence = conf;

      ocrConfidencePill.className = "ocr-ready-pill";
      ocrConfidencePill.textContent = `Fin AI Verified • ${conf}% Confidence`;

      extMerchant.value = result.merchant_name || "";
      extDate.value = result.bill_date || "";
      extAmount.value = result.total_amount
        ? Number(result.total_amount).toFixed(2)
        : "";
      const validCategories = Array.from(extCategory.options).map((o) => o.value);
      extCategory.value = validCategories.includes(result.category)
        ? result.category
        : "Other";
      extNotes.value = Array.isArray(result.items_detected)
        ? result.items_detected.join(", ")
        : "";

      aiMatchBadge.textContent = "AI Match";
      aiMatchBadge.classList.remove("hidden");
      submitClaimBtn.disabled = false;
      showToast(`Fin AI verified receipt (${conf}% confidence).`);
      return;
    }

    // Strict Rejection or Error State — NEVER auto-fill right form
    clearFormFields();
    ocrConfidencePill.className = "ocr-rejected-pill";
    ocrConfidencePill.textContent = result.status === "ERROR" ? "OCR Error" : "Audit Rejected";
    ocrAlertText.textContent = result.error || "Reupload your photo, it's not clear";
    ocrAlertBanner.classList.remove("hidden");
  }

  document.getElementById("browseFilesBtn").addEventListener("click", () => {
    fileInput.removeAttribute("capture");
    fileInput.click();
  });

  document.getElementById("takePhotoBtn").addEventListener("click", () => {
    fileInput.setAttribute("capture", "environment");
    fileInput.click();
  });

  fileInput.addEventListener("change", (e) => handleFile(e.target.files?.[0]));

  ["dragenter", "dragover"].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropZone.classList.add("is-dragover");
    });
  });
  ["dragleave", "drop"].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropZone.classList.remove("is-dragover");
    });
  });
  dropZone.addEventListener("drop", (e) => handleFile(e.dataTransfer?.files?.[0]));

  document.getElementById("clearRetakeBtn").addEventListener("click", clearAll);
  document.getElementById("bannerRetakeBtn").addEventListener("click", clearAll);

  // Submit verified claim
  document.getElementById("ocrClaimForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!currentVerified) return;

    const merchant = extMerchant.value.trim();
    const amount = Number(extAmount.value.replace(/[^0-9.]/g, "")) || 0;
    if (!merchant || amount <= 0) {
      showToast("Please verify merchant name and total amount.");
      return;
    }

    const claim = {
      id: `ocr-${Date.now()}`,
      merchant_name: merchant,
      bill_date: extDate.value.trim(),
      total_amount: amount,
      currency: "INR",
      category: extCategory.value,
      project: extProject.value,
      notes: extNotes.value.trim(),
      confidence_score: currentConfidence,
      ai_engine: "Fin AI Vision",
      submitted_at: new Date().toISOString(),
    };

    try {
      const existing = JSON.parse(localStorage.getItem(CLAIMS_KEY) || "[]");
      existing.unshift(claim);
      localStorage.setItem(CLAIMS_KEY, JSON.stringify(existing));
    } catch {}

    openModal(
      "Claim Submitted!",
      `<p style="font-size:12.5px;color:#c8c1b4;line-height:1.55;">
        Verified claim for <strong>${merchant}</strong> (<strong>₹${amount.toFixed(2)}</strong>) under <strong>${claim.project}</strong> saved with <strong>${currentConfidence}%</strong> Fin AI confidence.
      </p>`,
      {
        primaryText: "Back to Dashboard",
        secondaryText: "Scan Another",
        onPrimary: () => {
          window.location.href = "employee-dashboard.html";
        },
      }
    );
  });

  // Sidebar Navigation (unchanged)
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.nav;
      if (target === "Dashboard") {
        window.location.href = "employee-dashboard.html";
        return;
      }
      if (target === "Pay via UPI") {
        window.location.href = "pay-via-upi.html";
        return;
      }
      if (target === "Scan Receipt (OCR)") return;
      if (target === "My Expenses") {
        window.location.href = "my-expenses.html";
        return;
      }
      if (target === "Profile & Settings") {
        window.location.href = "employee-profile.html";
        return;
      }
      if (target === "Settings") {
        window.location.href = "employee-settings.html";
        return;
      }
    });
  });

  document.getElementById("switchAdminBtn").addEventListener("click", () => {
    window.location.href = "admin-dashboard.html";
  });

  function doLogout() {
    openModal("Logout?", "<p>Return to the TRY WISE | FinAI login screen?</p>", {
      primaryText: "Logout",
      secondaryText: "Cancel",
      onPrimary: () => {
        window.location.href = "index.html";
      },
    });
  }

  document.getElementById("logoutBtn").addEventListener("click", doLogout);
  document.getElementById("profileMenu").addEventListener("click", doLogout);
  document.getElementById("notifBtn").addEventListener("click", () => {
    showToast("Fin AI Strict Receipt OCR active.");
  });

  refreshApiKeyBadge();
  clearAll();
})();

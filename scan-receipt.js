(() => {
  const dropZone = document.getElementById("dropZone");
  const fileInput = document.getElementById("receiptFileInput");
  const sampleReceipt = document.getElementById("sampleReceipt");
  const uploadedPreviewImg = document.getElementById("uploadedPreviewImg");
  const scanBeam = document.getElementById("scanBeam");
  const previewFileCaption = document.getElementById("previewFileCaption");
  const ocrConfidencePill = document.getElementById("ocrConfidencePill");
  const aiMatchBadge = document.getElementById("aiMatchBadge");

  const extMerchant = document.getElementById("extMerchant");
  const extDate = document.getElementById("extDate");
  const extAmount = document.getElementById("extAmount");
  const extCategory = document.getElementById("extCategory");
  const extProject = document.getElementById("extProject");
  const extNotes = document.getElementById("extNotes");
  const toast = document.getElementById("toast");

  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalPrimaryBtn = document.getElementById("modalPrimaryBtn");
  const modalSecondaryBtn = document.getElementById("modalSecondaryBtn");
  let modalPrimaryHandler = null;
  let toastTimer = null;

  function showToast(msg) {
    clearTimeout(toastTimer);
    toast.textContent = msg;
    toast.classList.remove("hidden");
    toastTimer = setTimeout(() => toast.classList.add("hidden"), 3200);
  }

  function openModal(title, html, { primaryText = "OK", secondaryText = null, onPrimary = null } = {}) {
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
    modalBackdrop.classList.remove("hidden");
  }

  function closeModal() {
    modalBackdrop.classList.add("hidden");
    modalPrimaryHandler = null;
  }

  modalCloseBtn.addEventListener("click", closeModal);
  modalSecondaryBtn.addEventListener("click", closeModal);
  modalPrimaryBtn.addEventListener("click", () => {
    if (typeof modalPrimaryHandler === "function") {
      if (modalPrimaryHandler() === false) return;
    }
    closeModal();
  });
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  function formatKB(bytes) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  function handleFile(file) {
    if (!file) return;
    previewFileCaption.textContent = `${file.name} • ${formatKB(file.size)}`;
    ocrConfidencePill.textContent = "Scanning Receipt...";
    scanBeam.classList.remove("hidden");

    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        sampleReceipt.classList.add("hidden");
        uploadedPreviewImg.src = reader.result;
        uploadedPreviewImg.classList.remove("hidden");
      };
      reader.readAsDataURL(file);
    } else {
      sampleReceipt.classList.remove("hidden");
      uploadedPreviewImg.classList.add("hidden");
    }

    // Simulated AI OCR extraction completion
    setTimeout(() => {
      scanBeam.classList.add("hidden");
      ocrConfidencePill.textContent = "AI OCR Ready • 98% Confidence";
      aiMatchBadge.textContent = "AI 98% Match";
      showToast(`AI OCR extracted fields from ${file.name}.`);
    }, 1150);
  }

  document.getElementById("browseFilesBtn").addEventListener("click", () => {
    fileInput.removeAttribute("capture");
    fileInput.click();
  });

  document.getElementById("takePhotoBtn").addEventListener("click", () => {
    fileInput.setAttribute("capture", "environment");
    fileInput.click();
  });

  fileInput.addEventListener("change", (e) => {
    handleFile(e.target.files?.[0]);
  });

  // Drag & Drop support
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

  dropZone.addEventListener("drop", (e) => {
    const file = e.dataTransfer?.files?.[0];
    handleFile(file);
  });

  // Clear / Retake
  document.getElementById("clearRetakeBtn").addEventListener("click", () => {
    fileInput.value = "";
    uploadedPreviewImg.classList.add("hidden");
    uploadedPreviewImg.removeAttribute("src");
    sampleReceipt.classList.remove("hidden");
    previewFileCaption.textContent = "saravana_bhavan_bill_27dec.jpg • 240 KB";
    extMerchant.value = "Saravana Bhavan";
    extDate.value = "Dec 27, 2026";
    extAmount.value = "₹1,250.00";
    extCategory.value = "Food & Dining";
    extProject.value = "Project Apollo";
    extNotes.value = "Client Lunch";
    ocrConfidencePill.textContent = "AI OCR Ready • 98% Confidence";
    showToast("Cleared scan and reset sample receipt.");
  });

  // Submit Claim
  document.getElementById("ocrClaimForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const merchant = extMerchant.value.trim();
    const amount = extAmount.value.trim();
    if (!merchant || !amount) {
      showToast("Please verify merchant name and total amount before submitting.");
      return;
    }
    openModal(
      "Claim Submitted!",
      `<p style="font-size:12.5px;color:#c8c1b4;line-height:1.55;">
        Your OCR claim for <strong>${merchant}</strong> (<strong>${amount}</strong>) under <strong>${extProject.value}</strong> has been queued for manager review with 98% AI confidence.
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

  // Sidebar Navigation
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
      showToast(`${target} screen isn't added yet. Send that screenshot whenever ready!`);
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
    showToast("AI OCR engine ready • 98% recognition accuracy.");
  });
})();

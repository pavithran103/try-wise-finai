(() => {
  let selectedApp = "PhonePe";
  let merchantName = "Annapoorna Tiffin Centre";
  let merchantVpa = "annapoorna@ybl";
  let toastTimer = null;

  const receiverInput = document.getElementById("receiverUpiInput");
  const vmName = document.getElementById("vmName");
  const upiVerifiedDot = document.getElementById("upiVerifiedDot");
  const amountInput = document.getElementById("payAmountInput");
  const amtChips = document.querySelectorAll(".amt-chip");
  const noteInput = document.getElementById("payNoteInput");
  const costCenterSelect = document.getElementById("costCenterSelect");
  const aiCategoryText = document.getElementById("aiCategoryText");

  const totalPayableText = document.getElementById("totalPayableText");
  const payingToText = document.getElementById("payingToText");
  const proceedPayBtnText = document.getElementById("proceedPayBtnText");
  const proceedHint = document.getElementById("proceedHint");
  const appRows = document.querySelectorAll(".upi-app-row:not(.is-disabled)");
  const toast = document.getElementById("toast");

  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalPrimaryBtn = document.getElementById("modalPrimaryBtn");
  const modalSecondaryBtn = document.getElementById("modalSecondaryBtn");
  let modalPrimaryHandler = null;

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

  function getAmountNum() {
    const n = Number(amountInput.value.replace(/[^0-9.]/g, ""));
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function formatINR(num, decimals = true) {
    return (
      "₹" +
      Number(num).toLocaleString("en-IN", {
        minimumFractionDigits: decimals ? 2 : 0,
        maximumFractionDigits: decimals ? 2 : 0,
      })
    );
  }

  function detectCategory(text) {
    const s = text.toLowerCase();
    if (/tiffin|tea|food|lunch|dinner|coffee|snack|swiggy|zomato|hotel|biryani/.test(s)) {
      return { cat: "Food & Dining", match: "98%" };
    }
    if (/uber|ola|auto|cab|petrol|fuel|bus|train|flight|travel/.test(s)) {
      return { cat: "Travel & Transport", match: "99%" };
    }
    if (/aws|cloud|adobe|figma|github|saas|server/.test(s)) {
      return { cat: "Cloud & SaaS", match: "96%" };
    }
    return { cat: "General Business Expense", match: "92%" };
  }

  function parseMerchantField() {
    const raw = receiverInput.value.trim();
    const vpaMatch = raw.match(/[\w.\-]+@[\w.\-]+/);
    merchantVpa = vpaMatch ? vpaMatch[0] : "annapoorna@ybl";
    const nameMatch = raw.match(/\(([^)]+)\)/);
    if (nameMatch) {
      merchantName = nameMatch[1].trim();
    } else if (vpaMatch) {
      const prefix = vpaMatch[0].split("@")[0].replace(/[._-]/g, " ");
      merchantName = prefix.replace(/\b\w/g, (c) => c.toUpperCase());
    }
    upiVerifiedDot.style.opacity = vpaMatch ? "1" : "0.25";
    vmName.textContent = merchantName;
  }

  function updateSummary() {
    parseMerchantField();
    const amt = getAmountNum();
    const shortAmt = formatINR(amt, false);
    const fullAmt = formatINR(amt, true);

    totalPayableText.textContent = `Total Payable: ${fullAmt}`;
    payingToText.textContent = `Paying to: ${merchantName} • ${merchantVpa}`;
    proceedPayBtnText.textContent = `Proceed to Pay ${fullAmt} →`;
    proceedHint.textContent = `On tapping Pay, ${selectedApp} will open with pre-filled amount ${shortAmt} and note.`;

    const det = detectCategory(noteInput.value);
    aiCategoryText.textContent = `AI Category: ${det.cat} (${det.match} Match)`;

    amtChips.forEach((chip) => {
      chip.classList.toggle("is-active", Number(chip.dataset.amt) === amt);
    });

    appRows.forEach((row) => {
      const isSelected = row.dataset.app === selectedApp;
      row.classList.toggle("is-selected", isSelected);
      row.setAttribute("aria-checked", String(isSelected));
      const right = row.querySelector(".app-row-right");
      right.innerHTML = isSelected
        ? `<span class="app-autofill-hint">Auto-fills ${shortAmt} &amp; note</span>
           <span class="app-check-gold" aria-hidden="true">
             <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
               <polyline points="20 6 9 17 4 12"></polyline>
             </svg>
           </span>`
        : "";
    });
  }

  // Amount Preset Chips
  amtChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      amountInput.value = `₹${Number(chip.dataset.amt).toFixed(2)}`;
      updateSummary();
    });
  });

  // App Selection
  appRows.forEach((row) => {
    row.addEventListener("click", () => {
      selectedApp = row.dataset.app;
      updateSummary();
    });
  });

  // Live Input Updates
  [receiverInput, amountInput, noteInput].forEach((el) => {
    el.addEventListener("input", updateSummary);
  });

  // Scan Shop QR Demo Toggle
  document.getElementById("scanQrBtn").addEventListener("click", () => {
    const isAnnapoorna = merchantVpa === "annapoorna@ybl";
    if (isAnnapoorna) {
      receiverInput.value = "teakadai.chennai@okaxis (Tea Kadai Express)";
      amountInput.value = "₹50.00";
      noteInput.value = "Evening Tea & Snacks";
    } else {
      receiverInput.value = "annapoorna@ybl (Annapoorna Tiffin Centre)";
      amountInput.value = "₹130.00";
      noteInput.value = "Morning Tiffin & Tea";
    }
    updateSummary();
    showToast(`QR detected: ${merchantName} (${merchantVpa}).`);
  });

  // Proceed to Pay CTA
  document.getElementById("proceedPayBtn").addEventListener("click", () => {
    const amt = getAmountNum();
    if (amt <= 0) {
      showToast("Please enter a valid payment amount.");
      amountInput.focus();
      return;
    }
    const note = noteInput.value.trim() || "Expense";
    const uri = `upi://pay?pa=${encodeURIComponent(merchantVpa)}&pn=${encodeURIComponent(merchantName)}&am=${amt}&tn=${encodeURIComponent(note)}&cu=INR`;

    openModal(
      `Launching ${selectedApp}`,
      `<p style="font-size:12.5px;color:#c8c1b4;line-height:1.55;">
        Paying <strong>${formatINR(amt)}</strong> to <strong>${merchantName}</strong><br/>
        Project: <strong>${costCenterSelect.value}</strong> &middot; Note: <strong>${note}</strong><br/><br/>
        <code style="display:block;padding:8px;border-radius:7px;background:#191815;border:1px solid rgba(212,175,85,0.3);color:#f3d67d;font-size:10.5px;word-break:break-all;">${uri}</code>
      </p>`,
      {
        primaryText: "Copy Deep-Link",
        secondaryText: "Close",
        onPrimary: () => {
          navigator.clipboard?.writeText(uri).catch(() => {});
          showToast("UPI Intent deep-link copied!");
        },
      }
    );
  });

  // Cancel Payment
  document.getElementById("cancelPayBtn").addEventListener("click", () => {
    window.location.href = "employee-dashboard.html";
  });

  // Sidebar Navigation (unchanged)
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.nav;
      if (target === "Dashboard") {
        window.location.href = "employee-dashboard.html";
        return;
      }
      if (target === "Pay via UPI") return;
      if (target === "Scan Receipt (OCR)") {
        window.location.href = "scan-receipt.html";
        return;
      }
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
    showToast("QR & UPI Intent ready • Auto-fills amount and note.");
  });

  updateSummary();
})();

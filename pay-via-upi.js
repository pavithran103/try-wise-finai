(() => {
  const recentPayments = [
    { id: "u1", merchant: "Tea Kadai", note: "Food", amount: 300, status: "Completed", time: "Today, 10:15 AM" },
    { id: "u2", merchant: "Uber India", note: "Travel", amount: 850, status: "Pending", time: "Today, 11:30 AM" },
    { id: "u3", merchant: "Swiggy", note: "Dinner", amount: 1250, status: "Approved", time: "Yesterday" },
  ];

  let totalUpiCount = 12;
  let txnCounter = 1042;
  let toastTimer = null;

  const receiverInput = document.getElementById("receiverUpiInput");
  const amountInput = document.getElementById("payAmountInput");
  const noteInput = document.getElementById("payNoteInput");
  const costCenterSelect = document.getElementById("costCenterSelect");
  const aiCategoryText = document.getElementById("aiCategoryText");
  const liveDeepLink = document.getElementById("liveDeepLink");
  const txnRefCode = document.getElementById("txnRefCode");
  const recentUpiList = document.getElementById("recentUpiList");
  const viewAllUpiBtn = document.getElementById("viewAllUpiBtn");
  const upiSearchInput = document.getElementById("upiSearchInput");
  const upiCheckIcon = document.getElementById("upiCheckIcon");
  const toast = document.getElementById("toast");

  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalPrimaryBtn = document.getElementById("modalPrimaryBtn");
  const modalSecondaryBtn = document.getElementById("modalSecondaryBtn");
  let modalPrimaryHandler = null;

  function formatINR(num) {
    return (
      "₹" +
      Number(num).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  }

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

  function detectCategory(text) {
    const s = text.toLowerCase();
    if (/food|lunch|dinner|tea|snack|swiggy|zomato|cafe|coffee/.test(s)) {
      return { cat: "Food & Dining", match: "98%" };
    }
    if (/uber|ola|auto|cab|petrol|fuel|flight|train|travel/.test(s)) {
      return { cat: "Travel & Transport", match: "99%" };
    }
    if (/aws|cloud|adobe|figma|github|saas|license|server/.test(s)) {
      return { cat: "Cloud & SaaS", match: "96%" };
    }
    if (/courier|blue dart|office|stationery|print/.test(s)) {
      return { cat: "Operations & Logistics", match: "95%" };
    }
    return { cat: "General Business Expense", match: "91%" };
  }

  function buildDeepLink() {
    const pa = receiverInput.value.trim() || "merchant@okaxis";
    const num = amountInput.value.replace(/[^0-9.]/g, "");
    const am = num ? String(Number(num)) : "300";
    const rawNote = noteInput.value.trim() || "Food";
    const shortNote = rawNote.split(/\s*-\s*/)[0].trim() || rawNote;
    return `upi://pay?pa=${pa}&am=${am}&tn=${encodeURIComponent(shortNote)}`;
  }

  function syncPreview() {
    const pa = receiverInput.value.trim();
    upiCheckIcon.style.opacity = /^[\w.\-]+@[\w.\-]+$/.test(pa) ? "1" : "0.25";
    const detected = detectCategory(noteInput.value);
    aiCategoryText.textContent = `AI Detected Category: ${detected.cat} (${detected.match} Match)`;
    liveDeepLink.innerHTML = `App Deep-Link: <code>${buildDeepLink()}</code>`;
  }

  function renderRecent(filter = "") {
    const q = filter.toLowerCase();
    const list = q
      ? recentPayments.filter(
          (p) => p.merchant.toLowerCase().includes(q) || p.note.toLowerCase().includes(q) || p.status.toLowerCase().includes(q)
        )
      : recentPayments.slice(0, 5);

    viewAllUpiBtn.textContent = `View All (${totalUpiCount})`;

    if (!list.length) {
      recentUpiList.innerHTML = `<div style="padding:18px;text-align:center;color:#9e998e;font-size:12px;">No matching UPI payments.</div>`;
      return;
    }

    recentUpiList.innerHTML = list
      .map((p) => {
        const stCls =
          p.status === "Pending" ? "upi-pending" : p.status === "Approved" ? "upi-approved" : "upi-completed";
        return `
        <div class="recent-upi-row">
          <div class="rupi-left">
            <span class="rupi-merchant">${p.merchant}</span>
            <span class="rupi-note">${p.note}</span>
          </div>
          <div class="rupi-right">
            <div class="rupi-top">
              <span class="rupi-amt">${formatINR(p.amount)}</span>
              <span class="upi-st-pill ${stCls}">${p.status}</span>
            </div>
            <span class="rupi-time">${p.time}</span>
          </div>
        </div>`;
      })
      .join("");
  }

  [receiverInput, amountInput, noteInput].forEach((el) => el.addEventListener("input", syncPreview));

  document.getElementById("scanQrBtn").addEventListener("click", () => {
    receiverInput.value = "swiggy.merchant@icici";
    noteInput.value = "Food - Team Dinner";
    amountInput.value = "₹650.00";
    syncPreview();
    showToast("QR scanned: populated swiggy.merchant@icici (demo).");
  });

  document.getElementById("upiIntentForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const pa = receiverInput.value.trim();
    const amt = Number(amountInput.value.replace(/[^0-9.]/g, ""));
    const note = noteInput.value.trim() || "Expense";
    const costCenter = costCenterSelect.value;

    if (!pa || !pa.includes("@")) {
      showToast("Please enter a valid Receiver UPI ID (e.g., merchant@okaxis).");
      receiverInput.focus();
      return;
    }
    if (!amt || amt <= 0) {
      showToast("Please enter a valid payment amount.");
      amountInput.focus();
      return;
    }

    const refId = `FINAL_2026_${txnCounter++}`;
    txnRefCode.textContent = refId;
    const uri = buildDeepLink();
    const merchantName = pa.split("@")[0].replace(/[._-]/g, " ");
    const niceMerchant = merchantName.charAt(0).toUpperCase() + merchantName.slice(1);

    recentPayments.unshift({
      id: `u-${Date.now()}`,
      merchant: niceMerchant,
      note: note.split(/\s*-\s*/)[0].trim() || note,
      amount: amt,
      status: amt <= 500 ? "Completed" : "Pending",
      time: "Just now",
    });
    totalUpiCount += 1;
    renderRecent(upiSearchInput.value.trim());

    openModal(
      "UPI Intent Ready",
      `<p style="font-size:12.5px;color:#c8c1b4;line-height:1.55;">
        Cost Center: <strong>${costCenter}</strong> &middot; Ref: <code>${refId}</code><br/><br/>
        <code style="display:block;padding:9px;border-radius:7px;background:#191815;border:1px solid rgba(212,175,85,0.3);color:#f3d67d;word-break:break-all;">${uri}</code>
      </p>`,
      {
        primaryText: "Copy Link",
        secondaryText: "Close",
        onPrimary: () => navigator.clipboard?.writeText(uri).catch(() => {}),
      }
    );
    showToast(`Logged UPI payment (${formatINR(amt)}) to Recent UPI Intent Payments.`);
  });

  upiSearchInput.addEventListener("input", (e) => renderRecent(e.target.value.trim()));
  viewAllUpiBtn.addEventListener("click", () => {
    window.location.href = "employee-dashboard.html";
  });

  // Sidebar Navigation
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
    showToast("UPI Intent engine active and ready for deep-link launch.");
  });

  syncPreview();
  renderRecent();
})();

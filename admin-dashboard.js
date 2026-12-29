(() => {
  const claimsData = [
    {
      id: "c1",
      employee: "Rahul Sharma (Eng)",
      vendor: "Swiggy Food & Catering",
      amount: 1250,
      amountLabel: "₹1,250.00",
      note: "UPI Note: Client Dinner",
      badgeText: "AI Verified (98%)",
      badgeClass: "badge-green",
      category: "upi",
      autoVerified: true,
      featured: true,
    },
    {
      id: "c2",
      employee: "Priya Patel (Mktg)",
      vendor: "AWS Cloud Infra",
      amount: 34800,
      amountLabel: "₹34,800.00",
      note: "OCR Receipt",
      badgeText: "Anomaly Spike (+35%)",
      badgeClass: "badge-red",
      category: "risk",
      secondaryCategory: "ocr",
      autoVerified: false,
      featured: true,
    },
    {
      id: "c3",
      employee: "Amit Kumar (Ops)",
      vendor: "Uber Business Travel",
      amount: 850,
      amountLabel: "₹850.00",
      note: "UPI Note: Site Visit",
      badgeText: "AI Auto-Matched (99%)",
      badgeClass: "badge-green",
      category: "upi",
      autoVerified: true,
      featured: true,
    },
    {
      id: "c4",
      employee: "Sneha Iyer (Sales)",
      vendor: "IndiGo Airlines",
      amount: 8450,
      amountLabel: "₹8,450.00",
      note: "OCR Receipt",
      badgeText: "AI Verified (96%)",
      badgeClass: "badge-green",
      category: "ocr",
      autoVerified: true,
      featured: false,
    },
    {
      id: "c5",
      employee: "Karthik Nair (R&D)",
      vendor: "Figma Organization",
      amount: 11200,
      amountLabel: "₹11,200.00",
      note: "UPI Note: Team Licenses",
      badgeText: "Anomaly Spike (+22%)",
      badgeClass: "badge-red",
      category: "risk",
      secondaryCategory: "upi",
      autoVerified: false,
      featured: false,
    },
    {
      id: "c6",
      employee: "Divya Menon (HR)",
      vendor: "Taj Vivanta Catering",
      amount: 4200,
      amountLabel: "₹4,200.00",
      note: "UPI Note: Onboarding Lunch",
      badgeText: "AI Verified (97%)",
      badgeClass: "badge-green",
      category: "upi",
      autoVerified: true,
      featured: false,
    },
    {
      id: "c7",
      employee: "Arjun Rao (Eng)",
      vendor: "GitHub Enterprise",
      amount: 2100,
      amountLabel: "₹2,100.00",
      note: "OCR Receipt",
      badgeText: "AI Auto-Matched (99%)",
      badgeClass: "badge-green",
      category: "ocr",
      autoVerified: true,
      featured: false,
    },
    {
      id: "c8",
      employee: "Meera Krishnan (Ops)",
      vendor: "Blue Dart Courier",
      amount: 1400,
      amountLabel: "₹1,400.00",
      note: "UPI Note: Hardware Dispatch",
      badgeText: "AI Verified (95%)",
      badgeClass: "badge-green",
      category: "upi",
      autoVerified: false,
      featured: false,
    },
  ];

  let activeFilter = "all";
  let searchQuery = "";
  let toastTimer = null;

  const approvalsList = document.getElementById("approvalsList");
  const filterTabs = document.querySelectorAll(".filter-tab");
  const batchApproveBtn = document.getElementById("batchApproveBtn");
  const sidebarPendingBadge = document.getElementById("sidebarPendingBadge");
  const pendingCountValue = document.getElementById("pendingCountValue");
  const pendingAmountSub = document.getElementById("pendingAmountSub");
  const approvalsHeadingCount = document.getElementById("approvalsHeadingCount");
  const globalSearch = document.getElementById("globalSearch");
  const toast = document.getElementById("toast");

  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalPrimaryBtn = document.getElementById("modalPrimaryBtn");
  const modalSecondaryBtn = document.getElementById("modalSecondaryBtn");

  let modalConfirmHandler = null;

  function formatINR(num) {
    return "₹" + num.toLocaleString("en-IN");
  }

  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.remove("hidden");
    toastTimer = setTimeout(() => {
      toast.classList.add("hidden");
    }, 3200);
  }

  function openModal(title, body, { primaryText = "OK", secondaryText = null, onConfirm = null } = {}) {
    modalTitle.textContent = title;
    modalBody.textContent = body;
    modalPrimaryBtn.textContent = primaryText;
    if (secondaryText) {
      modalSecondaryBtn.textContent = secondaryText;
      modalSecondaryBtn.classList.remove("hidden");
    } else {
      modalSecondaryBtn.classList.add("hidden");
    }
    modalConfirmHandler = onConfirm;
    modalBackdrop.classList.remove("hidden");
  }

  function closeModal() {
    modalBackdrop.classList.add("hidden");
    modalConfirmHandler = null;
  }

  modalCloseBtn.addEventListener("click", closeModal);
  modalSecondaryBtn.addEventListener("click", closeModal);
  modalPrimaryBtn.addEventListener("click", () => {
    const fn = modalConfirmHandler;
    closeModal();
    if (typeof fn === "function") fn();
  });
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  function updateCounts() {
    const total = claimsData.length;
    const totalAmt = claimsData.reduce((s, c) => s + c.amount, 0);
    const riskCount = claimsData.filter((c) => c.category === "risk").length;
    const upiCount = claimsData.filter((c) => c.note.toLowerCase().includes("upi")).length;
    const ocrCount = claimsData.filter((c) => c.note.toLowerCase().includes("ocr")).length;
    const autoCount = claimsData.filter((c) => c.autoVerified).length;

    sidebarPendingBadge.textContent = total;
    pendingCountValue.textContent = `${total} Claim${total === 1 ? "" : "s"} Pending`;
    pendingAmountSub.textContent = `${formatINR(totalAmt)} awaiting review`;
    approvalsHeadingCount.textContent = total;

    filterTabs.forEach((tab) => {
      const f = tab.dataset.filter;
      if (f === "all") tab.textContent = `All (${total})`;
      if (f === "risk") tab.textContent = `High Risk (${riskCount})`;
      if (f === "upi") tab.textContent = `UPI Claims (${upiCount})`;
      if (f === "ocr") tab.textContent = `OCR Receipts (${ocrCount})`;
    });

    batchApproveBtn.textContent = `Batch Approve Auto-Verified (${autoCount})`;
    batchApproveBtn.disabled = autoCount === 0;
  }

  function getFilteredClaims() {
    let list = claimsData.filter((c) => {
      if (activeFilter === "risk") return c.category === "risk";
      if (activeFilter === "upi") return c.note.toLowerCase().includes("upi");
      if (activeFilter === "ocr") return c.note.toLowerCase().includes("ocr");
      return true;
    });

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (c) =>
          c.employee.toLowerCase().includes(q) ||
          c.vendor.toLowerCase().includes(q) ||
          c.note.toLowerCase().includes(q)
      );
    }

    // Match the clean 3-row visual density on initial "All" view without active search
    if (activeFilter === "all" && !searchQuery && list.length > 3) {
      const featured = list.filter((c) => c.featured);
      if (featured.length >= 3) return featured.slice(0, 3);
      return list.slice(0, 3);
    }

    return list;
  }

  function renderApprovals() {
    const items = getFilteredClaims();
    if (!items.length) {
      approvalsList.innerHTML = `<div class="empty-state">No matching pending claims in this view.</div>`;
      return;
    }

    approvalsList.innerHTML = items
      .map(
        (c) => `
        <div class="approval-row" data-id="${c.id}">
          <div class="emp-cell">
            <span class="emp-name">${c.employee}</span>
            <span class="emp-vendor">${c.vendor}</span>
          </div>
          <div class="amount-cell">
            <span class="amount-val">${c.amountLabel}</span>
            <span class="amount-note">${c.note}</span>
          </div>
          <div class="tag-cell">
            <span class="badge-pill ${c.badgeClass}">${c.badgeText}</span>
          </div>
          <button type="button" class="approve-btn" data-approve="${c.id}">Approve</button>
          <button type="button" class="flag-btn" data-flag="${c.id}" aria-label="Flag claim">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
              <line x1="4" y1="22" x2="4" y2="15"></line>
            </svg>
          </button>
        </div>`
      )
      .join("");
  }

  approvalsList.addEventListener("click", (e) => {
    const approveBtn = e.target.closest("[data-approve]");
    const flagBtn = e.target.closest("[data-flag]");

    if (approveBtn) {
      const id = approveBtn.dataset.approve;
      const idx = claimsData.findIndex((c) => c.id === id);
      if (idx !== -1) {
        const [removed] = claimsData.splice(idx, 1);
        updateCounts();
        renderApprovals();
        showToast(`Approved ${removed.employee} (${removed.amountLabel}).`);
      }
    } else if (flagBtn) {
      const id = flagBtn.dataset.flag;
      const claim = claimsData.find((c) => c.id === id);
      if (claim) {
        showToast(`Flagged ${claim.employee}'s claim (${claim.amountLabel}) for audit review.`);
      }
    }
  });

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeFilter = tab.dataset.filter;
      filterTabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      renderApprovals();
    });
  });

  batchApproveBtn.addEventListener("click", () => {
    const autoItems = claimsData.filter((c) => c.autoVerified);
    if (!autoItems.length) return;
    for (let i = claimsData.length - 1; i >= 0; i--) {
      if (claimsData[i].autoVerified) claimsData.splice(i, 1);
    }
    updateCounts();
    renderApprovals();
    showToast(`Batch approved ${autoItems.length} AI auto-verified claims.`);
  });

  globalSearch.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    renderApprovals();
  });

  // Sidebar navigation active highlight
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.nav === "Pending Approvals") {
        window.location.href = "pending-approvals.html";
        return;
      }
      if (btn.dataset.nav === "Project Budgets") {
        window.location.href = "project-budgets.html";
        return;
      }
      if (btn.dataset.nav === "AI Cost Audits") {
        window.location.href = "ai-cost-audits.html";
        return;
      }
      if (btn.dataset.nav === "Employee Management") {
        window.location.href = "employee-management.html";
        return;
      }
      if (btn.dataset.nav === "UPI & Auto-Rules") {
        window.location.href = "upi-auto-rules.html";
        return;
      }
      if (btn.dataset.nav === "Reports & Export") {
        window.location.href = "reports-export.html";
        return;
      }
      if (btn.dataset.nav === "System Settings" || btn.dataset.nav === "Settings") {
        window.location.href = "settings.html";
        return;
      }
      document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      if (btn.dataset.nav !== "Dashboard") {
        showToast(`${btn.dataset.nav} view selected (currently showing Dashboard overview).`);
      }
    });
  });

  // Anomaly Action Chips
  document.querySelectorAll(".action-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      showToast(`FinAI Action queued: ${btn.dataset.action}.`);
    });
  });

  // Ask FinAI Prompt Bar
  document.getElementById("aiPromptForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("aiPromptInput");
    const q = input.value.trim() || "Which department spent the most this week?";
    openModal(
      "FinAI Insight",
      `Query: "${q}"\n\nOperations & R&D leads spending this week at ₹4,12,000 (91.5% of budget), driven mainly by a 42% AWS Cloud surge detected over the last 7 days.`
    );
    input.value = "";
  });

  // Notifications & Date Range
  document.getElementById("notifBtn").addEventListener("click", () => {
    showToast("3 unread AI alerts: AWS surge, duplicate Adobe seats & Apollo budget risk.");
  });

  document.getElementById("dateRangeBtn").addEventListener("click", () => {
    showToast("Reporting period: Oct 1 – Oct 31, 2026.");
  });

  // Switch to Employee View / Sign Out
  document.getElementById("switchViewBtn").addEventListener("click", () => {
    window.location.href = "employee-dashboard.html";
  });

  function confirmSignOut() {
    openModal(
      "Sign Out?",
      "Return to the TRY WISE | FinAI login screen?",
      {
        primaryText: "Sign Out",
        secondaryText: "Cancel",
        onConfirm: () => {
          window.location.href = "index.html";
        },
      }
    );
  }

  document.getElementById("profileMenu").addEventListener("click", confirmSignOut);
  document.getElementById("demoModeBtn").addEventListener("click", confirmSignOut);

  // Initial render
  updateCounts();
  renderApprovals();
})();

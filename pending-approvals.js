(() => {
  const claims = [
    {
      id: "pa1",
      name: "Rahul Sharma",
      firstName: "Rahul",
      initials: "RS",
      avatarClass: "av-rahul",
      dept: "Engineering · Project Apollo",
      amount: 1250,
      amountLabel: "₹1,250.00",
      amountShort: "₹1,250",
      time: "Today, 2:14 PM",
      merchantLine: "Swiggy | Food & Dining · UPI Intent Pay",
      vendor: "Swiggy",
      userNoteShort: "Food - Client Project Dinner",
      attachedNote: '"Food - Client Project Dinner with Apollo team"',
      paymentMode: "UPI (GPay Intent with Note)",
      autoCategory: "Food & Dining (AI Verified · 98% Confidence)",
      costCenter: "Project Apollo (Budget remaining: ₹1,60,000)",
      txnId: "TXN-TW-98421",
      badgeText: "AI Auto-Verified (98%)",
      badgeClass: "verify-green",
      badgeIcon: "check",
      category: "upi",
      autoVerified: true,
      featured: true,
      evidenceType: "upi",
      evNote: "Food",
      evStatus: "Completed",
      evRefLabel: "UPI Ref:",
      evRef: "42801482910",
      riskLevel: "is-low",
      riskText: "Low Risk - Within Project Food Policy (Cap: ₹2,000/meal)",
    },
    {
      id: "pa2",
      name: "Priya Patel",
      firstName: "Priya",
      initials: "PP",
      avatarClass: "av-priya",
      dept: "Marketing · Cloud Infra",
      amount: 34800,
      amountLabel: "₹34,800.00",
      amountShort: "₹34,800",
      time: "Today, 11:30 AM",
      merchantLine: "Amazon Web Services · Receipt OCR",
      vendor: "AWS Cloud",
      userNoteShort: "AWS Monthly Production Surge",
      attachedNote: '"AWS Monthly Production Surge - Campaign Traffic"',
      paymentMode: "Corporate Card (OCR Invoice Attached)",
      autoCategory: "Cloud Infrastructure (Anomaly · +42% Spike)",
      costCenter: "Marketing Cloud (Budget remaining: ₹1,53,770)",
      txnId: "TXN-TW-98418",
      badgeText: "Anomaly Detected (+42%)",
      badgeClass: "verify-amber",
      badgeIcon: "warn",
      category: "risk",
      secondaryCategory: "ocr",
      autoVerified: false,
      featured: true,
      evidenceType: "ocr",
      evNote: "Cloud Infra",
      evStatus: "OCR Parsed",
      evRefLabel: "Invoice ID:",
      evRef: "INV-AWS-88241",
      riskLevel: "is-high",
      riskText: "High Risk - Spend jumped +42% above 7-day rolling baseline",
    },
    {
      id: "pa3",
      name: "Amit Kumar",
      firstName: "Amit",
      initials: "AK",
      avatarClass: "av-amit",
      dept: "Operations · Site Visit",
      amount: 850,
      amountLabel: "₹850.00",
      amountShort: "₹850",
      time: "Yesterday",
      merchantLine: "Uber India · UPI Intent Pay",
      vendor: "Uber India",
      userNoteShort: "Travel - On-site Client Meeting",
      attachedNote: '"Travel - On-site Client Meeting at Tech Park"',
      paymentMode: "UPI (GPay Intent with Note)",
      autoCategory: "Local Travel (AI Matched · 99% Confidence)",
      costCenter: "Operations (Budget remaining: ₹38,000)",
      txnId: "TXN-TW-98395",
      badgeText: "AI Matched (99%)",
      badgeClass: "verify-green",
      badgeIcon: "check",
      category: "upi",
      autoVerified: true,
      featured: true,
      evidenceType: "upi",
      evNote: "Travel",
      evStatus: "Completed",
      evRefLabel: "UPI Ref:",
      evRef: "42798841205",
      riskLevel: "is-low",
      riskText: "Low Risk - Verified route within local cab policy (Cap: ₹1,500)",
    },
    {
      id: "pa4",
      name: "Divya Rao",
      firstName: "Divya",
      initials: "DR",
      avatarClass: "av-divya",
      dept: "Design Team · Operations",
      amount: 4350,
      amountLabel: "₹4,350.00",
      amountShort: "₹4,350",
      time: "Yesterday",
      merchantLine: "Adobe Creative Cloud · OCR Invoice",
      vendor: "Adobe CC",
      userNoteShort: "Monthly UX Team Licenses",
      attachedNote: '"Monthly UX Team Licenses - 2 seats renewal"',
      paymentMode: "OCR Invoice Upload (GST Verified)",
      autoCategory: "SaaS Subscriptions (Verified OCR Match)",
      costCenter: "Operations · Design (Budget remaining: ₹1,12,400)",
      txnId: "TXN-TW-98381",
      badgeText: "Verified OCR Match",
      badgeClass: "verify-blue",
      badgeIcon: "check",
      category: "ocr",
      autoVerified: true,
      featured: true,
      evidenceType: "ocr",
      evNote: "SaaS License",
      evStatus: "GST Matched",
      evRefLabel: "Invoice ID:",
      evRef: "INV-AD-2026-441",
      riskLevel: "is-medium",
      riskText: "Medium Risk - Check duplicate Adobe seat alert in Sales",
    },
    {
      id: "pa5",
      name: "Sneha Iyer",
      firstName: "Sneha",
      initials: "SI",
      avatarClass: "av-other",
      dept: "Sales · Client Visit",
      amount: 8450,
      amountLabel: "₹8,450.00",
      amountShort: "₹8,450",
      time: "2 days ago",
      merchantLine: "IndiGo Airlines · Receipt OCR",
      vendor: "IndiGo",
      userNoteShort: "BLR-MAA Client Pitch Travel",
      attachedNote: '"Round-trip domestic flight for enterprise demo"',
      paymentMode: "Corporate Card (OCR Receipt)",
      autoCategory: "Air Travel (AI Verified · 96% Confidence)",
      costCenter: "Sales Expansion (Budget remaining: ₹2,24,000)",
      txnId: "TXN-TW-98344",
      badgeText: "AI Auto-Verified (96%)",
      badgeClass: "verify-green",
      badgeIcon: "check",
      category: "ocr",
      autoVerified: true,
      featured: false,
      evidenceType: "ocr",
      evNote: "Flight",
      evStatus: "OCR Parsed",
      evRefLabel: "PNR / Ref:",
      evRef: "6E-9142-BLR",
      riskLevel: "is-low",
      riskText: "Low Risk - Domestic flight within travel allowance",
    },
    {
      id: "pa6",
      name: "Karthik Nair",
      firstName: "Karthik",
      initials: "KN",
      avatarClass: "av-other",
      dept: "R&D · Product Engineering",
      amount: 11200,
      amountLabel: "₹11,200.00",
      amountShort: "₹11,200",
      time: "2 days ago",
      merchantLine: "Figma Organization · UPI Intent Pay",
      vendor: "Figma",
      userNoteShort: "Additional Dev Mode Seats",
      attachedNote: '"Added 4 temporary dev mode seats for sprint release"',
      paymentMode: "UPI (GPay Intent with Note)",
      autoCategory: "Software Tools (Anomaly · +22% Spike)",
      costCenter: "Operations & R&D (Budget remaining: ₹38,000)",
      txnId: "TXN-TW-98319",
      badgeText: "Anomaly Detected (+22%)",
      badgeClass: "verify-amber",
      badgeIcon: "warn",
      category: "risk",
      secondaryCategory: "upi",
      autoVerified: false,
      featured: false,
      evidenceType: "upi",
      evNote: "SaaS Seats",
      evStatus: "Completed",
      evRefLabel: "UPI Ref:",
      evRef: "42791200488",
      riskLevel: "is-high",
      riskText: "High Risk - Operations & R&D is at 91.5% budget capacity",
    },
    {
      id: "pa7",
      name: "Arjun Rao",
      firstName: "Arjun",
      initials: "AR",
      avatarClass: "av-other",
      dept: "Engineering · DevOps",
      amount: 2100,
      amountLabel: "₹2,100.00",
      amountShort: "₹2,100",
      time: "3 days ago",
      merchantLine: "GitHub Enterprise · UPI Intent Pay",
      vendor: "GitHub",
      userNoteShort: "Runner Minutes Top-up",
      attachedNote: '"CI/CD Actions runner top-up for release pipeline"',
      paymentMode: "UPI (GPay Intent with Note)",
      autoCategory: "Developer Infra (AI Verified · 99%)",
      costCenter: "Engineering (Budget remaining: ₹1,60,000)",
      txnId: "TXN-TW-98290",
      badgeText: "AI Matched (99%)",
      badgeClass: "verify-green",
      badgeIcon: "check",
      category: "upi",
      autoVerified: true,
      featured: false,
      evidenceType: "upi",
      evNote: "DevOps",
      evStatus: "Completed",
      evRefLabel: "UPI Ref:",
      evRef: "42785001922",
      riskLevel: "is-low",
      riskText: "Low Risk - Pre-approved CI/CD infrastructure budget",
    },
    {
      id: "pa8",
      name: "Meera Krishnan",
      firstName: "Meera",
      initials: "MK",
      avatarClass: "av-other",
      dept: "Operations · Logistics",
      amount: 1250,
      amountLabel: "₹1,250.00",
      amountShort: "₹1,250",
      time: "3 days ago",
      merchantLine: "Blue Dart Express · UPI Intent Pay",
      vendor: "Blue Dart",
      userNoteShort: "Hardware Dispatch Courier",
      attachedNote: '"Courier dispatch for onboarding laptop kit"',
      paymentMode: "UPI (GPay Intent with Note)",
      autoCategory: "Logistics (AI Verified · 95%)",
      costCenter: "Operations (Budget remaining: ₹38,000)",
      txnId: "TXN-TW-98276",
      badgeText: "AI Auto-Verified (95%)",
      badgeClass: "verify-green",
      badgeIcon: "check",
      category: "upi",
      autoVerified: false,
      featured: false,
      evidenceType: "upi",
      evNote: "Logistics",
      evStatus: "Completed",
      evRefLabel: "UPI Ref:",
      evRef: "42781140219",
      riskLevel: "is-low",
      riskText: "Low Risk - Matches standard courier tariff schedule",
    },
  ];

  let activeFilter = "all";
  let searchQuery = "";
  let selectedId = "pa1";
  let toastTimer = null;

  const claimsListStack = document.getElementById("claimsListStack");
  const claimDetailPanel = document.getElementById("claimDetailPanel");
  const filterTabs = document.querySelectorAll(".approvals-tabs .filter-tab");
  const batchApproveBtn = document.getElementById("batchApproveBtn");
  const sidebarPendingBadge = document.getElementById("sidebarPendingBadge");
  const headerSummaryPill = document.getElementById("headerSummaryPill");
  const claimsShowingLabel = document.getElementById("claimsShowingLabel");
  const claimsSearch = document.getElementById("claimsSearch");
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

  function showToast(msg) {
    clearTimeout(toastTimer);
    toast.textContent = msg;
    toast.classList.remove("hidden");
    toastTimer = setTimeout(() => toast.classList.add("hidden"), 3200);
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

  function badgeIconSvg(type) {
    if (type === "warn") {
      return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    }
    return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="8.5 12.2 11 14.8 15.8 9.6"/></svg>`;
  }

  function evidenceLogoSvg(type) {
    if (type === "ocr") {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#1f2937" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`;
    }
    return `<svg viewBox="0 0 24 24" fill="none"><path d="M15.8 4.4l4.1 2.4c1.2.7 1.6 2.2.9 3.4l-2.6 4.5-6.2-3.6 3.8-6.7z" fill="#34A853"/><path d="M12 11.1l6.2 3.6-2.4 4.2c-.7 1.2-2.2 1.6-3.4.9l-4.2-2.4 3.8-6.3z" fill="#4285F4"/><path d="M8.2 17.4L4.1 15c-1.2-.7-1.6-2.2-.9-3.4l2.4-4.2 6.4 3.7-3.8 6.3z" fill="#FBBC05"/><path d="M5.6 7.4L8.2 3c.7-1.2 2.2-1.6 3.4-.9l4.2 2.3-3.8 6.7-6.4-3.7z" fill="#EA4335"/></svg>`;
  }

  function matchesFilter(c) {
    if (activeFilter === "risk") return c.category === "risk";
    if (activeFilter === "upi") return c.category === "upi";
    if (activeFilter === "ocr") return c.category === "ocr";
    return true;
  }

  function getVisibleClaims() {
    let list = claims.filter(matchesFilter);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.vendor.toLowerCase().includes(q) ||
          c.dept.toLowerCase().includes(q) ||
          c.userNoteShort.toLowerCase().includes(q)
      );
    }

    // Show clean 4-card stack on default "All Pending" view to match screenshot rhythm
    if (activeFilter === "all" && !searchQuery && list.length > 4) {
      const featured = list.filter((c) => c.featured);
      if (featured.length >= 4) return featured.slice(0, 4);
      return list.slice(0, 4);
    }
    return list;
  }

  function updateCounts() {
    const total = claims.length;
    const totalAmount = claims.reduce((sum, c) => sum + c.amount, 0);
    const riskCount = claims.filter((c) => c.category === "risk").length;
    const upiCount = claims.filter((c) => c.category === "upi").length;
    const ocrCount = claims.filter((c) => c.category === "ocr").length;
    const autoCount = claims.filter((c) => c.autoVerified).length;

    sidebarPendingBadge.textContent = total;
    headerSummaryPill.textContent = `${total} Claim${total === 1 ? "" : "s"} Awaiting Review · Total ${formatINR(totalAmount)}`;

    filterTabs.forEach((tab) => {
      const f = tab.dataset.filter;
      if (f === "all") tab.textContent = `All Pending (${total})`;
      if (f === "risk") tab.textContent = `High Risk (${riskCount})`;
      if (f === "upi") tab.textContent = `UPI Notes (${upiCount})`;
      if (f === "ocr") tab.textContent = `OCR Receipts (${ocrCount})`;
    });

    batchApproveBtn.textContent = `Batch Approve Verified Claims (${autoCount})`;
    batchApproveBtn.disabled = autoCount === 0;
  }

  function renderList() {
    const visible = getVisibleClaims();
    const filteredTotal = claims.filter(matchesFilter).length;
    claimsShowingLabel.textContent = `(Showing ${visible.length} of ${searchQuery ? visible.length : filteredTotal})`;

    if (!visible.length) {
      claimsListStack.innerHTML = `<div class="empty-state">No matching pending claims found.</div>`;
      claimDetailPanel.innerHTML = `<div class="empty-state">Select a claim to inspect receipt evidence and AI risk checks.</div>`;
      return;
    }

    if (!visible.some((c) => c.id === selectedId)) {
      selectedId = visible[0].id;
    }

    claimsListStack.innerHTML = visible
      .map(
        (c) => `
        <button
          type="button"
          class="claim-item ${c.id === selectedId ? "is-selected" : ""}"
          data-claim-id="${c.id}"
          role="option"
          aria-selected="${c.id === selectedId}"
        >
          <div class="claim-item-top">
            <div class="claim-person">
              <span class="claim-avatar ${c.avatarClass}">${c.initials}</span>
              <div class="claim-person-meta">
                <span class="claim-emp-name">${c.name}</span>
                <span class="claim-emp-dept">${c.dept}</span>
              </div>
            </div>
            <div class="claim-amt-wrap">
              <span class="claim-amt">${c.amountLabel}</span>
              <span class="claim-time">${c.time}</span>
            </div>
          </div>

          <div class="claim-item-bottom">
            <div class="claim-merchant-info">
              <span class="claim-merchant-label">Merchant &amp; Type</span>
              <span class="claim-merchant-val">${c.merchantLine}</span>
              <span class="claim-user-note"><strong>User Note:</strong> ${c.userNoteShort}</span>
            </div>
            <span class="verify-pill ${c.badgeClass}">
              ${badgeIconSvg(c.badgeIcon)}
              ${c.badgeText}
            </span>
          </div>
        </button>`
      )
      .join("");

    renderDetail(claims.find((c) => c.id === selectedId));
  }

  function renderDetail(c) {
    if (!c) return;
    claimDetailPanel.innerHTML = `
      <div class="detail-header">
        <div class="detail-person">
          <span class="detail-avatar ${c.avatarClass}">${c.initials}</span>
          <div>
            <h2 class="detail-name">${c.name} &bull; ${c.amountLabel}</h2>
            <p class="detail-sub">${c.dept}</p>
          </div>
        </div>
        <span class="txn-pill">${c.txnId}</span>
      </div>

      <div class="detail-kv-box">
        <div class="kv-row">
          <span class="kv-label">Amount:</span>
          <span class="kv-val">${c.amountLabel}</span>
        </div>
        <div class="kv-row">
          <span class="kv-label">Payment Mode:</span>
          <span class="kv-val">${c.paymentMode}</span>
        </div>
        <div class="kv-row">
          <span class="kv-label">Attached Note:</span>
          <span class="kv-val">${c.attachedNote}</span>
        </div>
        <div class="kv-row">
          <span class="kv-label">Auto-Category:</span>
          <span class="kv-val">${c.autoCategory}</span>
        </div>
        <div class="kv-row">
          <span class="kv-label">Project Cost Center:</span>
          <span class="kv-val">${c.costCenter}</span>
        </div>
      </div>

      <div class="evidence-box">
        <span class="section-mini-title">Evidence / Receipt</span>
        <div class="evidence-strip">
          <div class="pay-logo-tile" aria-hidden="true">
            ${evidenceLogoSvg(c.evidenceType)}
          </div>
          <div class="evidence-cols">
            <div class="ev-col">
              <span>Paid to:</span>
              <strong>${c.vendor}</strong>
            </div>
            <div class="ev-col">
              <span>Amount:</span>
              <strong>${c.amountShort}</strong>
            </div>
            <div class="ev-col">
              <span>Note</span>
              <strong>${c.evNote}</strong>
            </div>
            <div class="ev-status-col">
              <div><span>Status:</span><strong>${c.evStatus}</strong></div>
              <div><span>${c.evRefLabel}</span><strong>${c.evRef}</strong></div>
            </div>
          </div>
        </div>
      </div>

      <div class="risk-box ${c.riskLevel}">
        <span class="section-mini-title">AI Risk Assessment</span>
        <span class="risk-pill">${c.riskText}</span>
      </div>

      <div class="detail-actions">
        <div class="reject-split-wrap">
          <button id="rejectClaimBtn" class="reject-btn" type="button">
            <span>&times; Reject / Flag Claim</span>
          </button>
          <button id="rejectCaretBtn" class="reject-caret-btn" type="button" aria-label="More reject options">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
          <div id="rejectMenu" class="reject-menu hidden">
            <button type="button" data-reason="Request Clarification">Request Clarification</button>
            <button type="button" data-reason="Flag for AI Audit">Flag for AI Audit</button>
            <button type="button" data-reason="Reject Policy Violation">Reject — Policy Violation</button>
          </div>
        </div>

        <button id="approveDetailBtn" class="approve-gold-btn" type="button">
          <span>&#10003; Approve &amp; Disburse ${c.amountShort}</span>
        </button>
      </div>

      <input
        id="reviewNoteInput"
        class="review-note-input"
        type="text"
        placeholder="Add review note / feedback for ${c.firstName} (optional)..."
      />
    `;

    // Wire action buttons for the rendered claim
    document.getElementById("approveDetailBtn").addEventListener("click", () => {
      const note = document.getElementById("reviewNoteInput").value.trim();
      const idx = claims.findIndex((item) => item.id === c.id);
      if (idx !== -1) {
        claims.splice(idx, 1);
        updateCounts();
        renderList();
        showToast(
          note
            ? `Approved & disbursed ${c.amountShort} to ${c.name} (Note saved).`
            : `Approved & disbursed ${c.amountShort} to ${c.name}.`
        );
      }
    });

    const rejectMenu = document.getElementById("rejectMenu");
    document.getElementById("rejectCaretBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      rejectMenu.classList.toggle("hidden");
    });

    document.getElementById("rejectClaimBtn").addEventListener("click", () => {
      const idx = claims.findIndex((item) => item.id === c.id);
      if (idx !== -1) {
        claims.splice(idx, 1);
        updateCounts();
        renderList();
        showToast(`Flagged & rejected ${c.name}'s claim (${c.amountLabel}).`);
      }
    });

    rejectMenu.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        rejectMenu.classList.add("hidden");
        showToast(`${btn.dataset.reason} sent for ${c.name} (${c.txnId}).`);
      });
    });
  }

  // Click on left claim cards
  claimsListStack.addEventListener("click", (e) => {
    const card = e.target.closest("[data-claim-id]");
    if (!card) return;
    selectedId = card.dataset.claimId;
    renderList();
  });

  // Tabs
  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeFilter = tab.dataset.filter;
      filterTabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      renderList();
    });
  });

  // Batch approve
  batchApproveBtn.addEventListener("click", () => {
    const verifiedCount = claims.filter((c) => c.autoVerified).length;
    if (!verifiedCount) return;
    for (let i = claims.length - 1; i >= 0; i--) {
      if (claims[i].autoVerified) claims.splice(i, 1);
    }
    updateCounts();
    renderList();
    showToast(`Batch approved & queued disbursement for ${verifiedCount} verified claims.`);
  });

  // Search
  claimsSearch.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    renderList();
  });

  // Sidebar navigation
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.nav;
      if (target === "Dashboard") {
        window.location.href = "admin-dashboard.html";
        return;
      }
      if (target === "Pending Approvals") return;
      if (target === "Project Budgets") {
        window.location.href = "project-budgets.html";
        return;
      }
      if (target === "AI Cost Audits") {
        window.location.href = "ai-cost-audits.html";
        return;
      }
      if (target === "Employee Management") {
        window.location.href = "employee-management.html";
        return;
      }
      if (target === "UPI & Auto-Rules") {
        window.location.href = "upi-auto-rules.html";
        return;
      }
      if (target === "Reports & Export") {
        window.location.href = "reports-export.html";
        return;
      }
      if (target === "Settings") {
        window.location.href = "settings.html";
        return;
      }
      showToast(`${target} page isn't added yet. Send that screen design whenever ready!`);
    });
  });

  // Notifications & switch view & sign out
  document.getElementById("notifBtn").addEventListener("click", () => {
    showToast("2 high-risk anomalies flagged inside Pending Approvals.");
  });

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

  // Dismiss reject dropdown on outside click
  document.addEventListener("click", () => {
    const openMenu = document.getElementById("rejectMenu");
    if (openMenu && !openMenu.classList.contains("hidden")) {
      openMenu.classList.add("hidden");
    }
  });

  updateCounts();
  renderList();
})();

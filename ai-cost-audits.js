(() => {
  const alerts = [
    {
      id: "a1",
      type: "duplicate",
      title: "Duplicate Detection",
      desc: "Same amount ₹1,250 & vendor submitted twice on the same date (Dec 27)",
      sub: "Submitted by Rahul Sharma (Project Apollo) vs Swiggy",
      badgeText: "High Risk - 99% Match Probability",
      badgeClass: "tag-coral",
      savings: 1250,
      hasDismiss: true,
      primaryText: "Merge / Reject Duplicate",
      primaryClass: "btn-gold-action",
    },
    {
      id: "a2",
      type: "spike",
      title: "Spend Spike",
      desc: "Cloud infrastructure bill is 40% higher than last month's average (AWS billing spike of ₹34,800)",
      sub: "",
      badgeText: "Medium Risk - +40% Volatility",
      badgeClass: "tag-amber",
      savings: 9000,
      hasDismiss: false,
      primaryText: "Flag for Review",
      primaryClass: "btn-gold-outline",
    },
    {
      id: "a3",
      type: "policy",
      title: "Policy Violation",
      desc: "Food bill exceeded the ₹2,000/meal individual limit (₹2,450 submitted at Taj Catering)",
      sub: "",
      badgeText: "Policy Check - Over Limit",
      badgeClass: "tag-amber",
      savings: 450,
      hasDismiss: false,
      primaryText: "Ask Employee",
      primaryClass: "btn-gold-outline",
    },
  ];

  const auditLogs = [
    {
      id: "l1",
      date: "Today, 11:30 AM",
      owner: "Priya Patel · Cloud Infra",
      issue: "AWS Cloud usage surge (+40%)",
      amount: "₹34,800.00",
      confidence: "98% AI Match",
      status: "Needs Review",
      statusClass: "log-review",
      action: "Inspect",
      category: "anomaly",
      detail: "Cloud usage spiked 40% above last month's baseline. Recommended action: review EC2 & NAT Gateway logs in Project Orion / R&D.",
    },
    {
      id: "l2",
      date: "Today, 09:15 AM",
      owner: "Rahul Sharma · Proj Apollo",
      issue: "Potential duplicate claim detected",
      amount: "₹1,250.00",
      confidence: "99% Match",
      status: "Needs Review",
      statusClass: "log-review",
      action: "Inspect",
      category: "anomaly",
      detail: "Two identical Swiggy receipts for ₹1,250 were detected on Dec 27 under Project Apollo. Safe to merge or reject duplicate.",
    },
    {
      id: "l3",
      date: "Yesterday",
      owner: "Divya Rao · Design Ops",
      issue: "Adobe license out-of-policy",
      amount: "₹4,350.00",
      confidence: "94% Match",
      status: "Resolved",
      statusClass: "log-resolved",
      action: "View",
      category: "policy",
      detail: "Duplicate Adobe Creative Cloud license flagged and resolved after seat consolidation with Sales team.",
    },
    {
      id: "l4",
      date: "Dec 26, 2026",
      owner: "Amit Kumar · Client Ops",
      issue: "Travel claim matched route average",
      amount: "₹850.00",
      confidence: "100% Verified",
      status: "Resolved",
      statusClass: "log-resolved",
      action: "View",
      category: "resolved",
      detail: "Uber route distance and fare verified automatically against historical Tech Park trip average.",
    },
  ];

  let logFilter = "all";
  let searchQuery = "";
  let toastTimer = null;

  const auditAlertsList = document.getElementById("auditAlertsList");
  const auditLogBody = document.getElementById("auditLogBody");
  const activeIssuesLabel = document.getElementById("activeIssuesLabel");
  const kpiFlagged = document.getElementById("kpiFlagged");
  const kpiDuplicates = document.getElementById("kpiDuplicates");
  const auditSearch = document.getElementById("auditSearch");
  const segTabs = document.querySelectorAll(".seg-tab");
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
    modalPrimaryHandler = onConfirm;
    modalBackdrop.classList.remove("hidden");
  }

  function closeModal() {
    modalBackdrop.classList.add("hidden");
    modalPrimaryHandler = null;
  }

  modalCloseBtn.addEventListener("click", closeModal);
  modalSecondaryBtn.addEventListener("click", closeModal);
  modalPrimaryBtn.addEventListener("click", () => {
    const fn = modalPrimaryHandler;
    closeModal();
    if (typeof fn === "function") fn();
  });
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  function alertIconSvg(type) {
    if (type === "duplicate") {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="12" y1="19" x2="12.01" y2="19"/></svg>`;
    }
    if (type === "spike") {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/><line x1="6" y1="20" x2="6" y2="17"/><line x1="12" y1="20" x2="12" y2="15"/><line x1="18" y1="20" x2="18" y2="12"/></svg>`;
    }
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l7 3v6c0 5-3.1 8.8-7 10.5C8.1 19.8 5 16 5 11V5l7-3z"/><line x1="12" y1="8" x2="12" y2="12.5"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
  }

  function updateKPIs() {
    const dupCount = alerts.filter((a) => a.type === "duplicate").length;
    const flaggedCount = alerts.filter((a) => a.type !== "policy").length;

    activeIssuesLabel.textContent = `(${alerts.length} Active Issue${alerts.length === 1 ? "" : "s"})`;
    kpiFlagged.textContent = `${flaggedCount} Flagged`;
    kpiDuplicates.textContent = `${dupCount} Duplicate${dupCount === 1 ? "" : "s"}`;
  }

  function renderAlerts() {
    const list = searchQuery
      ? alerts.filter(
          (a) =>
            a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            a.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
            a.sub.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : alerts;

    if (!list.length) {
      auditAlertsList.innerHTML = `<div class="empty-state">All AI alerts resolved or no matching alerts found.</div>`;
      return;
    }

    auditAlertsList.innerHTML = list
      .map(
        (a) => `
        <article class="alert-row-card" data-id="${a.id}">
          <div class="alert-icon-box" aria-hidden="true">${alertIconSvg(a.type)}</div>
          <div class="alert-content">
            <span class="alert-title">${a.title}</span>
            <div class="alert-desc-line">
              <span>${a.desc}</span>
              <span class="risk-tag ${a.badgeClass}">${a.badgeText}</span>
            </div>
            ${a.sub ? `<span class="alert-sub">${a.sub}</span>` : ""}
          </div>
          <div class="alert-btn-group">
            ${a.hasDismiss ? `<button type="button" class="btn-dismiss" data-dismiss="${a.id}">Resolve / Dismiss</button>` : ""}
            <button type="button" class="${a.primaryClass}" data-action="${a.id}">${a.primaryText}</button>
          </div>
        </article>`
      )
      .join("");
  }

  function renderLogs() {
    let list = auditLogs.filter((l) => {
      if (logFilter === "anomaly") return l.category === "anomaly";
      if (logFilter === "policy") return l.category === "policy";
      if (logFilter === "resolved") return l.status === "Resolved";
      return true;
    });

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (l) =>
          l.owner.toLowerCase().includes(q) ||
          l.issue.toLowerCase().includes(q) ||
          l.amount.toLowerCase().includes(q)
      );
    }

    if (!list.length) {
      auditLogBody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#9e998e;padding:20px;">No matching audit logs.</td></tr>`;
      return;
    }

    auditLogBody.innerHTML = list
      .map(
        (l) => `
        <tr>
          <td>${l.date}</td>
          <td>${l.owner}</td>
          <td>${l.issue}</td>
          <td><strong>${l.amount}</strong></td>
          <td>${l.confidence}</td>
          <td><span class="log-status ${l.statusClass}">${l.status}</span></td>
          <td class="col-action"><button type="button" class="row-action-btn" data-inspect="${l.id}">${l.action}</button></td>
        </tr>`
      )
      .join("");
  }

  auditAlertsList.addEventListener("click", (e) => {
    const dismissBtn = e.target.closest("[data-dismiss]");
    const actionBtn = e.target.closest("[data-action]");

    if (dismissBtn) {
      const idx = alerts.findIndex((a) => a.id === dismissBtn.dataset.dismiss);
      if (idx !== -1) {
        const [removed] = alerts.splice(idx, 1);
        updateKPIs();
        renderAlerts();
        showToast(`Dismissed alert: ${removed.title}.`);
      }
    } else if (actionBtn) {
      const item = alerts.find((a) => a.id === actionBtn.dataset.action);
      if (!item) return;
      if (item.type === "duplicate") {
        const idx = alerts.findIndex((a) => a.id === item.id);
        if (idx !== -1) alerts.splice(idx, 1);
        const dupLog = auditLogs.find((l) => l.id === "l2");
        if (dupLog) {
          dupLog.status = "Resolved";
          dupLog.statusClass = "log-resolved";
          dupLog.action = "View";
        }
        updateKPIs();
        renderAlerts();
        renderLogs();
        showToast("Merged & rejected duplicate Swiggy claim (₹1,250 saved).");
      } else {
        showToast(`Action queued: ${item.primaryText} for "${item.title}".`);
      }
    }
  });

  auditLogBody.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-inspect]");
    if (!btn) return;
    const log = auditLogs.find((l) => l.id === btn.dataset.inspect);
    if (!log) return;
    openModal(`${log.owner} — ${log.amount}`, `${log.issue}\n\n${log.detail}`);
  });

  segTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      logFilter = tab.dataset.logFilter;
      segTabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      renderLogs();
    });
  });

  auditSearch.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    renderAlerts();
    renderLogs();
  });

  document.getElementById("askFinAiForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("askFinAiInput");
    const q = input.value.trim() || "Show all duplicate claims this week";
    openModal(
      "FinAI Audit Assistant",
      `Query: "${q}"\n\nFinAI detected 1 high-confidence duplicate claim (Rahul Sharma · Swiggy ₹1,250, 99% match), 1 AWS spend spike (+40% volatility), and 1 Taj Catering meal limit violation (₹2,450 vs ₹2,000 cap).`
    );
    input.value = "";
  });

  document.getElementById("micBtn").addEventListener("click", () => {
    showToast("Voice input ready — connect speech recognition to dictate FinAI queries.");
  });

  // Sidebar navigation
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.nav;
      if (target === "Dashboard") {
        window.location.href = "admin-dashboard.html";
        return;
      }
      if (target === "Pending Approvals") {
        window.location.href = "pending-approvals.html";
        return;
      }
      if (target === "Project Budgets") {
        window.location.href = "project-budgets.html";
        return;
      }
      if (target === "AI Cost Audits") return;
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

  document.getElementById("notifBtn").addEventListener("click", () => {
    showToast("3 active AI audit checks awaiting review.");
  });

  document.getElementById("switchViewBtn").addEventListener("click", () => {
    window.location.href = "employee-dashboard.html";
  });

  function confirmSignOut() {
    openModal("Sign Out?", "Return to the TRY WISE | FinAI login screen?", {
      primaryText: "Sign Out",
      secondaryText: "Cancel",
      onConfirm: () => {
        window.location.href = "index.html";
      },
    });
  }

  document.getElementById("profileMenu").addEventListener("click", confirmSignOut);
  document.getElementById("demoModeBtn").addEventListener("click", confirmSignOut);

  updateKPIs();
  renderAlerts();
  renderLogs();
})();

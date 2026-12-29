(() => {
  const exportsHistory = [
    {
      id: "e1",
      name: "Monthly Expense Summary - Oct 2026",
      format: "PDF",
      fmtClass: "fmt-pdf",
      date: "Today, 10:45 AM",
      by: "Alex V. (Admin)",
      status: "Ready",
    },
    {
      id: "e2",
      name: "Project Budget Variance Analysis",
      format: "XLSX",
      fmtClass: "fmt-xlsx",
      date: "Yesterday, 04:20 PM",
      by: "Alex V. (Admin)",
      status: "Ready",
    },
    {
      id: "e3",
      name: "Tax Audit & Receipt Backup",
      format: "ZIP",
      fmtClass: "fmt-zip",
      date: "Oct 24, 2026",
      by: "System (Auto)",
      status: "Ready",
    },
    {
      id: "e4",
      name: "Employee Claims Export (Q3 Final)",
      format: "CSV",
      fmtClass: "fmt-csv",
      date: "Oct 15, 2026",
      by: "Alex V. (Admin)",
      status: "Ready",
    },
  ];

  // Sample filtered metric snapshots
  const filterMetrics = {
    all: { spend: 1458230, records: 142 },
    apollo: { spend: 640000, records: 48 },
    orion: { spend: 210000, records: 31 },
    titan: { spend: 212000, records: 28 },
    ops: { spend: 73420, records: 19 },
  };

  let reportsGeneratedCount = 18;
  let searchQuery = "";
  let toastTimer = null;

  const exportsTableBody = document.getElementById("exportsTableBody");
  const kpiSpendVal = document.getElementById("kpiSpendVal");
  const kpiRecordsVal = document.getElementById("kpiRecordsVal");
  const kpiReportsVal = document.getElementById("kpiReportsVal");
  const reportsSearchInput = document.getElementById("reportsSearchInput");

  const dateFilter = document.getElementById("dateFilter");
  const projectFilter = document.getElementById("projectFilter");
  const categoryFilter = document.getElementById("categoryFilter");
  const statusFilter = document.getElementById("statusFilter");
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

  function openModal(title, body, { primaryText = "OK", secondaryText = null, onPrimary = null } = {}) {
    modalTitle.textContent = title;
    modalBody.textContent = body;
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
    const fn = modalPrimaryHandler;
    closeModal();
    if (typeof fn === "function") fn();
  });
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  function updateFilteredKPIs() {
    const proj = projectFilter.value;
    const base = filterMetrics[proj] || filterMetrics.all;
    const catFactor = categoryFilter.value === "all" ? 1 : 0.36;
    const statusFactor = statusFilter.value === "pending" ? 0.14 : statusFilter.value === "flagged" ? 0.08 : 1;

    const spend = Math.round(base.spend * catFactor * statusFactor);
    const records = Math.max(1, Math.round(base.records * catFactor * statusFactor));

    kpiSpendVal.textContent = formatINR(spend);
    kpiRecordsVal.textContent = `${records} Record${records === 1 ? "" : "s"}`;
  }

  function formatClass(fmt) {
    if (fmt === "PDF") return "fmt-pdf";
    if (fmt === "XLSX") return "fmt-xlsx";
    if (fmt === "ZIP") return "fmt-zip";
    return "fmt-csv";
  }

  function addExportRecord(name, format) {
    reportsGeneratedCount += 1;
    kpiReportsVal.textContent = `${reportsGeneratedCount} This Quarter`;
    exportsHistory.unshift({
      id: `e-${Date.now()}`,
      name,
      format,
      fmtClass: formatClass(format),
      date: "Just now",
      by: "Alex V. (Admin)",
      status: "Ready",
    });
    renderHistory();
  }

  function triggerCsvDownload(filename) {
    const csvRows = [
      ["Date", "Employee", "Project", "Category", "Amount (INR)", "Payment Mode", "Status"],
      ["2026-10-28", "Rahul Sharma", "Project Apollo", "Food & Dining", "1250.00", "UPI Intent", "Approved"],
      ["2026-10-28", "Priya Patel", "Project Orion", "Cloud & Infra", "34800.00", "OCR Receipt", "Approved"],
      ["2026-10-27", "Amit Kumar", "Client Operations", "Travel", "850.00", "UPI Intent", "Approved"],
      ["2026-10-27", "Divya Rao", "Design Ops", "SaaS Licenses", "4350.00", "OCR Invoice", "Approved"],
    ];
    const csvContent = csvRows.map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function renderHistory() {
    const list = searchQuery
      ? exportsHistory.filter(
          (r) =>
            r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.format.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.by.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : exportsHistory;

    if (!list.length) {
      exportsTableBody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#9e998e;padding:22px;">No matching exports found.</td></tr>`;
      return;
    }

    exportsTableBody.innerHTML = list
      .map(
        (r) => `
        <tr>
          <td>${r.name}</td>
          <td><span class="fmt-pill ${r.fmtClass}">${r.format}</span></td>
          <td>${r.date}</td>
          <td>${r.by}</td>
          <td><span class="ready-status-pill">${r.status}</span></td>
          <td class="col-action">
            <button type="button" class="download-row-btn" data-dl="${r.id}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              <span>Download</span>
            </button>
          </td>
        </tr>`
      )
      .join("");
  }

  // Export CSV button
  document.getElementById("exportCsvBtn").addEventListener("click", () => {
    const dateLabel = dateFilter.options[dateFilter.selectedIndex].text;
    const filename = `trywise-finai-${projectFilter.value}-${dateFilter.value}.csv`;
    triggerCsvDownload(filename);
    addExportRecord(`Expense Export - ${dateLabel}`, "CSV");
    showToast(`Exported ${filename} and logged to Recent Exports History.`);
  });

  // Download PDF Report button
  document.getElementById("downloadPdfBtn").addEventListener("click", () => {
    const dateLabel = dateFilter.options[dateFilter.selectedIndex].text;
    addExportRecord(`Executive Expense Report - ${dateLabel}`, "PDF");
    openModal(
      "PDF Report Generated",
      `Audit-ready summary for ${dateLabel} (${kpiSpendVal.textContent}, ${kpiRecordsVal.textContent}) has been added to Recent Exports History.`,
      { primaryText: "Print / Save PDF", secondaryText: "Close", onPrimary: () => window.print() }
    );
  });

  // Quick Report Templates Generate buttons
  document.querySelectorAll(".generate-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tpl = btn.dataset.template;
      const fmt = btn.dataset.format;
      const dateLabel = dateFilter.options[dateFilter.selectedIndex].text;
      addExportRecord(`${tpl} - ${dateLabel}`, fmt);
      showToast(`Generated "${tpl}" (${fmt}) — ready to download.`);
    });
  });

  // Download row button
  exportsTableBody.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-dl]");
    if (!btn) return;
    const rec = exportsHistory.find((r) => r.id === btn.dataset.dl);
    if (!rec) return;
    if (rec.format === "CSV") {
      triggerCsvDownload(`${rec.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`);
    }
    showToast(`Downloading "${rec.name}" (${rec.format})...`);
  });

  // Filters & Search
  [dateFilter, projectFilter, categoryFilter, statusFilter].forEach((sel) => {
    sel.addEventListener("change", updateFilteredKPIs);
  });

  reportsSearchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    renderHistory();
  });

  // Sidebar Navigation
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
      if (target === "Reports & Export") return;
      if (target === "Settings") {
        window.location.href = "settings.html";
        return;
      }
      showToast(`${target} page isn't added yet. Send that screen design whenever ready!`);
    });
  });

  document.getElementById("notifBtn").addEventListener("click", () => {
    showToast("All 4 recent exports are verified and ready for download.");
  });

  document.getElementById("switchViewBtn").addEventListener("click", () => {
    window.location.href = "employee-dashboard.html";
  });

  function confirmSignOut() {
    openModal("Sign Out?", "Return to the TRY WISE | FinAI login screen?", {
      primaryText: "Sign Out",
      secondaryText: "Cancel",
      onPrimary: () => {
        window.location.href = "index.html";
      },
    });
  }

  document.getElementById("profileMenu").addEventListener("click", confirmSignOut);
  document.getElementById("demoModeBtn").addEventListener("click", confirmSignOut);

  updateFilteredKPIs();
  renderHistory();
})();

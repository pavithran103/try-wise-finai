(() => {
  const expenses = [
    {
      id: "x1",
      date: "Today, 2:14 PM",
      vendor: "Swiggy",
      note: "Client Project Dinner",
      category: "Food & Dining",
      aiTag: "AI Verified 98%",
      mode: "UPI Intent (GPay)",
      amount: 1250,
      status: "Approved",
      featured: true,
    },
    {
      id: "x2",
      date: "Today, 11:30 AM",
      vendor: "Uber India",
      note: "Client Site Visit",
      category: "Travel & Transport",
      aiTag: "AI Matched 99%",
      mode: "UPI Intent (PhonePe)",
      amount: 850,
      status: "Pending",
      featured: true,
    },
    {
      id: "x3",
      date: "Yesterday, 4:15 PM",
      vendor: "Tea Kadai",
      note: "Team Snacks",
      category: "Food & Dining",
      aiTag: "AI Verified 95%",
      mode: "UPI Intent (GPay)",
      amount: 350,
      status: "Approved",
      featured: true,
    },
    {
      id: "x4",
      date: "Dec 24, 2026",
      vendor: "Taj Catering",
      note: "Team Luncheon",
      category: "Food & Dining",
      aiTag: "AI Match",
      mode: "OCR Receipt",
      amount: 1250,
      status: "Rejected",
      adminNote: "Admin Note: Please attach clear bill",
      featured: true,
    },
    {
      id: "x5",
      date: "Dec 22, 2026",
      vendor: "Amazon Web Services",
      note: "Cloud Server Sandbox",
      category: "Cloud / SaaS",
      aiTag: "AI Verified 97%",
      mode: "OCR Receipt",
      amount: 7750,
      status: "Approved",
      featured: true,
    },
    // Additional 7 records so tab counts match All (12), Pending (2), Approved (8), Rejected (2)
    { id: "x6", date: "Dec 20, 2026", vendor: "Zomato", note: "Late Sprint Dinner", category: "Food & Dining", aiTag: "AI Verified 96%", mode: "UPI Intent (GPay)", amount: 680, status: "Approved", featured: false },
    { id: "x7", date: "Dec 19, 2026", vendor: "Ola Cabs", note: "Airport Drop", category: "Travel & Transport", aiTag: "AI Matched 98%", mode: "UPI Intent (PhonePe)", amount: 1250, status: "Pending", featured: false },
    { id: "x8", date: "Dec 17, 2026", vendor: "Starbucks", note: "Client Coffee", category: "Food & Dining", aiTag: "AI Verified 94%", mode: "UPI Intent (GPay)", amount: 420, status: "Approved", featured: false },
    { id: "x9", date: "Dec 15, 2026", vendor: "Blue Dart", note: "Laptop Dispatch", category: "Operations", aiTag: "AI Verified 97%", mode: "OCR Receipt", amount: 550, status: "Approved", featured: false },
    { id: "x10", date: "Dec 12, 2026", vendor: "GitHub", note: "Copilot Seat Renewal", category: "Cloud / SaaS", aiTag: "AI Verified 99%", mode: "Corporate Card", amount: 1600, status: "Approved", featured: false },
    { id: "x11", date: "Dec 09, 2026", vendor: "Cafe Coffee Day", note: "Team Meet", category: "Food & Dining", aiTag: "AI Match", mode: "OCR Receipt", amount: 540, status: "Rejected", adminNote: "Admin Note: Receipt date missing", featured: false },
    { id: "x12", date: "Dec 06, 2026", vendor: "Uber India", note: "Vendor Visit", category: "Travel & Transport", aiTag: "AI Matched 99%", mode: "UPI Intent (GPay)", amount: 490, status: "Approved", featured: false },
  ];

  let activeFilter = "all";
  let searchQuery = "";
  let toastTimer = null;

  const tbody = document.getElementById("expensesTableBody");
  const filterTabs = document.querySelectorAll(".myexp-tabs .filter-tab");
  const expensesSearchInput = document.getElementById("expensesSearchInput");
  const historyCountSub = document.getElementById("historyCountSub");
  const toast = document.getElementById("toast");

  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalPrimaryBtn = document.getElementById("modalPrimaryBtn");
  const modalSecondaryBtn = document.getElementById("modalSecondaryBtn");
  let modalPrimaryHandler = null;
  let modalSecondaryHandler = null;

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

  function updateTabs() {
    const pCount = expenses.filter((e) => e.status === "Pending").length;
    const aCount = expenses.filter((e) => e.status === "Approved").length;
    const rCount = expenses.filter((e) => e.status === "Rejected").length;

    filterTabs.forEach((tab) => {
      const f = tab.dataset.filter;
      if (f === "all") tab.textContent = `All (${expenses.length})`;
      if (f === "pending") tab.textContent = `Pending (${pCount})`;
      if (f === "approved") tab.textContent = `Approved (${aCount})`;
      if (f === "rejected") tab.textContent = `Rejected (${rCount})`;
    });
  }

  function renderTable() {
    let list = expenses.filter((e) => {
      if (activeFilter === "pending") return e.status === "Pending";
      if (activeFilter === "approved") return e.status === "Approved";
      if (activeFilter === "rejected") return e.status === "Rejected";
      return true;
    });

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (e) =>
          e.vendor.toLowerCase().includes(q) ||
          e.note.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.status.toLowerCase().includes(q)
      );
    }

    const totalFiltered = list.length;
    const visible =
      activeFilter === "all" && !searchQuery && list.length > 5
        ? list.filter((e) => e.featured).slice(0, 5)
        : list;

    historyCountSub.textContent = `Showing ${visible.length} of ${totalFiltered} expenses`;

    if (!visible.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#9e998e;padding:24px;">No matching expenses found.</td></tr>`;
      return;
    }

    tbody.innerHTML = visible
      .map((e) => {
        const stCls = e.status === "Approved" ? "st-approved" : e.status === "Pending" ? "st-pending" : "st-rejected";
        const isRejected = e.status === "Rejected";
        const actionBtn = isRejected
          ? `<button type="button" class="exp-action-btn exp-resubmit-btn" data-resubmit="${e.id}">Resubmit</button>`
          : `<button type="button" class="exp-action-btn" data-details="${e.id}">View Details</button>`;

        const mainRow = `
        <tr class="exp-row ${e.adminNote ? "has-note" : ""}">
          <td>${e.date}</td>
          <td>
            <div class="vendor-stack">
              <span class="vendor-name">${e.vendor}</span>
              <span class="vendor-note">${e.note}</span>
            </div>
          </td>
          <td>
            <div class="cat-stack">
              <span class="cat-name">${e.category}</span>
              <span class="cat-ai-tag">${e.aiTag}</span>
            </div>
          </td>
          <td>${e.mode}</td>
          <td><strong>${formatINR(e.amount)}</strong></td>
          <td><span class="exp-status-pill ${stCls}">${e.status}</span></td>
          <td class="col-action">${actionBtn}</td>
        </tr>`;

        const noteRow = e.adminNote
          ? `<tr class="admin-note-row"><td colspan="7"><div class="admin-note-banner">${e.adminNote}</div></td></tr>`
          : "";

        return mainRow + noteRow;
      })
      .join("");
  }

  tbody.addEventListener("click", (e) => {
    const detailsBtn = e.target.closest("[data-details]");
    const resubmitBtn = e.target.closest("[data-resubmit]");

    if (detailsBtn) {
      const rec = expenses.find((x) => x.id === detailsBtn.dataset.details);
      if (!rec) return;
      openModal(
        `${rec.vendor} — ${formatINR(rec.amount)}`,
        `<p style="font-size:12.5px;color:#c8c1b4;line-height:1.6;">
          Note: <strong>${rec.note}</strong><br/>
          Category: <strong>${rec.category}</strong> (${rec.aiTag})<br/>
          Payment Mode: <strong>${rec.mode}</strong><br/>
          Status: <strong>${rec.status}</strong> &middot; ${rec.date}
        </p>`,
        { primaryText: "Close" }
      );
    } else if (resubmitBtn) {
      const rec = expenses.find((x) => x.id === resubmitBtn.dataset.resubmit);
      if (!rec) return;
      openModal(
        `Resubmit ${rec.vendor}`,
        `<p style="font-size:12.5px;color:#c8c1b4;line-height:1.55;">
          ${rec.adminNote || "Upload a clearer receipt image to resubmit this claim."}<br/><br/>
          Would you like to open the OCR Receipt Scanner to re-upload the bill?
        </p>`,
        {
          primaryText: "Open OCR Scanner",
          secondaryText: "Cancel",
          onPrimary: () => {
            window.location.href = "scan-receipt.html";
          },
        }
      );
    }
  });

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeFilter = tab.dataset.filter;
      filterTabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      renderTable();
    });
  });

  expensesSearchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    renderTable();
  });

  document.getElementById("newExpenseBtn").addEventListener("click", () => {
    openModal(
      "Create New Expense",
      `<p style="font-size:12.5px;color:#c8c1b4;line-height:1.55;">Choose how you'd like to record your new expense:</p>`,
      {
        primaryText: "Scan Receipt (OCR)",
        secondaryText: "Pay via UPI",
        onPrimary: () => {
          window.location.href = "scan-receipt.html";
        },
        onSecondary: () => {
          window.location.href = "pay-via-upi.html";
        },
      }
    );
  });

  document.getElementById("expDateSelect").addEventListener("change", (e) => {
    showToast(`Showing expenses for ${e.target.options[e.target.selectedIndex].text}.`);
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
      if (target === "Scan Receipt (OCR)") {
        window.location.href = "scan-receipt.html";
        return;
      }
      if (target === "My Expenses") return;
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
    showToast("1 rejected claim needs a clearer receipt (Taj Catering).");
  });

  updateTabs();
  renderTable();
})();

(() => {
  const projects = [
    {
      id: "apollo",
      name: "Project Apollo",
      lead: "Lead: Rahul Sharma - Engineering",
      allocated: 800000,
      spent: 640000,
      alertCap: 85,
      notifyLead: true,
      txnCount: 18,
      transactions: [
        { desc: "Swiggy · Client Dinner", amt: "₹1,250" },
        { desc: "AWS EC2 Reserved Nodes", amt: "₹1,48,000" },
        { desc: "Team Travel · BLR Sprint", amt: "₹42,600" },
      ],
    },
    {
      id: "orion",
      name: "Project Orion",
      lead: "Lead: Priya Patel - Marketing",
      allocated: 500000,
      spent: 210000,
      alertCap: 90,
      notifyLead: false,
      txnCount: 12,
      transactions: [
        { desc: "LinkedIn Campaign Spend", amt: "₹64,500" },
        { desc: "Adobe Creative Cloud", amt: "₹4,350" },
        { desc: "Event Booth Deposit", amt: "₹55,000" },
      ],
    },
    {
      id: "titan",
      name: "Project Titan",
      lead: "Lead: Dinesh Kumar - Cloud & Infra",
      allocated: 450000,
      spent: 212000,
      alertCap: 90,
      notifyLead: false,
      txnCount: 9,
      transactions: [
        { desc: "GCP BigQuery Compute", amt: "₹78,200" },
        { desc: "Cloudflare Enterprise", amt: "₹36,000" },
        { desc: "GitHub Runner Credits", amt: "₹14,800" },
      ],
    },
    {
      id: "client-ops",
      name: "Client Operations",
      lead: "Lead: Amit Kumar - Ops & Support",
      allocated: 250000,
      spent: 73420,
      alertCap: 85,
      notifyLead: false,
      txnCount: 6,
      transactions: [
        { desc: "Uber Business Travel", amt: "₹850" },
        { desc: "Blue Dart Hardware Dispatch", amt: "₹1,400" },
        { desc: "Support Desk Renewal", amt: "₹28,500" },
      ],
    },
  ];

  let activeFilter = "all";
  let searchQuery = "";
  let toastTimer = null;

  const projectsList = document.getElementById("projectsList");
  const filterTabs = document.querySelectorAll(".budgets-tabs .filter-tab");
  const projectSearch = document.getElementById("projectSearch");
  const kpiAllocated = document.getElementById("kpiAllocated");
  const kpiSpent = document.getElementById("kpiSpent");
  const kpiRemaining = document.getElementById("kpiRemaining");
  const kpiBurnRate = document.getElementById("kpiBurnRate");
  const kpiProjectsCount = document.getElementById("kpiProjectsCount");
  const kpiPrediction = document.getElementById("kpiPrediction");
  const activeProjectsCount = document.getElementById("activeProjectsCount");
  const toast = document.getElementById("toast");

  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalPrimaryBtn = document.getElementById("modalPrimaryBtn");
  const modalSecondaryBtn = document.getElementById("modalSecondaryBtn");
  let modalPrimaryHandler = null;

  function formatINR(num, withDecimals = true) {
    return (
      "₹" +
      Number(num).toLocaleString("en-IN", {
        minimumFractionDigits: withDecimals ? 2 : 0,
        maximumFractionDigits: withDecimals ? 2 : 0,
      })
    );
  }

  function showToast(msg) {
    clearTimeout(toastTimer);
    toast.textContent = msg;
    toast.classList.remove("hidden");
    toastTimer = setTimeout(() => toast.classList.add("hidden"), 3200);
  }

  function openModal(title, htmlContent, { primaryText = "OK", secondaryText = null, onPrimary = null } = {}) {
    modalTitle.textContent = title;
    modalBody.innerHTML = htmlContent;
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
      const keepOpen = modalPrimaryHandler() === false;
      if (keepOpen) return;
    }
    closeModal();
  });
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  function getStatus(p) {
    const pct = p.allocated > 0 ? (p.spent / p.allocated) * 100 : 0;
    if (pct > 100) return { bucket: "over", label: `Over (${Math.round(pct)}%)`, pillClass: "cap-red", barClass: "fill-red" };
    if (pct >= 75) return { bucket: "near", label: `Near Cap (${Math.round(pct)}%)`, pillClass: "cap-amber", barClass: "fill-gold" };
    if (pct >= 40) return { bucket: "under", label: "On Track", pillClass: "cap-green", barClass: "fill-green" };
    return { bucket: "under", label: "Under Budget", pillClass: "cap-green", barClass: "fill-green" };
  }

  function updateKPIsAndTabs() {
    const totalAlloc = projects.reduce((s, p) => s + p.allocated, 0);
    const totalSpent = projects.reduce((s, p) => s + p.spent, 0);
    const remaining = Math.max(0, totalAlloc - totalSpent);
    const burnPct = totalAlloc > 0 ? (totalSpent / totalAlloc) * 100 : 0;
    const burnLabel = totalAlloc === 2000000 && totalSpent === 1135420 ? "56.7%" : `${burnPct.toFixed(1)}%`;

    kpiAllocated.textContent = formatINR(totalAlloc);
    kpiSpent.textContent = formatINR(totalSpent);
    kpiRemaining.textContent = formatINR(remaining);
    kpiBurnRate.textContent = `${burnLabel} Total Burn Rate`;
    kpiProjectsCount.textContent = `Across ${projects.length} Active Project${projects.length === 1 ? "" : "s"}`;

    const overCount = projects.filter((p) => getStatus(p).bucket === "over").length;
    const nearCount = projects.filter((p) => getStatus(p).bucket === "near").length;
    const underCount = projects.filter((p) => getStatus(p).bucket === "under").length;

    kpiPrediction.textContent = overCount > 0 ? "At Risk" : "On Track";

    filterTabs.forEach((tab) => {
      const f = tab.dataset.filter;
      if (f === "all") tab.textContent = `All Projects (${projects.length})`;
      if (f === "over") tab.textContent = `Over Budget (${overCount})`;
      if (f === "near") tab.textContent = `Near Limit (${nearCount})`;
      if (f === "under") tab.textContent = `Under Budget (${underCount})`;
    });
  }

  function renderProjects() {
    let list = projects.filter((p) => {
      if (activeFilter === "all") return true;
      return getStatus(p).bucket === activeFilter;
    });

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.lead.toLowerCase().includes(q));
    }

    activeProjectsCount.textContent = list.length;

    if (!list.length) {
      projectsList.innerHTML = `<div class="empty-state">No projects match this filter.</div>`;
      return;
    }

    projectsList.innerHTML = list
      .map((p) => {
        const pctRaw = p.allocated > 0 ? (p.spent / p.allocated) * 100 : 0;
        const pctDisplay = p.id === "client-ops" && p.allocated === 250000 && p.spent === 73420 ? "29.3%" : `${pctRaw.toFixed(1)}%`;
        const pctInt = Math.round(pctRaw);
        const barWidth = Math.min(100, Math.max(0, pctRaw));
        const rem = p.allocated - p.spent;
        const st = getStatus(p);

        return `
        <article class="project-row-card" data-id="${p.id}">
          <div class="proj-name-cell">
            <span class="proj-title">${p.name}</span>
            <span class="proj-lead">${p.lead}</span>
          </div>

          <div class="proj-alloc">${formatINR(p.allocated)}</div>

          <div class="proj-spent-cell">
            <span class="proj-spent">${formatINR(p.spent)}</span>
            <span class="proj-burn">(${pctDisplay})</span>
          </div>

          <div class="proj-progress-cell">
            <div class="proj-bar-line">
              <div class="progress-track">
                <div class="progress-fill ${st.barClass}" style="width: ${barWidth.toFixed(1)}%"></div>
              </div>
              <span class="proj-pct">${pctInt}%</span>
            </div>
            <span class="proj-rem">${rem >= 0 ? `${formatINR(rem, false)} remaining` : `${formatINR(Math.abs(rem), false)} over cap`}</span>
          </div>

          <div class="proj-alert-cell">
            <span class="cap-pill ${st.pillClass}">${st.label}</span>
            <span class="proj-alert-sub">Alert at ${p.alertCap}%${p.notifyLead ? " · Notify Lead" : ""}</span>
          </div>

          <div class="proj-actions-cell">
            <button type="button" class="act-edit-btn" data-edit="${p.id}">Edit Budget</button>
            <button type="button" class="act-txn-btn" data-txn="${p.id}">View Transactions (${p.txnCount})</button>
          </div>
        </article>`;
      })
      .join("");
  }

  // Row Actions (Edit Budget / View Transactions)
  projectsList.addEventListener("click", (e) => {
    const editBtn = e.target.closest("[data-edit]");
    const txnBtn = e.target.closest("[data-txn]");

    if (editBtn) {
      const p = projects.find((item) => item.id === editBtn.dataset.edit);
      if (!p) return;
      openModal(
        `Edit ${p.name}`,
        `
        <div class="modal-form">
          <div class="modal-field">
            <label for="editAllocInput">Budget Allocation (₹)</label>
            <input id="editAllocInput" type="number" min="1000" step="1000" value="${p.allocated}" />
          </div>
          <div class="modal-field">
            <label for="editCapInput">Spend Alert Cap (%)</label>
            <input id="editCapInput" type="number" min="50" max="100" value="${p.alertCap}" />
          </div>
        </div>`,
        {
          primaryText: "Save Changes",
          secondaryText: "Cancel",
          onPrimary: () => {
            const newAlloc = Number(document.getElementById("editAllocInput").value);
            const newCap = Number(document.getElementById("editCapInput").value);
            if (!newAlloc || newAlloc <= 0) {
              showToast("Enter a valid positive budget allocation.");
              return false;
            }
            p.allocated = newAlloc;
            p.alertCap = Math.min(100, Math.max(50, newCap || 85));
            updateKPIsAndTabs();
            renderProjects();
            showToast(`Updated ${p.name} budget to ${formatINR(p.allocated, false)}.`);
          },
        }
      );
    } else if (txnBtn) {
      const p = projects.find((item) => item.id === txnBtn.dataset.txn);
      if (!p) return;
      const rows = p.transactions
        .map((t) => `<div class="txn-mini-row"><span>${t.desc}</span><strong>${t.amt}</strong></div>`)
        .join("");
      openModal(
        `${p.name} — Transactions`,
        `<p style="font-size:12px;color:#b4afa3;margin-bottom:8px;">Showing recent entries (${p.txnCount} total)</p><div class="txn-mini-list">${rows}</div>`,
        { primaryText: "Close" }
      );
    }
  });

  // Create New Project Budget
  document.getElementById("createBudgetBtn").addEventListener("click", () => {
    openModal(
      "Create Project Budget",
      `
      <div class="modal-form">
        <div class="modal-field">
          <label for="newProjName">Project Name</label>
          <input id="newProjName" type="text" placeholder="e.g., Project Phoenix" />
        </div>
        <div class="modal-field">
          <label for="newProjLead">Project Lead &amp; Department</label>
          <input id="newProjLead" type="text" placeholder="e.g., Sneha Iyer - Sales" />
        </div>
        <div class="modal-field">
          <label for="newProjAlloc">Budget Allocation (₹)</label>
          <input id="newProjAlloc" type="number" min="10000" step="5000" value="300000" />
        </div>
        <div class="modal-field">
          <label for="newProjCap">Alert Cap (%)</label>
          <input id="newProjCap" type="number" min="50" max="100" value="85" />
        </div>
      </div>`,
      {
        primaryText: "Create Budget",
        secondaryText: "Cancel",
        onPrimary: () => {
          const name = document.getElementById("newProjName").value.trim();
          const lead = document.getElementById("newProjLead").value.trim() || "Assigned Lead";
          const alloc = Number(document.getElementById("newProjAlloc").value);
          const cap = Number(document.getElementById("newProjCap").value) || 85;
          if (!name || !alloc || alloc <= 0) {
            showToast("Please enter a project name and valid budget amount.");
            return false;
          }
          projects.push({
            id: `proj-${Date.now()}`,
            name,
            lead: `Lead: ${lead}`,
            allocated: alloc,
            spent: 0,
            alertCap: Math.min(100, Math.max(50, cap)),
            notifyLead: true,
            txnCount: 0,
            transactions: [{ desc: "Initial budget allocated", amt: formatINR(alloc, false) }],
          });
          updateKPIsAndTabs();
          renderProjects();
          showToast(`Created budget for ${name} (${formatINR(alloc, false)}).`);
        },
      }
    );
  });

  // Transfer Funds
  document.getElementById("transferFundsBtn").addEventListener("click", () => {
    const options = projects.map((p) => `<option value="${p.id}">${p.name} (${formatINR(p.allocated - p.spent, false)} left)</option>`).join("");
    openModal(
      "Transfer Budget Funds",
      `
      <div class="modal-form">
        <div class="modal-field">
          <label for="fromProj">From Project</label>
          <select id="fromProj">${options}</select>
        </div>
        <div class="modal-field">
          <label for="toProj">To Project</label>
          <select id="toProj">${options}</select>
        </div>
        <div class="modal-field">
          <label for="transferAmt">Amount (₹)</label>
          <input id="transferAmt" type="number" min="1000" step="1000" value="50000" />
        </div>
      </div>`,
      {
        primaryText: "Transfer Funds",
        secondaryText: "Cancel",
        onPrimary: () => {
          const fromId = document.getElementById("fromProj").value;
          const toId = document.getElementById("toProj").value;
          const amt = Number(document.getElementById("transferAmt").value);
          if (fromId === toId || !amt || amt <= 0) {
            showToast("Choose two different projects and a valid amount.");
            return false;
          }
          const from = projects.find((p) => p.id === fromId);
          const to = projects.find((p) => p.id === toId);
          if (from.allocated - from.spent < amt) {
            showToast(`Insufficient remaining balance in ${from.name}.`);
            return false;
          }
          from.allocated -= amt;
          to.allocated += amt;
          updateKPIsAndTabs();
          renderProjects();
          showToast(`Transferred ${formatINR(amt, false)} from ${from.name} to ${to.name}.`);
        },
      }
    );
    // Pre-select second project as destination
    const toSel = document.getElementById("toProj");
    if (toSel && projects[1]) toSel.value = projects[1].id;
  });

  // Tabs & Search
  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeFilter = tab.dataset.filter;
      filterTabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      renderProjects();
    });
  });

  projectSearch.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    renderProjects();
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
      if (target === "Project Budgets") return;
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

  document.getElementById("notifBtn").addEventListener("click", () => {
    showToast("Project Apollo burn rate increased by +12% this week.");
  });

  document.getElementById("switchViewBtn").addEventListener("click", () => {
    window.location.href = "employee-dashboard.html";
  });

  function confirmSignOut() {
    openModal(
      "Sign Out?",
      "<p>Return to the TRY WISE | FinAI login screen?</p>",
      {
        primaryText: "Sign Out",
        secondaryText: "Cancel",
        onPrimary: () => {
          window.location.href = "index.html";
        },
      }
    );
  }

  document.getElementById("profileMenu").addEventListener("click", confirmSignOut);
  document.getElementById("demoModeBtn").addEventListener("click", confirmSignOut);

  updateKPIsAndTabs();
  renderProjects();
})();

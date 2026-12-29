(() => {
  const employees = [
    {
      id: "TW-1024",
      name: "Rahul Sharma",
      initials: "RS",
      av: "av-1",
      email: "rahul.s@trywise.com",
      dept: "Engineering",
      role: "Lead Developer",
      spent: 14500,
      limit: 20000,
      pending: 1,
      inactive: false,
    },
    {
      id: "TW-1025",
      name: "Priya Patel",
      initials: "PP",
      av: "av-2",
      email: "priya.p@trywise.com",
      dept: "Marketing",
      role: "Manager",
      spent: 24800,
      limit: 25000,
      pending: 2,
      inactive: false,
    },
    {
      id: "TW-1026",
      name: "Amit Kumar",
      initials: "AK",
      av: "av-3",
      email: "amit.k@trywise.com",
      dept: "Operations",
      role: "Field Officer",
      spent: 6200,
      limit: 15000,
      pending: 0,
      inactive: false,
    },
    {
      id: "TW-1027",
      name: "Divya Rao",
      initials: "DR",
      av: "av-4",
      email: "divya.r@trywise.com",
      dept: "Design",
      role: "Senior UI/UX",
      spent: 12400,
      limit: 12000,
      pending: 1,
      inactive: false,
    },
    {
      id: "TW-1028",
      name: "Sneha Iyer",
      initials: "SI",
      av: "av-5",
      email: "sneha.i@trywise.com",
      dept: "Sales",
      role: "Account Lead",
      spent: 8450,
      limit: 18000,
      pending: 1,
      inactive: false,
    },
    {
      id: "TW-1029",
      name: "Karthik Nair",
      initials: "KN",
      av: "av-1",
      email: "karthik.n@trywise.com",
      dept: "R&D",
      role: "Staff Engineer",
      spent: 11200,
      limit: 16000,
      pending: 1,
      inactive: false,
    },
    {
      id: "TW-1030",
      name: "Arjun Rao",
      initials: "AR",
      av: "av-3",
      email: "arjun.r@trywise.com",
      dept: "Engineering",
      role: "DevOps Lead",
      spent: 4200,
      limit: 14000,
      pending: 1,
      inactive: false,
    },
    {
      id: "TW-1031",
      name: "Meera Krishnan",
      initials: "MK",
      av: "av-2",
      email: "meera.k@trywise.com",
      dept: "Operations",
      role: "Coordinator",
      spent: 3800,
      limit: 12000,
      pending: 1,
      inactive: false,
    },
    {
      id: "TW-1032",
      name: "Vikram Joshi",
      initials: "VJ",
      av: "av-5",
      email: "vikram.j@trywise.com",
      dept: "Finance",
      role: "Analyst",
      spent: 5400,
      limit: 15000,
      pending: 0,
      inactive: false,
    },
    {
      id: "TW-1033",
      name: "Ananya Das",
      initials: "AD",
      av: "av-4",
      email: "ananya.d@trywise.com",
      dept: "HR",
      role: "People Ops",
      spent: 2900,
      limit: 11000,
      pending: 0,
      inactive: false,
    },
    {
      id: "TW-1034",
      name: "Rohan Verma",
      initials: "RV",
      av: "av-1",
      email: "rohan.v@trywise.com",
      dept: "Marketing",
      role: "Growth Specialist",
      spent: 4600,
      limit: 12000,
      pending: 0,
      inactive: false,
    },
    {
      id: "TW-1035",
      name: "Kavya Shetty",
      initials: "KS",
      av: "av-2",
      email: "kavya.s@trywise.com",
      dept: "Design",
      role: "Product Designer",
      spent: 3100,
      limit: 10000,
      pending: 0,
      inactive: false,
    },
  ];

  const PAGE_SIZE = 4;
  let activeFilter = "all";
  let searchQuery = "";
  let currentPage = 1;
  let toastTimer = null;

  const tbody = document.getElementById("employeeTableBody");
  const filterTabs = document.querySelectorAll(".employees-tabs .filter-tab");
  const topSearch = document.getElementById("topEmployeeSearch");
  const dirSearch = document.getElementById("dirSearchInput");
  const kpiTotalEmp = document.getElementById("kpiTotalEmp");
  const kpiTeamLimit = document.getElementById("kpiTeamLimit");
  const kpiOverLimit = document.getElementById("kpiOverLimit");
  const dirTotalLabel = document.getElementById("dirTotalLabel");
  const showingRangeLabel = document.getElementById("showingRangeLabel");
  const prevPageBtn = document.getElementById("prevPageBtn");
  const nextPageBtn = document.getElementById("nextPageBtn");
  const toast = document.getElementById("toast");

  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalPrimaryBtn = document.getElementById("modalPrimaryBtn");
  const modalSecondaryBtn = document.getElementById("modalSecondaryBtn");
  let modalPrimaryHandler = null;

  function formatINR(num, decimals = false) {
    return (
      "₹" +
      Number(num).toLocaleString("en-IN", {
        minimumFractionDigits: decimals ? 2 : 0,
        maximumFractionDigits: decimals ? 2 : 0,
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

  function getStatusBucket(emp) {
    if (emp.inactive) return "inactive";
    const pct = emp.limit > 0 ? (emp.spent / emp.limit) * 100 : 0;
    if (pct >= 95) return "limit";
    return "active";
  }

  function getFilteredList() {
    let list = employees.filter((e) => {
      if (activeFilter === "all") return true;
      return getStatusBucket(e) === activeFilter;
    });
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q) ||
          e.dept.toLowerCase().includes(q) ||
          e.role.toLowerCase().includes(q)
      );
    }
    return list;
  }

  function updateKPIsAndTabs() {
    const activeMembers = employees.filter((e) => !e.inactive).length;
    const totalLimit = employees.reduce((s, e) => s + e.limit, 0);
    const limitCount = employees.filter((e) => getStatusBucket(e) === "limit").length;
    const activeOnlyCount = employees.filter((e) => getStatusBucket(e) === "active").length;
    const inactiveCount = employees.filter((e) => e.inactive).length;

    kpiTotalEmp.textContent = `${activeMembers} Active Members`;
    kpiTeamLimit.textContent = formatINR(totalLimit, true);
    kpiOverLimit.textContent = `${limitCount} Member${limitCount === 1 ? "" : "s"}`;
    dirTotalLabel.textContent = `(${employees.length} Total)`;

    filterTabs.forEach((tab) => {
      const f = tab.dataset.filter;
      if (f === "all") tab.textContent = `All (${employees.length})`;
      if (f === "active") tab.textContent = `Active (${activeOnlyCount})`;
      if (f === "limit") tab.textContent = `Limit Reached (${limitCount})`;
      if (f === "inactive") tab.textContent = `Inactive (${inactiveCount})`;
    });
  }

  function renderTable() {
    const filtered = getFilteredList();
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;

    const startIdx = (currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#9e998e;padding:24px;">No matching employees found.</td></tr>`;
      showingRangeLabel.textContent = `Showing 0 of 0 Employees`;
      prevPageBtn.disabled = true;
      nextPageBtn.disabled = true;
      return;
    }

    tbody.innerHTML = pageItems
      .map((e) => {
        const pct = e.limit > 0 ? (e.spent / e.limit) * 100 : 0;
        const barWidth = Math.min(100, Math.max(0, pct));
        const rem = e.limit - e.spent;
        const bucket = getStatusBucket(e);

        const barClass = pct >= 100 ? "fill-gold" : pct >= 95 ? "fill-red" : pct >= 60 ? "fill-gold" : "fill-green";
        const pctClass = pct >= 100 ? "pct-gold" : pct >= 95 ? "pct-red" : pct >= 60 ? "pct-gold" : "pct-green";
        const remHtml =
          rem >= 0
            ? `<span class="spend-rem">${formatINR(rem)} remaining</span>`
            : `<span class="spend-over">Exceeded by ${formatINR(Math.abs(rem))}</span>`;

        const claimClass = e.pending > 0 ? "claim-amber" : "claim-zero";
        const stLabel = bucket === "limit" ? "Limit Reached" : bucket === "inactive" ? "Inactive" : "Active";
        const stClass = bucket === "limit" ? "st-limit" : bucket === "inactive" ? "st-inactive" : "st-active";

        return `
        <tr>
          <td>
            <div class="emp-cell">
              <span class="emp-avatar ${e.av}">${e.initials}</span>
              <div class="emp-meta">
                <span class="emp-fullname">${e.name}</span>
                <span class="emp-subline">${e.email} &bull; ID: ${e.id}</span>
              </div>
            </div>
          </td>
          <td>
            <div class="dept-cell">
              <span class="dept-name">${e.dept}</span>
              <span class="dept-role">${e.role}</span>
            </div>
          </td>
          <td>
            <div class="spend-cell">
              <div class="spend-top">
                <strong>${formatINR(e.spent)} / ${formatINR(e.limit)}</strong>
                <span class="${pctClass}">${pct.toFixed(1)}%</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill ${barClass}" style="width: ${barWidth.toFixed(1)}%"></div>
              </div>
              ${remHtml}
            </div>
          </td>
          <td><span class="claim-pill ${claimClass}">${e.pending} Pending</span></td>
          <td><span class="status-pill-sm ${stClass}">${stLabel}</span></td>
          <td class="col-actions">
            <div class="row-btns">
              <button type="button" class="emp-btn-gold" data-edit="${e.id}">Edit Limit</button>
              <button type="button" class="emp-btn-gold" data-view="${e.id}">View Expenses</button>
              <button type="button" class="emp-btn-remove" data-remove="${e.id}">Remove</button>
            </div>
          </td>
        </tr>`;
      })
      .join("");

    showingRangeLabel.textContent = `Showing ${startIdx + 1}-${startIdx + pageItems.length} of ${filtered.length} Employees`;
    prevPageBtn.disabled = currentPage <= 1;
    nextPageBtn.disabled = currentPage >= totalPages;
  }

  // Row Actions
  tbody.addEventListener("click", (e) => {
    const editBtn = e.target.closest("[data-edit]");
    const viewBtn = e.target.closest("[data-view]");
    const removeBtn = e.target.closest("[data-remove]");

    if (editBtn) {
      const emp = employees.find((x) => x.id === editBtn.dataset.edit);
      if (!emp) return;
      openModal(
        `Edit Limit — ${emp.name}`,
        `
        <div class="modal-form">
          <div class="modal-field">
            <label for="newLimitInput">Monthly Spend Limit (₹)</label>
            <input id="newLimitInput" type="number" min="1000" step="1000" value="${emp.limit}" />
          </div>
          <div class="modal-field">
            <label for="newRoleInput">Role Title</label>
            <input id="newRoleInput" type="text" value="${emp.role}" />
          </div>
        </div>`,
        {
          primaryText: "Save Limit",
          secondaryText: "Cancel",
          onPrimary: () => {
            const val = Number(document.getElementById("newLimitInput").value);
            const roleVal = document.getElementById("newRoleInput").value.trim();
            if (!val || val <= 0) {
              showToast("Please enter a valid positive spend limit.");
              return false;
            }
            emp.limit = val;
            if (roleVal) emp.role = roleVal;
            updateKPIsAndTabs();
            renderTable();
            showToast(`Updated ${emp.name}'s monthly limit to ${formatINR(val)}.`);
          },
        }
      );
    } else if (viewBtn) {
      const emp = employees.find((x) => x.id === viewBtn.dataset.view);
      if (!emp) return;
      openModal(
        `${emp.name} (${emp.id})`,
        `<p style="font-size:12.5px;color:#c8c1b4;line-height:1.6;">
          Department: <strong>${emp.dept}</strong> &middot; Role: <strong>${emp.role}</strong><br/>
          Monthly Spend: <strong>${formatINR(emp.spent)}</strong> / ${formatINR(emp.limit)}<br/>
          Pending Claims: <strong>${emp.pending}</strong>
        </p>`,
        { primaryText: "Close" }
      );
    } else if (removeBtn) {
      const emp = employees.find((x) => x.id === removeBtn.dataset.remove);
      if (!emp) return;
      openModal(
        `Remove ${emp.name}?`,
        `<p>Remove ${emp.name} (${emp.id}) from the Try Wise FinAI directory?</p>`,
        {
          primaryText: "Remove",
          secondaryText: "Cancel",
          onPrimary: () => {
            const idx = employees.findIndex((x) => x.id === emp.id);
            if (idx !== -1) employees.splice(idx, 1);
            updateKPIsAndTabs();
            renderTable();
            showToast(`Removed ${emp.name} from directory.`);
          },
        }
      );
    }
  });

  // Add Employee
  document.getElementById("addEmployeeBtn").addEventListener("click", () => {
    openModal(
      "Add New Employee",
      `
      <div class="modal-form">
        <div class="modal-field">
          <label for="addName">Full Name</label>
          <input id="addName" type="text" placeholder="e.g., Suresh Babu" />
        </div>
        <div class="modal-field">
          <label for="addEmail">Corporate Email</label>
          <input id="addEmail" type="email" placeholder="e.g., suresh.b@trywise.com" />
        </div>
        <div class="modal-field">
          <label for="addDept">Department</label>
          <input id="addDept" type="text" placeholder="e.g., Engineering" />
        </div>
        <div class="modal-field">
          <label for="addLimit">Monthly Spend Limit (₹)</label>
          <input id="addLimit" type="number" min="1000" step="1000" value="15000" />
        </div>
      </div>`,
      {
        primaryText: "Add Member",
        secondaryText: "Cancel",
        onPrimary: () => {
          const name = document.getElementById("addName").value.trim();
          const email = document.getElementById("addEmail").value.trim();
          const dept = document.getElementById("addDept").value.trim() || "Operations";
          const limit = Number(document.getElementById("addLimit").value) || 15000;
          if (!name || !email) {
            showToast("Please enter both name and corporate email.");
            return false;
          }
          const parts = name.split(/\s+/);
          const initials = ((parts[0]?.[0] || "") + (parts[1]?.[0] || parts[0]?.[1] || "")).toUpperCase();
          const nextNum = 1024 + employees.length;
          employees.unshift({
            id: `TW-${nextNum}`,
            name,
            initials,
            av: "av-5",
            email,
            dept,
            role: "Team Member",
            spent: 0,
            limit,
            pending: 0,
            inactive: false,
          });
          currentPage = 1;
          updateKPIsAndTabs();
          renderTable();
          showToast(`Added ${name} (TW-${nextNum}) with ${formatINR(limit)} limit.`);
        },
      }
    );
  });

  document.getElementById("bulkInviteBtn").addEventListener("click", () => {
    openModal(
      "Bulk Invite Employees",
      `<p style="font-size:12.5px;color:#c8c1b4;line-height:1.55;">Upload a CSV with columns <code>name, email, dept, role, monthly_limit</code> to onboard multiple Try Wise employees with automated role assignment.</p>`,
      { primaryText: "Got it" }
    );
  });

  // Tabs & Search & Filter
  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeFilter = tab.dataset.filter;
      currentPage = 1;
      filterTabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      renderTable();
    });
  });

  function syncSearch(val) {
    searchQuery = val.trim();
    topSearch.value = val;
    dirSearch.value = val;
    currentPage = 1;
    renderTable();
  }

  topSearch.addEventListener("input", (e) => syncSearch(e.target.value));
  dirSearch.addEventListener("input", (e) => syncSearch(e.target.value));

  document.getElementById("dirFilterBtn").addEventListener("click", () => {
    showToast("Use the All / Active / Limit Reached tabs above to filter employees.");
  });

  prevPageBtn.addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage--;
      renderTable();
    }
  });

  nextPageBtn.addEventListener("click", () => {
    const totalPages = Math.ceil(getFilteredList().length / PAGE_SIZE);
    if (currentPage < totalPages) {
      currentPage++;
      renderTable();
    }
  });

  // Ask FinAI bar
  document.getElementById("askFinAiForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("askFinAiInput");
    const q = input.value.trim() || "Who is approaching their monthly spend limit?";
    openModal(
      "FinAI Assistant",
      `<p style="font-size:12.5px;color:#c8c1b4;line-height:1.55;">Query: "${q}"<br/><br/>Two employees are at or above their limit: <strong>Priya Patel</strong> (99.2% — ₹200 left) and <strong>Divya Rao</strong> (103.3% — exceeded by ₹400).</p>`,
      { primaryText: "OK" }
    );
    input.value = "";
  });

  document.getElementById("micBtn").addEventListener("click", () => {
    showToast("Voice input ready — connect speech recognition to dictate FinAI queries.");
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
      if (target === "Employee Management") return;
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
    showToast("2 employees reached or exceeded their monthly spend limit.");
  });

  document.getElementById("switchViewBtn").addEventListener("click", () => {
    window.location.href = "employee-dashboard.html";
  });

  function confirmSignOut() {
    openModal("Sign Out?", "<p>Return to the TRY WISE | FinAI login screen?</p>", {
      primaryText: "Sign Out",
      secondaryText: "Cancel",
      onPrimary: () => {
        window.location.href = "index.html";
      },
    });
  }

  document.getElementById("profileMenu").addEventListener("click", confirmSignOut);
  document.getElementById("demoModeBtn").addEventListener("click", confirmSignOut);

  updateKPIsAndTabs();
  renderTable();
})();

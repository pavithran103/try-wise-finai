(() => {
  const rules = [
    {
      id: "r1",
      name: "Food & Dining Auto-Tag",
      condition: 'If UPI Note contains:\n"Food, Lunch, Tea, Dinner, Swiggy"',
      action: "Auto-Category: Food & Dining",
      actionClass: "act-gold",
      target: "All Employees",
      type: "category",
      active: true,
    },
    {
      id: "r2",
      name: "Travel & Transport Auto-Tag",
      condition: 'If UPI Note contains:\n"Uber, Ola, Auto, Petrol, Travel"',
      action: "Auto-Category: Travel",
      actionClass: "act-gold",
      target: "All Employees",
      type: "category",
      active: true,
    },
    {
      id: "r3",
      name: "Low-Value Auto-Approval",
      condition: "If Amount ≤ ₹500 AND Category = Food",
      action: "Auto-Approve Claim",
      actionClass: "act-green",
      target: "Verified Staff",
      type: "trigger",
      active: true,
    },
    {
      id: "r4",
      name: "High-Value Spend Alert",
      condition: "If Amount > ₹2,000",
      action: "Flag for Admin Review",
      actionClass: "act-amber",
      target: "All Employees",
      type: "trigger",
      active: true,
    },
  ];

  // Built-in core UPI note parser counts as 1 baseline system rule so initial KPI shows "5 Rules Running"
  const SYSTEM_RULE_COUNT = 1;

  let activeFilter = "all";
  let searchQuery = "";
  let toastTimer = null;

  const tbody = document.getElementById("rulesTableBody");
  const segTabs = document.querySelectorAll(".seg-tab");
  const rulesSearchInput = document.getElementById("rulesSearchInput");
  const kpiRulesRunning = document.getElementById("kpiRulesRunning");
  const toast = document.getElementById("toast");

  const upiReceiver = document.getElementById("upiReceiver");
  const upiAmount = document.getElementById("upiAmount");
  const upiNote = document.getElementById("upiNote");
  const upiPreviewText = document.getElementById("upiPreviewText");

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

  function updateStatsAndTabs() {
    const activeCount = rules.filter((r) => r.active).length + SYSTEM_RULE_COUNT;
    kpiRulesRunning.textContent = `${activeCount} Rule${activeCount === 1 ? "" : "s"} Running`;

    const catCount = rules.filter((r) => r.type === "category").length;
    const trigCount = rules.filter((r) => r.type === "trigger").length;

    segTabs.forEach((tab) => {
      const f = tab.dataset.ruleFilter;
      if (f === "all") tab.textContent = `All Rules (${rules.length})`;
      if (f === "category") tab.textContent = `Categorization (${catCount})`;
      if (f === "trigger") tab.textContent = `Approval Triggers (${trigCount})`;
    });
  }

  function renderRules() {
    let list = rules.filter((r) => {
      if (activeFilter === "all") return true;
      return r.type === activeFilter;
    });

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.condition.toLowerCase().includes(q) ||
          r.action.toLowerCase().includes(q) ||
          r.target.toLowerCase().includes(q)
      );
    }

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#9e998e;padding:22px;">No matching auto-rules found.</td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map(
        (r) => `
        <tr data-id="${r.id}">
          <td class="rule-name">${r.name}</td>
          <td class="rule-cond">${r.condition.replace(/\n/g, "<br/>")}</td>
          <td><span class="action-tag ${r.actionClass}">${r.action}</span></td>
          <td>${r.target}</td>
          <td>
            <div class="status-toggle-cell">
              <label class="toggle-switch">
                <input type="checkbox" ${r.active ? "checked" : ""} data-toggle="${r.id}" />
                <span class="toggle-slider"></span>
              </label>
              <span>${r.active ? "Active" : "Paused"}</span>
            </div>
          </td>
          <td class="col-actions">
            <div class="row-btns">
              <button type="button" class="rule-btn-edit" data-edit="${r.id}">&#9998; Edit</button>
              <button type="button" class="rule-btn-del" data-del="${r.id}">&#128465; Delete</button>
            </div>
          </td>
        </tr>`
      )
      .join("");
  }

  // Toggle rule status
  tbody.addEventListener("change", (e) => {
    const chk = e.target.closest("[data-toggle]");
    if (!chk) return;
    const rule = rules.find((r) => r.id === chk.dataset.toggle);
    if (!rule) return;
    rule.active = chk.checked;
    updateStatsAndTabs();
    renderRules();
    showToast(`${rule.name} is now ${rule.active ? "Active" : "Paused"}.`);
  });

  // Edit / Delete
  tbody.addEventListener("click", (e) => {
    const editBtn = e.target.closest("[data-edit]");
    const delBtn = e.target.closest("[data-del]");

    if (editBtn) {
      const rule = rules.find((r) => r.id === editBtn.dataset.edit);
      if (!rule) return;
      openModal(
        `Edit Rule — ${rule.name}`,
        `
        <div class="modal-form">
          <div class="modal-field">
            <label for="editRuleName">Rule Name</label>
            <input id="editRuleName" type="text" value="${rule.name}" />
          </div>
          <div class="modal-field">
            <label for="editRuleCond">Condition / Keywords</label>
            <input id="editRuleCond" type="text" value="${rule.condition.replace(/\n/g, " ")}" />
          </div>
          <div class="modal-field">
            <label for="editRuleTarget">Target</label>
            <input id="editRuleTarget" type="text" value="${rule.target}" />
          </div>
        </div>`,
        {
          primaryText: "Save Rule",
          secondaryText: "Cancel",
          onPrimary: () => {
            const newName = document.getElementById("editRuleName").value.trim();
            const newCond = document.getElementById("editRuleCond").value.trim();
            const newTarget = document.getElementById("editRuleTarget").value.trim();
            if (newName) rule.name = newName;
            if (newCond) rule.condition = newCond;
            if (newTarget) rule.target = newTarget;
            renderRules();
            showToast(`Updated rule "${rule.name}".`);
          },
        }
      );
    } else if (delBtn) {
      const idx = rules.findIndex((r) => r.id === delBtn.dataset.del);
      if (idx === -1) return;
      const target = rules[idx];
      openModal(
        "Delete Auto-Rule?",
        `<p>Remove "${target.name}" from Try Wise automated parsing?</p>`,
        {
          primaryText: "Delete",
          secondaryText: "Cancel",
          onPrimary: () => {
            rules.splice(idx, 1);
            updateStatsAndTabs();
            renderRules();
            showToast(`Deleted rule "${target.name}".`);
          },
        }
      );
    }
  });

  // Create Rule
  document.getElementById("createRuleBtn").addEventListener("click", () => {
    openModal(
      "Create Auto-Rule",
      `
      <div class="modal-form">
        <div class="modal-field">
          <label for="newRuleName">Rule Name</label>
          <input id="newRuleName" type="text" placeholder="e.g., SaaS Auto-Tag" />
        </div>
        <div class="modal-field">
          <label for="newRuleType">Rule Type</label>
          <select id="newRuleType">
            <option value="category">Categorization</option>
            <option value="trigger">Approval Trigger</option>
          </select>
        </div>
        <div class="modal-field">
          <label for="newRuleCond">Condition / Keywords</label>
          <input id="newRuleCond" type="text" placeholder='e.g., If UPI Note contains "AWS, Adobe, Figma"' />
        </div>
        <div class="modal-field">
          <label for="newRuleAction">Action Label</label>
          <input id="newRuleAction" type="text" placeholder="e.g., Auto-Category: Software" />
        </div>
      </div>`,
      {
        primaryText: "Create Rule",
        secondaryText: "Cancel",
        onPrimary: () => {
          const name = document.getElementById("newRuleName").value.trim();
          const type = document.getElementById("newRuleType").value;
          const condition = document.getElementById("newRuleCond").value.trim();
          const action = document.getElementById("newRuleAction").value.trim() || (type === "category" ? "Auto-Category: General" : "Flag for Review");
          if (!name || !condition) {
            showToast("Please enter rule name and condition.");
            return false;
          }
          rules.push({
            id: `r-${Date.now()}`,
            name,
            condition,
            action,
            actionClass: type === "category" ? "act-gold" : "act-amber",
            target: "All Employees",
            type,
            active: true,
          });
          updateStatsAndTabs();
          renderRules();
          showToast(`Created auto-rule "${name}".`);
        },
      }
    );
  });

  // Live UPI Deep-Link Generator
  function buildUpiUri() {
    const pa = upiReceiver.value.trim() || "merchant@okaxis";
    const rawAmt = upiAmount.value.replace(/[^0-9.]/g, "");
    const am = rawAmt ? String(Number(rawAmt)) : "300";
    const tn = upiNote.value.trim() || "Food";
    return `upi://pay?pa=${encodeURIComponent(pa)}&am=${encodeURIComponent(am)}&tn=${encodeURIComponent(tn)}`;
  }

  function updateUpiPreview() {
    const uri = buildUpiUri().replace(/%40/g, "@");
    upiPreviewText.innerHTML = `Generates <code>${uri}</code>`;
  }

  [upiReceiver, upiAmount, upiNote].forEach((inp) => inp.addEventListener("input", updateUpiPreview));

  document.getElementById("testUpiBtn").addEventListener("click", () => {
    const uri = buildUpiUri().replace(/%40/g, "@");
    openModal(
      "UPI Deep-Link Generated",
      `<p style="font-size:12.5px;color:#c8c1b4;line-height:1.55;">Ready to launch GPay / PhonePe / Paytm intent with:<br/><br/><code style="display:block;padding:9px;border-radius:7px;background:#191815;border:1px solid rgba(212,175,85,0.3);color:#f3d67d;word-break:break-all;">${uri}</code></p>`,
      { primaryText: "Copy & Close", onPrimary: () => navigator.clipboard?.writeText(uri).catch(() => {}) }
    );
    showToast("UPI Intent test link generated.");
  });

  // Guardrails toggles
  document.querySelectorAll("[data-guardrail]").forEach((chk) => {
    chk.addEventListener("change", () => {
      showToast(`${chk.dataset.guardrail}: ${chk.checked ? "Enabled" : "Disabled"}.`);
    });
  });

  // Tabs & Search
  segTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeFilter = tab.dataset.ruleFilter;
      segTabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      renderRules();
    });
  });

  rulesSearchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    renderRules();
  });

  // Ask FinAI bar
  document.getElementById("askFinAiForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("askFinAiInput");
    const q = input.value.trim() || "Summarize active UPI auto-rules";
    openModal(
      "FinAI Rules Assistant",
      `<p style="font-size:12.5px;color:#c8c1b4;line-height:1.55;">Query: "${q}"<br/><br/>Currently <strong>${rules.filter((r) => r.active).length + SYSTEM_RULE_COUNT} rules</strong> are active with a <strong>96.4%</strong> note-to-category match rate across Food &amp; Dining and Travel UPI payments.</p>`,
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
      if (target === "Employee Management") {
        window.location.href = "employee-management.html";
        return;
      }
      if (target === "UPI & Auto-Rules") return;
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
    showToast("UPI Intent engine active — 96.4% auto-matched rate.");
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

  updateStatsAndTabs();
  renderRules();
  updateUpiPreview();
})();

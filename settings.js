(() => {
  const STORAGE_KEY = "trywise_finai_settings";

  const DEFAULTS = {
    companyName: "Try Wise Enterprises",
    adminEmail: "admin@trywise.com",
    currency: "INR",
    fiscalYear: "apr-mar",
    demoMode: true,
    require2fa: true,
    sessionTimeout: true,
    emailAlerts: true,
    autoOcr: true,
    pwaPrompt: true,
  };

  const companyNameInput = document.getElementById("companyNameInput");
  const adminEmailInput = document.getElementById("adminEmailInput");
  const currencySelect = document.getElementById("currencySelect");
  const fiscalSelect = document.getElementById("fiscalSelect");
  const demoModeToggle = document.getElementById("demoModeToggle");
  const demoEnvBox = document.getElementById("demoEnvBox");
  const envStatusPill = document.getElementById("envStatusPill");
  const toggle2fa = document.getElementById("toggle2fa");
  const toggleTimeout = document.getElementById("toggleTimeout");
  const toggleEmailAlerts = document.getElementById("toggleEmailAlerts");
  const toggleOcrAuto = document.getElementById("toggleOcrAuto");
  const togglePwa = document.getElementById("togglePwa");
  const settingsSearch = document.getElementById("settingsSearch");
  const toast = document.getElementById("toast");

  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalPrimaryBtn = document.getElementById("modalPrimaryBtn");
  const modalSecondaryBtn = document.getElementById("modalSecondaryBtn");
  let modalPrimaryHandler = null;
  let toastTimer = null;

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

  function updateEnvVisual() {
    const isDemo = demoModeToggle.checked;
    demoEnvBox.classList.toggle("is-live", !isDemo);
    envStatusPill.classList.toggle("env-demo", isDemo);
    envStatusPill.classList.toggle("env-live", !isDemo);
    envStatusPill.querySelector("span").textContent = isDemo ? "Demo Data Active" : "Live PostgreSQL Active";
  }

  function applySettings(cfg) {
    companyNameInput.value = cfg.companyName;
    adminEmailInput.value = cfg.adminEmail;
    currencySelect.value = cfg.currency;
    fiscalSelect.value = cfg.fiscalYear;
    demoModeToggle.checked = cfg.demoMode;
    toggle2fa.checked = cfg.require2fa;
    toggleTimeout.checked = cfg.sessionTimeout;
    toggleEmailAlerts.checked = cfg.emailAlerts;
    toggleOcrAuto.checked = cfg.autoOcr;
    togglePwa.checked = cfg.pwaPrompt;
    updateEnvVisual();
  }

  function readSettings() {
    return {
      companyName: companyNameInput.value.trim() || DEFAULTS.companyName,
      adminEmail: adminEmailInput.value.trim() || DEFAULTS.adminEmail,
      currency: currencySelect.value,
      fiscalYear: fiscalSelect.value,
      demoMode: demoModeToggle.checked,
      require2fa: toggle2fa.checked,
      sessionTimeout: toggleTimeout.checked,
      emailAlerts: toggleEmailAlerts.checked,
      autoOcr: toggleOcrAuto.checked,
      pwaPrompt: togglePwa.checked,
    };
  }

  // Load saved preferences if any
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    applySettings({ ...DEFAULTS, ...(saved || {}) });
  } catch {
    applySettings(DEFAULTS);
  }

  demoModeToggle.addEventListener("change", () => {
    updateEnvVisual();
    showToast(
      demoModeToggle.checked
        ? "Switched to Demo Mode (Mock Data active)."
        : "Switched to Live PostgreSQL Mode (localhost:5432 / tw_final_db)."
    );
  });

  document.getElementById("saveChangesBtn").addEventListener("click", () => {
    const cfg = readSettings();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch {}
    showToast("Settings saved successfully.");
  });

  document.getElementById("resetDefaultsBtn").addEventListener("click", () => {
    applySettings(DEFAULTS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    showToast("Restored default FinAI settings.");
  });

  document.getElementById("changePwBtn").addEventListener("click", () => {
    openModal(
      "Change Admin Password",
      `
      <div class="modal-form">
        <div class="modal-field">
          <label for="curPw">Current Password</label>
          <input id="curPw" type="password" placeholder="Enter current password" />
        </div>
        <div class="modal-field">
          <label for="newPw">New Password</label>
          <input id="newPw" type="password" placeholder="Minimum 8 characters" />
        </div>
        <div class="modal-field">
          <label for="cfmPw">Confirm New Password</label>
          <input id="cfmPw" type="password" placeholder="Re-enter new password" />
        </div>
      </div>`,
      {
        primaryText: "Update Password",
        secondaryText: "Cancel",
        onPrimary: () => {
          const np = document.getElementById("newPw").value;
          const cp = document.getElementById("cfmPw").value;
          if (np.length < 8) {
            showToast("New password must be at least 8 characters.");
            return false;
          }
          if (np !== cp) {
            showToast("Passwords do not match.");
            return false;
          }
          showToast("Demo mode: Admin password update simulated.");
        },
      }
    );
  });

  // Search highlight across setting cards
  settingsSearch.addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll(".set-card").forEach((card) => {
      if (!q) {
        card.classList.remove("is-hidden-search");
        return;
      }
      const hay = (card.dataset.search + " " + card.textContent).toLowerCase();
      card.classList.toggle("is-hidden-search", !hay.includes(q));
    });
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
      if (target === "Reports & Export") {
        window.location.href = "reports-export.html";
        return;
      }
    });
  });

  document.getElementById("notifBtn").addEventListener("click", () => {
    showToast("All security checks passed • 256-bit SSL session active.");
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
})();

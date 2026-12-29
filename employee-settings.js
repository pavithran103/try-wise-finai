(() => {
  const STORAGE_KEY = "trywise_emp_app_settings";

  const DEFAULTS = {
    theme: "dark-gold",
    lang: "en",
    currency: "INR",
    compact: false,
    autoSaveNote: true,
    rememberProj: true,
    inAppAlerts: true,
    pushAlerts: true,
    weeklyEmail: false,
    attachLocation: false,
  };

  const themeSelect = document.getElementById("themeSelect");
  const langSelect = document.getElementById("langSelect");
  const currSelect = document.getElementById("currSelect");
  const toggleCompact = document.getElementById("toggleCompact");
  const toggleAutoSaveNote = document.getElementById("toggleAutoSaveNote");
  const toggleRememberProj = document.getElementById("toggleRememberProj");
  const toggleInApp = document.getElementById("toggleInApp");
  const togglePush = document.getElementById("togglePush");
  const toggleWeeklyEmail = document.getElementById("toggleWeeklyEmail");
  const toggleLocation = document.getElementById("toggleLocation");
  const empSettingsSearch = document.getElementById("empSettingsSearch");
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

  function applySettings(cfg) {
    themeSelect.value = cfg.theme;
    langSelect.value = cfg.lang;
    currSelect.value = cfg.currency;
    toggleCompact.checked = cfg.compact;
    toggleAutoSaveNote.checked = cfg.autoSaveNote;
    toggleRememberProj.checked = cfg.rememberProj;
    toggleInApp.checked = cfg.inAppAlerts;
    togglePush.checked = cfg.pushAlerts;
    toggleWeeklyEmail.checked = cfg.weeklyEmail;
    toggleLocation.checked = cfg.attachLocation;
  }

  function readSettings() {
    return {
      theme: themeSelect.value,
      lang: langSelect.value,
      currency: currSelect.value,
      compact: toggleCompact.checked,
      autoSaveNote: toggleAutoSaveNote.checked,
      rememberProj: toggleRememberProj.checked,
      inAppAlerts: toggleInApp.checked,
      pushAlerts: togglePush.checked,
      weeklyEmail: toggleWeeklyEmail.checked,
      attachLocation: toggleLocation.checked,
    };
  }

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    applySettings({ ...DEFAULTS, ...(saved || {}) });
  } catch {
    applySettings(DEFAULTS);
  }

  document.getElementById("clearUpiIdsBtn").addEventListener("click", () => {
    showToast("Cleared cached UPI IDs (merchant@okaxis, swiggy.merchant@icici).");
  });

  document.getElementById("downloadCsvBtn").addEventListener("click", () => {
    const rows = [
      ["Date", "Vendor", "Category", "Mode", "Amount (INR)", "Status"],
      ["Today, 2:14 PM", "Swiggy", "Food & Dining", "UPI Intent (GPay)", "1250.00", "Approved"],
      ["Today, 11:30 AM", "Uber India", "Travel & Transport", "UPI Intent (PhonePe)", "850.00", "Pending"],
      ["Yesterday, 4:15 PM", "Tea Kadai", "Food & Dining", "UPI Intent (GPay)", "350.00", "Approved"],
      ["Dec 24, 2026", "Taj Catering", "Food & Dining", "OCR Receipt", "1250.00", "Rejected"],
      ["Dec 22, 2026", "Amazon Web Services", "Cloud / SaaS", "OCR Receipt", "7750.00", "Approved"],
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rahul-tw1024-expenses.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Downloaded rahul-tw1024-expenses.csv.");
  });

  document.getElementById("clearCacheBtn").addEventListener("click", () => {
    openModal(
      "Clear Local App Cache?",
      "<p>Remove saved local preferences and cached demo data for the Employee Portal?</p>",
      {
        primaryText: "Clear Cache",
        secondaryText: "Cancel",
        onPrimary: () => {
          try {
            localStorage.removeItem(STORAGE_KEY);
            localStorage.removeItem("trywise_emp_profile_prefs");
          } catch {}
          applySettings(DEFAULTS);
          showToast("Local app cache cleared.");
        },
      }
    );
  });

  document.getElementById("saveBtn").addEventListener("click", () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readSettings()));
    } catch {}
    showToast("Employee app settings saved.");
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    applySettings(DEFAULTS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    showToast("Restored default settings.");
  });

  // Search highlight
  empSettingsSearch.addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll(".eprof-card").forEach((card) => {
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
      if (target === "My Expenses") {
        window.location.href = "my-expenses.html";
        return;
      }
      if (target === "Profile & Settings") {
        window.location.href = "employee-profile.html";
        return;
      }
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
    showToast("In-app claim status alerts are enabled.");
  });
})();

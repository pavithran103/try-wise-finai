(() => {
  const STORAGE_KEY = "trywise_emp_profile_prefs";

  const DEFAULTS = {
    fullName: "Rahul Sharma",
    dept: "Engineering • Core Dev Team",
    email: "rahul.s@trywise.com",
    title: "Lead Developer",
    upiApp: "gpay",
    autoNote: true,
    emailNotif: true,
    pwaPrompt: true,
    twoFa: false,
  };

  let profileState = { ...DEFAULTS };
  let toastTimer = null;

  const profFullName = document.getElementById("profFullName");
  const headerEmpName = document.getElementById("headerEmpName");
  const profDept = document.getElementById("profDept");
  const profEmail = document.getElementById("profEmail");
  const profTitle = document.getElementById("profTitle");
  const defaultUpiApp = document.getElementById("defaultUpiApp");
  const toggleAutoNote = document.getElementById("toggleAutoNote");
  const toggleEmailNotif = document.getElementById("toggleEmailNotif");
  const togglePwaPrompt = document.getElementById("togglePwaPrompt");
  const toggleEmp2fa = document.getElementById("toggleEmp2fa");
  const profileSearchInput = document.getElementById("profileSearchInput");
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

  function applyState(st) {
    profileState = { ...st };
    profFullName.textContent = st.fullName;
    const parts = st.fullName.split(/\s+/);
    headerEmpName.textContent = parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : st.fullName;
    profDept.textContent = st.dept;
    profEmail.textContent = st.email;
    profTitle.textContent = st.title;
    defaultUpiApp.value = st.upiApp;
    toggleAutoNote.checked = st.autoNote;
    toggleEmailNotif.checked = st.emailNotif;
    togglePwaPrompt.checked = st.pwaPrompt;
    toggleEmp2fa.checked = st.twoFa;
  }

  // Load saved preferences if any
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    applyState({ ...DEFAULTS, ...(saved || {}) });
  } catch {
    applyState(DEFAULTS);
  }

  document.getElementById("editProfileBtn").addEventListener("click", () => {
    openModal(
      "Edit Profile",
      `
      <div class="modal-form">
        <div class="modal-field">
          <label for="edName">Full Name</label>
          <input id="edName" type="text" value="${profileState.fullName}" />
        </div>
        <div class="modal-field">
          <label for="edDept">Department</label>
          <input id="edDept" type="text" value="${profileState.dept}" />
        </div>
        <div class="modal-field">
          <label for="edTitle">Job Title</label>
          <input id="edTitle" type="text" value="${profileState.title}" />
        </div>
      </div>`,
      {
        primaryText: "Update",
        secondaryText: "Cancel",
        onPrimary: () => {
          const n = document.getElementById("edName").value.trim();
          const d = document.getElementById("edDept").value.trim();
          const t = document.getElementById("edTitle").value.trim();
          if (n) profileState.fullName = n;
          if (d) profileState.dept = d;
          if (t) profileState.title = t;
          applyState(profileState);
          showToast("Profile updated — click Save Changes to persist.");
        },
      }
    );
  });

  document.getElementById("changePwBtn").addEventListener("click", () => {
    openModal(
      "Change Password",
      `
      <div class="modal-form">
        <div class="modal-field">
          <label for="empCurPw">Current Password</label>
          <input id="empCurPw" type="password" placeholder="Enter current password" />
        </div>
        <div class="modal-field">
          <label for="empNewPw">New Password</label>
          <input id="empNewPw" type="password" placeholder="Minimum 8 characters" />
        </div>
      </div>`,
      {
        primaryText: "Update Password",
        secondaryText: "Cancel",
        onPrimary: () => {
          const pw = document.getElementById("empNewPw").value;
          if (pw.length < 8) {
            showToast("Password must be at least 8 characters.");
            return false;
          }
          showToast("Demo mode: Password change simulated.");
        },
      }
    );
  });

  document.getElementById("signOutAllBtn").addEventListener("click", () => {
    openModal(
      "Sign Out from All Devices?",
      "<p>This will end all active Employee Portal sessions and return you to the login screen.</p>",
      {
        primaryText: "Sign Out All",
        secondaryText: "Cancel",
        onPrimary: () => {
          window.location.href = "index.html";
        },
      }
    );
  });

  document.getElementById("saveBtn").addEventListener("click", () => {
    profileState.upiApp = defaultUpiApp.value;
    profileState.autoNote = toggleAutoNote.checked;
    profileState.emailNotif = toggleEmailNotif.checked;
    profileState.pwaPrompt = togglePwaPrompt.checked;
    profileState.twoFa = toggleEmp2fa.checked;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profileState));
    } catch {}
    showToast("Profile & preferences saved.");
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    applyState(DEFAULTS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    showToast("Restored default profile preferences.");
  });

  // Search highlight
  profileSearchInput.addEventListener("input", (e) => {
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
      if (target === "Settings") {
        window.location.href = "employee-settings.html";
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
    showToast("Monthly limit: ₹10,750 remaining (resets on 1st of month).");
  });
})();

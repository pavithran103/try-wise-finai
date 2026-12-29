(() => {
  const introOverlay = document.getElementById("introOverlay");
  const introVideo = document.getElementById("introVideo");
  const introProgressBar = document.getElementById("introProgressBar");
  const muteToggleBtn = document.getElementById("muteToggleBtn");
  const muteIcon = document.getElementById("muteIcon");
  const unmuteIcon = document.getElementById("unmuteIcon");
  const muteLabel = document.getElementById("muteLabel");
  const skipIntroBtn = document.getElementById("skipIntroBtn");
  const replayIntroBtn = document.getElementById("replayIntroBtn");
  const appShell = document.getElementById("appShell");

  // Login form controls
  const roleTabs = document.querySelectorAll(".role-tab");
  const emailInput = document.getElementById("emailInput");
  const empIdInput = document.getElementById("empIdInput");
  const passwordInput = document.getElementById("passwordInput");
  const togglePasswordBtn = document.getElementById("togglePasswordBtn");
  const eyeOffIcon = document.getElementById("eyeOffIcon");
  const eyeOnIcon = document.getElementById("eyeOnIcon");
  const loginForm = document.getElementById("loginForm");
  const formMessage = document.getElementById("formMessage");
  const forgotBtn = document.getElementById("forgotBtn");
  const ssoBtn = document.getElementById("ssoBtn");

  // Modal controls
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalActionBtn = document.getElementById("modalActionBtn");

  let activeRole = "admin";
  let introRevealed = false;
  let fallbackTimer = null;

  /* ----------------------------------------
     1. Intro Video -> Login Reveal Flow
  ---------------------------------------- */
  function revealLoginScreen() {
    if (introRevealed) return;
    introRevealed = true;
    clearTimeout(fallbackTimer);

    introProgressBar.style.width = "100%";
    introOverlay.classList.add("is-hidden");
    appShell.classList.add("is-visible");
    appShell.setAttribute("aria-hidden", "false");

    // Pause video shortly after fade begins to save CPU/battery
    setTimeout(() => {
      if (introRevealed) {
        introVideo.pause();
      }
    }, 850);
  }

  function startIntroVideo() {
    introRevealed = false;
    introProgressBar.style.width = "0%";
    introVideo.currentTime = 0;
    introOverlay.classList.remove("is-hidden");
    appShell.classList.remove("is-visible");
    appShell.setAttribute("aria-hidden", "true");

    const playPromise = introVideo.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Fallback: if autoplay is completely blocked even muted, reveal login gracefully
        fallbackTimer = setTimeout(revealLoginScreen, 400);
      });
    }
  }

  // Update progress bar while video plays
  introVideo.addEventListener("timeupdate", () => {
    if (!introVideo.duration || Number.isNaN(introVideo.duration)) return;
    const pct = Math.min(100, (introVideo.currentTime / introVideo.duration) * 100);
    introProgressBar.style.width = `${pct.toFixed(1)}%`;
  });

  // Transition automatically when video finishes
  introVideo.addEventListener("ended", revealLoginScreen);

  // Gracefully skip intro if video fails to load/decode
  introVideo.addEventListener("error", () => {
    revealLoginScreen();
  });

  // Safety guard if video stalls indefinitely without firing ended
  introVideo.addEventListener("loadedmetadata", () => {
    if (introVideo.duration && Number.isFinite(introVideo.duration)) {
      clearTimeout(fallbackTimer);
      fallbackTimer = setTimeout(revealLoginScreen, (introVideo.duration + 4) * 1000);
    }
  });

  // Mute / Unmute toggle
  muteToggleBtn.addEventListener("click", () => {
    introVideo.muted = !introVideo.muted;
    const isMuted = introVideo.muted;
    muteIcon.classList.toggle("hidden", !isMuted);
    unmuteIcon.classList.toggle("hidden", isMuted);
    muteLabel.textContent = isMuted ? "Sound Off" : "Sound On";
    muteToggleBtn.setAttribute("aria-label", isMuted ? "Unmute intro video" : "Mute intro video");
    if (introVideo.paused && !introRevealed) {
      introVideo.play().catch(() => {});
    }
  });

  skipIntroBtn.addEventListener("click", revealLoginScreen);
  replayIntroBtn.addEventListener("click", startIntroVideo);

  // Ensure initial playback starts reliably
  window.addEventListener("load", () => {
    const playPromise = introVideo.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        revealLoginScreen();
      });
    }
  });

  /* ----------------------------------------
     2. Role Toggle (Admin/Manager vs Employee)
  ---------------------------------------- */
  roleTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const selected = tab.dataset.role;
      activeRole = selected;

      roleTabs.forEach((t) => {
        const isCurrent = t === tab;
        t.classList.toggle("is-active", isCurrent);
        t.setAttribute("aria-selected", String(isCurrent));
      });

      if (selected === "admin") {
        emailInput.placeholder = "e.g., admin@trywise.com";
        empIdInput.placeholder = "TW-1024";
      } else {
        emailInput.placeholder = "e.g., emp@trywise.com";
        empIdInput.placeholder = "TW-2048";
      }

      clearMessage();
    });
  });

  /* ----------------------------------------
     3. Show / Hide Password Toggle
  ---------------------------------------- */
  togglePasswordBtn.addEventListener("click", () => {
    const showing = passwordInput.type === "text";
    passwordInput.type = showing ? "password" : "text";
    eyeOffIcon.classList.toggle("hidden", !showing);
    eyeOnIcon.classList.toggle("hidden", showing);
    togglePasswordBtn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
  });

  /* ----------------------------------------
     4. Demo Accounts, Validation & Modals
  ---------------------------------------- */
  const ACCOUNTS = {
    admin: {
      email: "admin@trywise.com",
      password: "12345678",
      roleLabel: "Admin / Manager",
    },
    employee: {
      email: "emp@trywise.com",
      password: "12345678",
      roleLabel: "Employee",
    },
  };

  // Restore remembered role/email if previously saved
  try {
    const saved = JSON.parse(localStorage.getItem("trywise_remember") || "null");
    if (saved && ACCOUNTS[saved.role] && saved.email) {
      const targetTab = Array.from(roleTabs).find((t) => t.dataset.role === saved.role);
      if (targetTab) targetTab.click();
      emailInput.value = saved.email;
      document.getElementById("rememberMe").checked = true;
    }
  } catch {}

  function showMessage(text, type = "error") {
    formMessage.textContent = text;
    formMessage.classList.remove("is-error", "is-success");
    formMessage.classList.add(type === "success" ? "is-success" : "is-error");
  }

  function clearMessage() {
    formMessage.textContent = "";
    formMessage.classList.remove("is-error", "is-success");
  }

  function openModal(title, body, buttonText = "Got it", isHtml = false) {
    modalTitle.textContent = title;
    if (isHtml) {
      modalBody.innerHTML = body;
    } else {
      modalBody.textContent = body;
    }
    modalActionBtn.textContent = buttonText;
    modalBackdrop.classList.remove("hidden");
  }

  function closeModal() {
    modalBackdrop.classList.add("hidden");
  }

  modalCloseBtn.addEventListener("click", closeModal);
  modalActionBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    clearMessage();

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    if (!email) {
      showMessage("Please enter your Corporate Email ID.");
      emailInput.focus();
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessage("Please enter a valid corporate email address.");
      emailInput.focus();
      return;
    }

    if (!password) {
      showMessage("Please enter your password.");
      passwordInput.focus();
      return;
    }

    const account = ACCOUNTS[activeRole];
    const otherRole = activeRole === "admin" ? "employee" : "admin";
    const otherAccount = ACCOUNTS[otherRole];

    if (email !== account.email) {
      if (email === otherAccount.email) {
        showMessage(`This email belongs to the ${otherAccount.roleLabel} role. Please switch to the "${otherAccount.roleLabel}" tab.`);
      } else {
        showMessage(`Invalid email for ${account.roleLabel}. Please check your Corporate Email ID.`);
      }
      emailInput.focus();
      return;
    }

    if (password !== account.password) {
      showMessage("Incorrect password. Please try again.");
      passwordInput.focus();
      return;
    }

    const rememberMe = document.getElementById("rememberMe").checked;
    if (rememberMe) {
      try {
        localStorage.setItem("trywise_remember", JSON.stringify({ role: activeRole, email }));
      } catch {}
    } else {
      try {
        localStorage.removeItem("trywise_remember");
      } catch {}
    }

    showMessage(`Signed in as ${account.roleLabel} (${email}). Opening portal...`, "success");

    if (activeRole === "admin") {
      setTimeout(() => {
        window.location.href = "admin-dashboard.html";
      }, 350);
      return;
    }

    setTimeout(() => {
      window.location.href = "employee-dashboard.html";
    }, 350);
  });

  forgotBtn.addEventListener("click", () => {
    openModal(
      "Reset Your Password",
      `<p class="reset-intro">Please contact the Developer or your Try Wise IT Administrator to reset your account password.</p>
       <div class="reset-contact-box">
         <div class="reset-contact-row">
           <div class="reset-contact-info">
             <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
               <rect x="2" y="4" width="20" height="16" rx="2"></rect>
               <polyline points="22 6 12 13 2 6"></polyline>
             </svg>
             <span>Email: admin@trywise.com</span>
           </div>
           <button type="button" class="reset-copy-btn" data-copy="admin@trywise.com">Copy</button>
         </div>
         <div class="reset-contact-row">
           <div class="reset-contact-info">
             <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
               <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
             </svg>
             <span>IT Support / Dev: +91 98765 43210</span>
           </div>
           <button type="button" class="reset-copy-btn reset-copy-icon" data-copy="+91 98765 43210" aria-label="Copy phone number">
             <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
               <rect x="9" y="9" width="13" height="13" rx="2"></rect>
               <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
             </svg>
           </button>
         </div>
       </div>
       <p class="reset-verify-note">Please share your Employee ID (e.g., TW-1024) for faster verification.</p>`,
      "Close",
      true
    );

    modalBody.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.copy;
        navigator.clipboard?.writeText(val).catch(() => {});
        const origHtml = btn.innerHTML;
        btn.textContent = "Copied!";
        btn.classList.add("is-copied");
        setTimeout(() => {
          btn.innerHTML = origHtml;
          btn.classList.remove("is-copied");
        }, 1600);
      });
    });
  });

  if (ssoBtn) {
    ssoBtn.addEventListener("click", () => {
      openModal(
        "Corporate SSO / Google",
        "Single Sign-On is ready for integration with Google Workspace / Enterprise OAuth. Connect your OAuth client ID in the backend to enable instant sign-in.",
        "Close"
      );
    });
  }

  /* ----------------------------------------
     5. Subtle Floating Gold Particles (Left)
  ---------------------------------------- */
  const canvas = document.getElementById("particleCanvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    const particles = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.9 + 0.6,
      vx: (Math.random() - 0.5) * 0.00025,
      vy: -(Math.random() * 0.00035 + 0.0001),
      alpha: Math.random() * 0.55 + 0.25,
      phase: Math.random() * Math.PI * 2,
    }));

    function resizeCanvas() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = canvas.width = Math.max(1, Math.floor(rect.width));
      height = canvas.height = Math.max(1, Math.floor(rect.height));
    }

    function animateParticles(ts) {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -0.02) {
          p.y = 1.02;
          p.x = Math.random();
        }
        if (p.x < -0.02) p.x = 1.02;
        if (p.x > 1.02) p.x = -0.02;

        const twinkle = 0.55 + 0.45 * Math.sin(ts * 0.002 + p.phase);
        const a = p.alpha * twinkle;

        const gx = p.x * width;
        const gy = p.y * height;

        ctx.beginPath();
        ctx.arc(gx, gy, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(244, 214, 130, ${a.toFixed(3)})`;
        ctx.fill();
      }
      requestAnimationFrame(animateParticles);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    requestAnimationFrame(animateParticles);
  }
})();

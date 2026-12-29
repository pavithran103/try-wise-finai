(() => {
  const MONTHLY_LIMIT = 15000;

  const transactions = [
    {
      id: "t1",
      date: "Just Now, 8:15 PM",
      vendor: "Fish (Hotel) • Voice Log (Fin AI)",
      category: "Food & Dining",
      aiBadge: "AI Split 99%",
      mode: "Voice Assistant",
      amount: 130,
      status: "Pending",
      isVoice: true,
    },
    {
      id: "t2",
      date: "Just Now, 8:15 PM",
      vendor: "Chicken Rice (Hotel) • Voice Log (Fin AI)",
      category: "Food & Dining",
      aiBadge: "AI Split 99%",
      mode: "Voice Assistant",
      amount: 200,
      status: "Pending",
      isVoice: true,
    },
    {
      id: "t3",
      date: "Today, 2:14 PM",
      vendor: "Swiggy • Client Project Dinner",
      category: "Food & Dining",
      aiBadge: "AI Verified 96%",
      mode: "UPI Intent (GPay)",
      amount: 1250,
      status: "Approved",
      isVoice: false,
    },
    {
      id: "t4",
      date: "Yesterday, 4:15 PM",
      vendor: "Tea Kadai • Team Snacks",
      category: "Food & Dining",
      aiBadge: "AI Verified 95%",
      mode: "UPI Intent (GPay)",
      amount: 350,
      status: "Approved",
      isVoice: false,
    },
    {
      id: "t5",
      date: "Dec 24, 2026",
      vendor: "Uber India • Client Site Visit",
      category: "Travel & Transport",
      aiBadge: "AI Matched 99%",
      mode: "UPI Intent (PhonePe)",
      amount: 1350,
      status: "Approved",
      isVoice: false,
      hiddenOnDefault: true,
    },
  ];

  let activeFilter = "all";
  let searchQuery = "";
  let toastTimer = null;

  const tbody = document.getElementById("empTxnsBody");
  const segTabs = document.querySelectorAll(".emp-tabs .seg-tab");
  const empSearchInput = document.getElementById("empSearchInput");
  const empSpendVal = document.getElementById("empSpendVal");
  const empSpendBar = document.getElementById("empSpendBar");
  const empSpendSub = document.getElementById("empSpendSub");
  const empPendingVal = document.getElementById("empPendingVal");
  const empPendingSub = document.getElementById("empPendingSub");
  const empApprovedVal = document.getElementById("empApprovedVal");
  const voiceMicBtn = document.getElementById("voiceMicBtn");
  const voiceMicZone = document.querySelector(".voice-mic-zone");
  const voiceUserBubble = document.getElementById("voiceUserBubble");
  const voiceAiBubble = document.getElementById("voiceAiBubble");
  const voiceStatusMeta = document.getElementById("voiceStatusMeta");
  const voiceSplitsList = document.getElementById("voiceSplitsList");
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

  function updateStatsAndTabs() {
    const voiceItems = transactions.filter((t) => t.isVoice);
    const pendingItems = transactions.filter((t) => t.status === "Pending");
    const approvedItems = transactions.filter((t) => t.status === "Approved");

    // Preserve exact screenshot baseline figures until new voice items are logged
    if (transactions.length === 5) {
      empSpendVal.innerHTML = `₹4,580 <span class="kpi-sub-limit">/ ₹15,000</span>`;
      empSpendBar.style.width = "30.5%";
      empSpendSub.textContent = "₹10,420 remaining (30% of monthly limit used)";
      empPendingVal.textContent = "2 Claims";
      empPendingSub.textContent = "₹330 awaiting manager review";
      empApprovedVal.textContent = "₹2,950.00";
    } else {
      const extraSpend = transactions.slice(0, transactions.length - 5).reduce((s, t) => s + t.amount, 0);
      const totalSpent = 4580 + extraSpend;
      const rem = Math.max(0, MONTHLY_LIMIT - totalSpent);
      const pct = Math.min(100, (totalSpent / MONTHLY_LIMIT) * 100);
      const pSum = pendingItems.reduce((s, t) => s + t.amount, 0);
      const aSum = approvedItems.reduce((s, t) => s + t.amount, 0);

      empSpendVal.innerHTML = `${formatINR(totalSpent)} <span class="kpi-sub-limit">/ ${formatINR(MONTHLY_LIMIT)}</span>`;
      empSpendBar.style.width = `${pct.toFixed(1)}%`;
      empSpendSub.textContent = `${formatINR(rem)} remaining (${Math.round(pct)}% of monthly limit used)`;
      empPendingVal.textContent = `${pendingItems.length} Claim${pendingItems.length === 1 ? "" : "s"}`;
      empPendingSub.textContent = `${formatINR(pSum)} awaiting manager review`;
      empApprovedVal.textContent = formatINR(aSum, true);
    }

    segTabs.forEach((tab) => {
      const f = tab.dataset.filter;
      if (f === "all") tab.textContent = `All (${transactions.length})`;
      if (f === "voice") tab.textContent = `Voice Logs (${voiceItems.length})`;
      if (f === "pending") tab.textContent = `Pending (${pendingItems.length})`;
      if (f === "approved") tab.textContent = `Approved (${approvedItems.length})`;
    });
  }

  function renderTxns() {
    let list = transactions.filter((t) => {
      if (activeFilter === "voice") return t.isVoice;
      if (activeFilter === "pending") return t.status === "Pending";
      if (activeFilter === "approved") return t.status === "Approved";
      return true;
    });

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (t) =>
          t.vendor.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.mode.toLowerCase().includes(q) ||
          t.status.toLowerCase().includes(q)
      );
    } else if (activeFilter === "all") {
      list = list.filter((t) => !t.hiddenOnDefault);
    }

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#9e998e;padding:22px;">No matching transactions found.</td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map((t) => {
        const stClass = t.status === "Approved" ? "tx-approved" : "tx-pending";
        return `
        <tr>
          <td>${t.date}</td>
          <td>${t.vendor}</td>
          <td>
            <span class="cat-cell">
              <span>${t.category}</span>
              <span class="ai-mini-pill">${t.aiBadge}</span>
            </span>
          </td>
          <td>${t.mode}</td>
          <td><strong>${formatINR(t.amount, true)}</strong></td>
          <td class="col-status"><span class="tx-status ${stClass}">${t.status}</span></td>
        </tr>`;
      })
      .join("");
  }

  /* ----------------------------------------
     Tanglish / Tamil / English Voice Splitter
  ---------------------------------------- */
  function detectCategory(text) {
    if (/fish|chicken|rice|biryani|food|lunch|dinner|tea|coffee|snack|idly|dosa|parotta|hotel|swiggy|zomato/i.test(text)) {
      return { full: "Food & Dining", short: "Food" };
    }
    if (/uber|ola|auto|petrol|fuel|bus|train|flight|travel|cab/i.test(text)) {
      return { full: "Travel & Transport", short: "Travel" };
    }
    if (/aws|cloud|adobe|figma|github|saas|server/i.test(text)) {
      return { full: "Cloud / SaaS", short: "SaaS" };
    }
    return { full: "General Expense", short: "General" };
  }

  function parseTanglishExpense(transcript) {
    const items = [];
    // Match patterns like "130rs ku fish sapten", "200 rs chicken rice", "₹150 for tea"
    const regex = /(\d+(?:\.\d+)?)\s*(?:rs\.?|rupees?|inr|₹)?\s*(?:ku|for|to)?\s*([a-zA-Z][a-zA-Z\s]{1,22}?)(?=,|\band\b|\d|$)/gi;
    let m;
    while ((m = regex.exec(transcript)) !== null) {
      const amount = Number(m[1]);
      const rawItem = m[2]
        .replace(/\b(sapten|vaanginen|kuduthen|poten|spent|paid|bought|la|nu)\b/gi, "")
        .trim();
      if (amount > 0 && rawItem) {
        const cleanItem = rawItem.replace(/\b\w/g, (c) => c.toUpperCase());
        const cat = detectCategory(cleanItem + " " + transcript);
        items.push({ item: cleanItem, amount, cat });
      }
    }
    return items;
  }

  function processVoiceText(text) {
    const parsed = parseTanglishExpense(text);
    voiceUserBubble.textContent = `"${text}"`;
    voiceStatusMeta.textContent = "Just Now • Voice";

    if (!parsed.length) {
      voiceAiBubble.textContent = `"Couldn't spot an amount yet. Try saying: '150rs ku biryani, 40rs ku tea'."`;
      return;
    }

    parsed.forEach((p) => {
      transactions.unshift({
        id: `v-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date: "Just Now",
        vendor: `${p.item} • Voice Log (Fin AI)`,
        category: p.cat.full,
        aiBadge: "AI Split 99%",
        mode: "Voice Assistant",
        amount: p.amount,
        status: "Pending",
        isVoice: true,
      });
    });

    const summary = parsed.map((p) => `₹${p.amount} for ${p.item}`).join(" and ");
    voiceAiBubble.textContent = `"Updated ${summary}. Auto-categorized to ${parsed[0].cat.full}."`;

    voiceSplitsList.innerHTML = parsed
      .slice(0, 3)
      .map(
        (p) => `
        <div class="voice-split-item">
          <span>${p.item} &bull; ₹${p.amount} &bull; ${p.cat.short}</span>
          <em class="auto-saved-pill">Auto-Saved</em>
        </div>`
      )
      .join("");

    updateStatsAndTabs();
    renderTxns();
    showToast(`Voice logged ${parsed.length} split expense${parsed.length === 1 ? "" : "s"}!`);
  }

  function openTypedVoicePrompt() {
    openModal(
      "Fin AI Voice Log (Tanglish)",
      `
      <div class="modal-form">
        <div class="modal-field">
          <label for="voiceInputText">Speak or type your Tanglish / English expense</label>
          <input id="voiceInputText" type="text" placeholder="e.g., 180rs ku biryani, 40rs ku tea" value="180rs ku biryani, 40rs ku tea" />
        </div>
      </div>`,
      {
        primaryText: "Log with Fin AI",
        secondaryText: "Cancel",
        onPrimary: () => {
          const val = document.getElementById("voiceInputText").value.trim();
          if (val) processVoiceText(val);
        },
      }
    );
  }

  voiceMicBtn.addEventListener("click", () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      openTypedVoicePrompt();
      return;
    }

    const rec = new SpeechRec();
    rec.lang = "en-IN";
    rec.interimResults = false;
    voiceMicZone.classList.add("is-listening");
    voiceStatusMeta.textContent = "Listening... speak in Tanglish, Tamil, or English";

    rec.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript || "";
      voiceMicZone.classList.remove("is-listening");
      if (spoken) processVoiceText(spoken);
    };

    rec.onerror = () => {
      voiceMicZone.classList.remove("is-listening");
      voiceStatusMeta.textContent = "Just Now • Voice";
      openTypedVoicePrompt();
    };

    rec.onend = () => {
      voiceMicZone.classList.remove("is-listening");
    };

    try {
      rec.start();
    } catch {
      voiceMicZone.classList.remove("is-listening");
      openTypedVoicePrompt();
    }
  });

  // Quick Actions
  document.getElementById("payUpiCardBtn").addEventListener("click", () => {
    window.location.href = "pay-via-upi.html";
  });

  document.getElementById("scanOcrCardBtn").addEventListener("click", () => {
    window.location.href = "scan-receipt.html";
  });

  // Filter tabs & Search
  segTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeFilter = tab.dataset.filter;
      segTabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      renderTxns();
    });
  });

  empSearchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    renderTxns();
  });

  // Sidebar Navigation
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.nav;
      if (target === "Dashboard") return;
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
      if (target === "Settings") {
        window.location.href = "employee-settings.html";
        return;
      }
    });
  });

  // Switch to Admin View & Logout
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
    showToast("2 voice-logged Food expenses auto-saved (₹130 + ₹200).");
  });

  updateStatsAndTabs();
  renderTxns();
})();

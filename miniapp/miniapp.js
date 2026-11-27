(() => {
  "use strict";

  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  if (tg) {
    tg.ready();
    tg.expand();
  }

  let overviewData = null;

  const els = {
    adminSub: document.getElementById("mini-admin-sub"),
    refreshBtn: document.getElementById("mini-refresh-btn"),
    themeBtn: document.getElementById("mini-theme-btn"),
    overviewStats: document.getElementById("overview-stats"),
    overviewUnreadChip: document.getElementById("overview-unread-chip"),
    overviewQuickList: document.getElementById("overview-quick-list"),
    messagesCountChip: document.getElementById("messages-count-chip"),
    messagesList: document.getElementById("messages-list"),
    invertersTotalChip: document.getElementById("inverters-total-chip"),
    miniInvertersList: document.getElementById("mini-inverters-list"),
    settingsForm: document.getElementById("mini-settings-form"),
    settingsFeedback: document.getElementById("settings-feedback"),
    botMenuForm: document.getElementById("bot-menu-form"),
    botMenuFeedback: document.getElementById("bot-menu-feedback")
  };

  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    localStorage.setItem("quyoshnuri_miniapp_theme", theme);
  }

  function initTheme() {
    const saved = localStorage.getItem("quyoshnuri_miniapp_theme");
    if (saved) {
      applyTheme(saved);
    } else if (tg && tg.colorScheme === "dark") {
      applyTheme("dark");
    }
    if (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) {
      const u = tg.initDataUnsafe.user;
      els.adminSub.textContent = `Admin: ${u.first_name}${u.username ? ` (@${u.username})` : ""}`;
    }
  }

  function formatMoney(val) {
    return `${Math.round(val).toLocaleString("ru-RU").replace(/\u00a0/g, " ")} so'm`;
  }

  function extractTelHref(contact) {
    const digits = String(contact || "").replace(/[^\d+]/g, "");
    return digits.length >= 7 ? `tel:${digits}` : null;
  }

  function extractTgHref(contact) {
    const match = String(contact || "").match(/@([a-zA-Z0-9_]{4,})/);
    return match ? `https://t.me/${match[1]}` : null;
  }

  async function loadOverview() {
    try {
      const res = await fetch("/api/admin/overview");
      const data = await res.json();
      if (!res.ok || !data.ok) return;
      overviewData = data;
      renderAll();
    } catch {
      // Ignore transient network errors
    }
  }

  function renderAll() {
    if (!overviewData) return;
    const { stats, inverters, messages, settings } = overviewData;

    els.overviewStats.innerHTML = `
      <div class="stat-box">
        <div class="stat-label">Foydalanuvchilar</div>
        <div class="stat-val">${stats.usersCount} ta</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Umumiy quvvat</div>
        <div class="stat-val">${stats.totalCurrentKw} kW</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Bugungi energiya</div>
        <div class="stat-val">${stats.totalDailyKwh} kWh</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Bugungi daromad</div>
        <div class="stat-val" style="font-size:17px;">${formatMoney(stats.dailyRevenue)}</div>
      </div>
    `;

    els.overviewUnreadChip.textContent = `${stats.unreadMessagesCount} yangi xabar`;
    els.overviewQuickList.innerHTML = inverters
      .slice(0, 4)
      .map(
        (inv) => `
      <div class="soft-row">
        <span><strong>${inv.brand}</strong></span>
        <span>${inv.currentKw} kW · ${inv.statusLabel}</span>
      </div>
    `
      )
      .join("");

    els.messagesCountChip.textContent = `${messages.length} ta`;
    els.messagesList.innerHTML = messages.length
      ? messages
          .map((m) => {
            const telHref = extractTelHref(m.contact);
            const tgHref = extractTgHref(m.contact);
            const nextStatus = m.status === "hal qilindi" ? "yangi" : "hal qilindi";
            return `
              <article class="card">
                <div class="msg-meta">
                  <strong>${m.name} (${m.contact})</strong>
                  <span class="chip">${m.status}</span>
                </div>
                <div class="muted">${m.category} · ${new Date(m.createdAt).toLocaleString("uz-UZ")}</div>
                <p class="msg-body">${m.message}</p>
                <div class="msg-actions">
                  ${telHref ? `<a href="${telHref}" class="btn-pri">Qo'ng'iroq qilish</a>` : ""}
                  ${tgHref ? `<a href="${tgHref}" target="_blank" rel="noopener" class="btn-pri">Telegram'da yozish</a>` : ""}
                  <button type="button" class="btn-sec" data-msg-id="${m.id}" data-next-status="${nextStatus}">
                    ${m.status === "hal qilindi" ? "Qayta ochish" : "Hal qilindi"}
                  </button>
                </div>
              </article>
            `;
          })
          .join("")
      : `<div class="card"><p class="muted">Hozircha xabarlar yo'q.</p></div>`;

    els.messagesList.querySelectorAll("[data-msg-id]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-msg-id");
        const status = btn.getAttribute("data-next-status");
        await fetch("/api/admin/messages/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, status })
        });
        await loadOverview();
      });
    });

    els.invertersTotalChip.textContent = `${stats.totalCurrentKw} kW (${stats.onlineInvertersCount}/${stats.invertersCount})`;
    els.miniInvertersList.innerHTML = inverters
      .map(
        (inv) => `
      <article class="card">
        <div class="card-head">
          <h3>${inv.brand}</h3>
          <span class="chip">${inv.statusLabel}</span>
        </div>
        <div class="muted" style="margin-bottom:10px;">${inv.id} · ${inv.location}</div>
        <div class="stack-list">
          <div class="soft-row"><span>Quvvat</span><strong>${inv.currentKw} / ${inv.ratedKw} kW</strong></div>
          <div class="soft-row"><span>Kunlik</span><strong>${inv.dailyKwh} kWh</strong></div>
          <div class="soft-row"><span>Harorat</span><strong>${inv.tempC}°C</strong></div>
        </div>
      </article>
    `
      )
      .join("");

    document.getElementById("set-tariff").value = settings.tariffPrice;
    document.getElementById("set-temp").value = settings.tempAlertThreshold;
    document.getElementById("set-battery").value = settings.batteryAlertThreshold;
    document.getElementById("set-phone").value = settings.supportPhone || "";
    document.getElementById("set-alerts").checked = Boolean(settings.autoAlertsEnabled);
  }

  function bindEvents() {
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        document.querySelectorAll("[data-tab]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        document.querySelectorAll("[data-tab-view]").forEach((v) => {
          v.hidden = v.getAttribute("data-tab-view") !== target;
        });
      });
    });

    els.refreshBtn.addEventListener("click", loadOverview);

    els.themeBtn.addEventListener("click", () => {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      applyTheme(isDark ? "light" : "dark");
    });

    els.settingsForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        tariffPrice: Number(document.getElementById("set-tariff").value),
        tempAlertThreshold: Number(document.getElementById("set-temp").value),
        batteryAlertThreshold: Number(document.getElementById("set-battery").value),
        supportPhone: document.getElementById("set-phone").value,
        autoAlertsEnabled: document.getElementById("set-alerts").checked
      };

      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      els.settingsFeedback.textContent = res.ok
        ? "Sozlamalar saqlandi!"
        : "Saqlashda xatolik yuz berdi.";
      els.settingsFeedback.hidden = false;
      await loadOverview();
    });

    els.botMenuForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const url = document.getElementById("bot-webapp-url").value.trim();
      const res = await fetch("/api/admin/bot-menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url })
      });
      const data = await res.json();
      els.botMenuFeedback.textContent = res.ok
        ? "Mini App @solar_pane1_bot menyusiga ulandi!"
        : data.error || "Ulanishda xatolik.";
      els.botMenuFeedback.hidden = false;
    });
  }

  initTheme();
  bindEvents();
  loadOverview();
})();

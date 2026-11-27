(() => {
  "use strict";

  const STORAGE_KEYS = {
    SESSION: "quyoshnuri_session_v1",
    CUSTOM_INVERTERS: "quyoshnuri_custom_inverters_v1",
    TARIFF_PRICE: "quyoshnuri_tariff_price_v1",
    THEME: "quyoshnuri_theme_v1"
  };

  const SUPPORTED_INVERTER_TYPES = [
    {
      brand: "SmartClient (ShineMonitor)",
      category: "Gibrid / Tarmoqli",
      powerRange: "3 – 50 kW",
      protocol: "ShineMonitor / SmartClient Cloud",
      efficiency: "98.0%",
      description: "Google Play SmartClient ilovasi va ShineMonitor (Eybond) Wi-Fi/GPRS dataloggerlari bilan to'liq mos ishlaydi."
    },
    {
      brand: "Huawei SUN2000",
      category: "Gibrid / Tarmoqli",
      powerRange: "10 – 100 kW",
      protocol: "FusionSolar API / Modbus TCP",
      efficiency: "98.6%",
      description: "Yuqori aniqlikdagi MPPT kuzatuvi va aqlli LUNA2000 batareya boshqaruvi bilan tijorat va uy stansiyalari uchun."
    },
    {
      brand: "Deye SUN-SG04LP3",
      category: "Gibrid (3-faza)",
      powerRange: "8 – 50 kW",
      protocol: "RS485 / Solarman Cloud",
      efficiency: "97.6%",
      description: "48V LiFePO4 akkumulyatorlar, generator kirishi va elektr uzilganda 4 ms ichida zaxira rejimiga o'tish imkoniyati."
    },
    {
      brand: "Growatt SPH / MID",
      category: "Aqlli Gibrid",
      powerRange: "5 – 30 kW",
      protocol: "ShineServer / Wi-Fi",
      efficiency: "98.2%",
      description: "Kichik va o'rta quyosh elektr stansiyalari uchun qulay masofaviy diagnostika va yuklama taqsimoti."
    },
    {
      brand: "Fronius Symo GEN24",
      category: "Yevropa Gibrid",
      powerRange: "6 – 24 kW",
      protocol: "SunSpec Modbus / Solar.web",
      efficiency: "98.2%",
      description: "PV Point favqulodda quvvat chiqishi va faol sovutish tizimiga ega ishonchli sanoat darajasidagi inverter."
    },
    {
      brand: "SMA Sunny Tripower",
      category: "Tarmoqli (Sanoat)",
      powerRange: "15 – 110 kW",
      protocol: "Speedwire / Sunny Portal",
      efficiency: "98.5%",
      description: "Katta quyosh parklari va ishlab chiqarish korxonalari uchun soyalanishni boshqaruvchi ShadeFix texnologiyasi."
    },
    {
      brand: "Victron MultiPlus-II",
      category: "Avtonom (Off-grid)",
      powerRange: "3 – 15 kW",
      protocol: "VE.Bus / VRM Portal",
      efficiency: "96.0%",
      description: "Tarmoqdan mustaqil obyektlar va chekka hududlar uchun uzluksiz avtonom energiya ta'minoti."
    }
  ];

  const USERS = {
    admin: {
      password: "solar2026",
      fullName: "Asadbek (Admin)",
      role: "admin",
      allowedIds: null
    },
    operator: {
      password: "quyosh123",
      fullName: "Dilshod (Operator)",
      role: "operator",
      allowedIds: ["INV-HW-001", "INV-DY-002", "INV-GR-003"]
    }
  };

  const INITIAL_INVERTERS = [
    {
      id: "INV-HW-001",
      brand: "Huawei SUN2000-30KTL",
      type: "Tarmoqli",
      location: "Toshkent, Chilonzor Asosiy Bino",
      status: "online",
      statusLabel: "Faol",
      ratedKw: 30,
      currentKw: 24.8,
      dailyKwh: 142.5,
      dcVoltage: "684 V",
      acVoltage: "398 V / 50.0 Hz",
      batterySoc: null,
      tempC: 41,
      efficiency: 98.6,
      mppt1: "13.2 kW (685 V / 19.3 A)",
      mppt2: "11.6 kW (682 V / 17.0 A)",
      protocol: "Modbus TCP",
      firmware: "V200R001C00SPC125"
    },
    {
      id: "INV-DY-002",
      brand: "Deye SUN-12K-SG04LP3",
      type: "Gibrid",
      location: "Toshkent, Sergeli Omborxona",
      status: "online",
      statusLabel: "Faol",
      ratedKw: 12,
      currentKw: 9.4,
      dailyKwh: 58.2,
      dcVoltage: "542 V",
      acVoltage: "382 V / 50.0 Hz",
      batterySoc: 87,
      tempC: 38,
      efficiency: 97.5,
      mppt1: "5.1 kW (540 V / 9.4 A)",
      mppt2: "4.3 kW (544 V / 7.9 A)",
      protocol: "RS485 / Solarman",
      firmware: "Ver 1142-2026"
    },
    {
      id: "INV-GR-003",
      brand: "Growatt SPH 10000TL3",
      type: "Gibrid",
      location: "Samarqand, Logistika Markazi",
      status: "online",
      statusLabel: "Faol",
      ratedKw: 10,
      currentKw: 7.9,
      dailyKwh: 49.0,
      dcVoltage: "518 V",
      acVoltage: "380 V / 49.9 Hz",
      batterySoc: 74,
      tempC: 36,
      efficiency: 98.1,
      mppt1: "4.2 kW (520 V / 8.1 A)",
      mppt2: "3.7 kW (515 V / 7.2 A)",
      protocol: "ShineServer Wi-Fi",
      firmware: "YA1.0-0812"
    },
    {
      id: "INV-FR-004",
      brand: "Fronius Symo GEN24 10.0",
      type: "Gibrid",
      location: "Buxoro, Mehmonxona Majmuasi",
      status: "standby",
      statusLabel: "Kutishda",
      ratedKw: 10,
      currentKw: 1.2,
      dailyKwh: 34.8,
      dcVoltage: "460 V",
      acVoltage: "381 V / 50.0 Hz",
      batterySoc: 96,
      tempC: 31,
      efficiency: 97.9,
      mppt1: "0.7 kW (462 V / 1.5 A)",
      mppt2: "0.5 kW (458 V / 1.1 A)",
      protocol: "SunSpec Modbus",
      firmware: "ROW 1.28.7-1"
    },
    {
      id: "INV-SM-005",
      brand: "SMA Sunny Tripower 50",
      type: "Tarmoqli",
      location: "Navoiy, Ishlab chiqarish sexi",
      status: "online",
      statusLabel: "Faol",
      ratedKw: 50,
      currentKw: 43.1,
      dailyKwh: 268.4,
      dcVoltage: "740 V",
      acVoltage: "400 V / 50.0 Hz",
      batterySoc: null,
      tempC: 44,
      efficiency: 98.5,
      mppt1: "22.4 kW (742 V / 30.2 A)",
      mppt2: "20.7 kW (738 V / 28.0 A)",
      protocol: "Speedwire",
      firmware: "3.11.14.R"
    },
    {
      id: "INV-VC-006",
      brand: "Victron MultiPlus-II 48/5000",
      type: "Avtonom",
      location: "Zomin, Tog' bazasi (Off-grid)",
      status: "maintenance",
      statusLabel: "Sozlashda",
      ratedKw: 5,
      currentKw: 2.6,
      dailyKwh: 18.7,
      dcVoltage: "51.8 V",
      acVoltage: "228 V / 50.0 Hz",
      batterySoc: 62,
      tempC: 29,
      efficiency: 95.8,
      mppt1: "2.6 kW (142 V / 18.3 A)",
      mppt2: "—",
      protocol: "VE.Bus / VRM",
      firmware: "v508"
    },
    {
      id: "INV-SC-007",
      brand: "SmartClient ShineMonitor 15K",
      type: "Gibrid",
      location: "Toshkent, Shayxontohur",
      status: "online",
      statusLabel: "Faol",
      ratedKw: 15,
      currentKw: 11.8,
      dailyKwh: 69.4,
      dcVoltage: "560 V",
      acVoltage: "384 V / 50.0 Hz",
      batterySoc: 84,
      tempC: 37,
      efficiency: 98.0,
      mppt1: "6.2 kW (562 V / 11.0 A)",
      mppt2: "5.6 kW (558 V / 10.0 A)",
      protocol: "ShineMonitor Cloud (Eybond)",
      firmware: "SC-2026.4"
    }
  ];

  const HASH_TO_VIEW = {
    "#bosh-sahifa": "home",
    "#inverterlar": "types",
    "#tahlil": "analytics",
    "#kabinet": "cabinet"
  };

  const VIEW_TO_HASH = {
    home: "#bosh-sahifa",
    types: "#inverterlar",
    analytics: "#tahlil",
    cabinet: "#kabinet"
  };

  const state = {
    session: loadSession(),
    backendInverters: null,
    customInverters: loadCustomInverters(),
    tariffPrice: loadTariffPrice(),
    theme: loadTheme(),
    activePeriod: "daily",
    livePollingTimer: null,
    selectedAnalyticsInverterId: "all",
    activeView: HASH_TO_VIEW[window.location.hash] || "home",
    typesFilter: "all",
    filterType: "all",
    searchQuery: "",
    activeDetailId: null
  };

  const els = {
    themeToggleBtn: document.getElementById("theme-toggle-btn"),
    themeIconMoon: document.getElementById("theme-icon-moon"),
    themeIconSun: document.getElementById("theme-icon-sun"),
    headerActions: document.getElementById("header-actions"),
    headerLoginBtn: document.getElementById("header-login-btn"),
    heroCtaBtn: document.getElementById("hero-cta-btn"),
    supportedTypesGrid: document.getElementById("supported-types-grid"),
    dashboardEyebrow: document.getElementById("dashboard-eyebrow"),
    dashboardHeading: document.getElementById("dashboard-heading"),
    dashboardTopActions: document.getElementById("dashboard-top-actions"),
    analyticsLocked: document.getElementById("analytics-locked"),
    analyticsContent: document.getElementById("analytics-content"),
    analyticsInverterPills: document.getElementById("analytics-inverter-pills"),
    typesFilterPills: document.getElementById("types-filter-pills"),
    typesAddBtn: document.getElementById("types-add-btn"),
    authGate: document.getElementById("auth-gate"),
    protectedDashboard: document.getElementById("protected-dashboard"),
    loginForm: document.getElementById("login-form"),
    loginProvider: document.getElementById("login-provider"),
    loginUsername: document.getElementById("login-username"),
    loginPassword: document.getElementById("login-password"),
    loginCompanyKey: document.getElementById("login-company-key"),
    companyKeyGroup: document.getElementById("company-key-group"),
    loginSubmitBtn: document.getElementById("login-submit-btn"),
    loginError: document.getElementById("login-error"),
    liveSummaryGrid: document.getElementById("live-summary-grid"),
    tariffPriceInput: document.getElementById("tariff-price-input"),
    revenueSummaryPills: document.getElementById("revenue-summary-pills"),
    periodTabs: document.getElementById("period-tabs"),
    periodChartTitle: document.getElementById("period-chart-title"),
    periodChartSubtitle: document.getElementById("period-chart-subtitle"),
    periodChartContainer: document.getElementById("period-chart-container"),
    shareChartContainer: document.getElementById("share-chart-container"),
    filterPills: document.getElementById("filter-pills"),
    inverterSearch: document.getElementById("inverter-search"),
    livePollingBtn: document.getElementById("live-polling-btn"),
    invertersGrid: document.getElementById("inverters-grid"),
    detailModal: document.getElementById("detail-modal"),
    detailModalCategory: document.getElementById("detail-modal-category"),
    detailModalTitle: document.getElementById("detail-modal-title"),
    detailModalSubtitle: document.getElementById("detail-modal-subtitle"),
    detailModalBody: document.getElementById("detail-modal-body"),
    refreshTelemetryBtn: document.getElementById("refresh-telemetry-btn"),
    detailAnalyticsBtn: document.getElementById("detail-analytics-btn"),
    closeDetailModal: document.getElementById("close-detail-modal"),
    closeDetailModalBtn: document.getElementById("close-detail-modal-btn"),
    openAddModalBtn: document.getElementById("open-add-modal-btn"),
    addModal: document.getElementById("add-modal"),
    closeAddModal: document.getElementById("close-add-modal"),
    cancelAddModal: document.getElementById("cancel-add-modal"),
    addInverterForm: document.getElementById("add-inverter-form"),
    openSupportNavBtn: document.getElementById("open-support-nav-btn"),
    authSupportBtn: document.getElementById("auth-support-btn"),
    supportModal: document.getElementById("support-modal"),
    closeSupportModal: document.getElementById("close-support-modal"),
    cancelSupportModal: document.getElementById("cancel-support-modal"),
    supportForm: document.getElementById("support-form"),
    supportFeedback: document.getElementById("support-feedback"),
    supportSubmitBtn: document.getElementById("support-submit-btn")
  };

  function loadSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveSession(session) {
    state.session = session;
    if (session) {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    } else {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    }
  }

  function loadCustomInverters() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_INVERTERS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCustomInverters(items) {
    state.customInverters = items;
    localStorage.setItem(STORAGE_KEYS.CUSTOM_INVERTERS, JSON.stringify(items));
  }

  function loadTariffPrice() {
    try {
      const val = parseFloat(localStorage.getItem(STORAGE_KEYS.TARIFF_PRICE));
      return Number.isFinite(val) && val > 0 ? val : 1000;
    } catch {
      return 1000;
    }
  }

  function saveTariffPrice(price) {
    state.tariffPrice = price;
    localStorage.setItem(STORAGE_KEYS.TARIFF_PRICE, String(price));
  }

  function loadTheme() {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME) === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  }

  function applyTheme(theme) {
    state.theme = theme;
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    localStorage.setItem(STORAGE_KEYS.THEME, theme);

    if (els.themeToggleBtn) {
      const isDark = theme === "dark";
      els.themeToggleBtn.setAttribute(
        "aria-label",
        isDark ? "Kunduzgi rejimga o'tish" : "Tungi rejimga o'tish"
      );
    }
  }

  function formatMoney(amount) {
    return `${Math.round(amount).toLocaleString("ru-RU").replace(/\u00a0/g, " ")} so'm`;
  }

  function getAllUserInverters() {
    if (!state.session) return [];
    if (state.session.backendToken && Array.isArray(state.backendInverters)) {
      return [...state.backendInverters, ...state.customInverters];
    }
    const combined = [...INITIAL_INVERTERS, ...state.customInverters];
    if (state.session.role === "inverter") {
      return combined.filter(
        (item) =>
          item.id === state.session.inverterId ||
          (item.invLogin && item.invLogin.toLowerCase() === state.session.username)
      );
    }
    const user = USERS[state.session.username];
    if (!user || !user.allowedIds) return combined;
    return combined.filter(
      (item) => user.allowedIds.includes(item.id) || item.owner === state.session.username
    );
  }

  async function syncBackendInverters() {
    if (!state.session || !state.session.backendToken) return;
    try {
      const res = await fetch("/api/inverters", {
        headers: { Authorization: `Bearer ${state.session.backendToken}` }
      });
      if (!res.ok) {
        if (res.status === 401) {
          handleLogout();
        }
        return;
      }
      const data = await res.json();
      if (Array.isArray(data.inverters)) {
        state.backendInverters = data.inverters;
        renderDashboard();
      }
    } catch {
      // Network/offline fallback keeps existing cached data
    }
  }

  function openAddModalWithPreset(brand) {
    const brandSelect = document.getElementById("new-brand");
    const companyGroup = document.getElementById("new-company-key-group");
    const errBox = document.getElementById("add-inverter-error");
    if (errBox) errBox.hidden = true;

    if (brand && brandSelect) {
      const matchingOption = Array.from(brandSelect.options).find((opt) =>
        brand.toLowerCase().includes(opt.value.split(" ")[0].toLowerCase())
      );
      if (matchingOption) brandSelect.value = matchingOption.value;
    }
    if (companyGroup && brandSelect) {
      companyGroup.hidden = !brandSelect.value.toLowerCase().includes("smartclient");
    }
    els.addModal.hidden = false;
  }

  function navigateTo(viewName, updateHash = true) {
    const validView = VIEW_TO_HASH[viewName] ? viewName : "home";
    state.activeView = validView;

    document.querySelectorAll(".page-view").forEach((el) => {
      el.hidden = el.getAttribute("data-view") !== validView;
    });

    document.querySelectorAll(".site-nav [data-nav]").forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("data-nav") === validView);
    });

    if (updateHash && window.location.hash !== VIEW_TO_HASH[validView]) {
      history.replaceState(null, "", VIEW_TO_HASH[validView]);
    }

    if (validView === "analytics" && state.session) {
      renderAnalyticsSection();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderSupportedTypes() {
    const filteredTypes = SUPPORTED_INVERTER_TYPES.filter(
      (item) => state.typesFilter === "all" || item.category.includes(state.typesFilter)
    );

    els.supportedTypesGrid.innerHTML = filteredTypes.map(
      (item) => `
      <article class="card card-interactive">
        <div class="card-top">
          <span class="chip">${item.category}</span>
          <span class="muted-text">${item.efficiency}</span>
        </div>
        <h3 class="card-title">${item.brand}</h3>
        <p class="card-subtitle">${item.powerRange}</p>
        <p class="card-desc">${item.description}</p>
        <div class="card-meta">
          <span>${item.protocol}</span>
          <button
            type="button"
            class="btn btn-secondary"
            data-connect-brand="${item.brand}"
            data-connect-type="${item.category}"
          >
            Ulash / Kiritish
          </button>
        </div>
      </article>
    `
    ).join("");

    els.supportedTypesGrid.querySelectorAll("[data-connect-brand]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openAddModalWithPreset(
          btn.getAttribute("data-connect-brand"),
          btn.getAttribute("data-connect-type")
        );
      });
    });
  }

  function renderAuthState() {
    const isLoggedIn = Boolean(state.session);

    els.authGate.hidden = isLoggedIn;
    els.protectedDashboard.hidden = !isLoggedIn;
    if (els.analyticsLocked) els.analyticsLocked.hidden = isLoggedIn;
    if (els.analyticsContent) els.analyticsContent.hidden = !isLoggedIn;

    if (isLoggedIn) {
      els.headerActions.innerHTML = `
        <span class="chip">${state.session.fullName}</span>
        <button type="button" class="btn btn-secondary" id="header-logout-btn">Chiqish</button>
      `;
      document.getElementById("header-logout-btn").addEventListener("click", handleLogout);

      els.heroCtaBtn.textContent = "Inverterlar paneliga o'tish";
      els.dashboardEyebrow.textContent = `Faol foydalanuvchi: ${state.session.fullName}`;
      els.dashboardHeading.textContent = "Barcha ulangan inverterlar";
      els.dashboardTopActions.innerHTML = `
        <button type="button" class="btn btn-secondary" id="dashboard-logout-btn">Tizimdan chiqish</button>
      `;
      document.getElementById("dashboard-logout-btn").addEventListener("click", handleLogout);

      renderDashboard();
    } else {
      els.headerActions.innerHTML = `
        <button type="button" class="btn btn-primary" id="header-login-btn">Kabinetga kirish</button>
      `;
      document.getElementById("header-login-btn").addEventListener("click", scrollToLogin);

      els.heroCtaBtn.textContent = "Kabinetga kirish";
      els.dashboardEyebrow.textContent = "Shaxsiy kabinet";
      els.dashboardHeading.textContent = "Inverterlar monitoring paneli";
      els.dashboardTopActions.innerHTML = "";
    }
  }

  function renderRevenueSummary(totalDailyKwh) {
    const periods = [
      { label: "Kunlik", kwh: totalDailyKwh },
      { label: "Haftalik", kwh: totalDailyKwh * 6.8 },
      { label: "Oylik", kwh: totalDailyKwh * 29.5 },
      { label: "Yillik", kwh: totalDailyKwh * 348 }
    ];

    els.revenueSummaryPills.innerHTML = periods
      .map(
        (p) => `
      <div class="rev-box">
        <div class="rev-box-label">${p.label}</div>
        <div class="rev-box-kwh">${Math.round(p.kwh).toLocaleString("ru-RU").replace(/\u00a0/g, " ")} kWh</div>
        <div class="rev-box-money">${formatMoney(p.kwh * state.tariffPrice)}</div>
      </div>
    `
      )
      .join("");
  }

  function getPeriodSeries(period, totalDailyKwh) {
    const base = Math.max(totalDailyKwh, 1);
    const configs = {
      daily: {
        title: "Kunlik energiya va daromad (soatbay)",
        labels: ["07:00", "09:00", "11:00", "13:00", "15:00", "17:00", "19:00", "21:00"],
        weights: [0.04, 0.11, 0.18, 0.23, 0.21, 0.14, 0.07, 0.02],
        scale: base
      },
      weekly: {
        title: "Haftalik energiya va daromad",
        labels: ["Dush", "Sesh", "Chor", "Pay", "Jum", "Shan", "Yak"],
        weights: [0.14, 0.15, 0.13, 0.16, 0.15, 0.14, 0.13],
        scale: base * 6.8
      },
      monthly: {
        title: "Oylik energiya va daromad (5 kunlik)",
        labels: ["1–5", "6–10", "11–15", "16–20", "21–25", "26–30"],
        weights: [0.15, 0.17, 0.18, 0.16, 0.18, 0.16],
        scale: base * 29.5
      },
      yearly: {
        title: "Yillik energiya va daromad (oylar)",
        labels: ["Yan", "Fev", "Mar", "Apr", "May", "Iyn", "Iyl", "Avg", "Sen", "Okt", "Noy", "Dek"],
        weights: [0.045, 0.055, 0.075, 0.09, 0.11, 0.125, 0.13, 0.12, 0.095, 0.07, 0.045, 0.04],
        scale: base * 348
      }
    };

    const cfg = configs[period] || configs.daily;
    return {
      title: cfg.title,
      points: cfg.labels.map((label, idx) => {
        const kwh = +(cfg.scale * cfg.weights[idx]).toFixed(1);
        return { label, kwh, money: kwh * state.tariffPrice };
      })
    };
  }

  function renderPeriodChart(totalDailyKwh, selectedInverter = null) {
    const series = getPeriodSeries(state.activePeriod, totalDailyKwh);
    els.periodChartTitle.textContent = selectedInverter
      ? `${selectedInverter.brand} — ${series.title}`
      : series.title;
    els.periodChartSubtitle.textContent = `1 kWh = ${formatMoney(state.tariffPrice)} · Ustun ustiga olib boring`;

    const width = 560;
    const height = 230;
    const padLeft = 48;
    const padRight = 14;
    const padTop = 18;
    const padBottom = 32;
    const chartW = width - padLeft - padRight;
    const chartH = height - padTop - padBottom;

    const maxKwh = Math.max(...series.points.map((p) => p.kwh), 1);
    const barSlot = chartW / series.points.length;
    const barW = Math.min(34, barSlot * 0.58);

    const gridLines = [0, 0.25, 0.5, 0.75, 1]
      .map((ratio) => {
        const y = padTop + chartH * (1 - ratio);
        const val = Math.round(maxKwh * ratio);
        return `
          <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="var(--chart-grid)" stroke-dasharray="4 4" />
          <text x="${padLeft - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--chart-label)">${val}</text>
        `;
      })
      .join("");

    const bars = series.points
      .map((pt, idx) => {
        const barH = Math.max(4, (pt.kwh / maxKwh) * chartH);
        const x = padLeft + idx * barSlot + (barSlot - barW) / 2;
        const y = padTop + chartH - barH;
        const cx = x + barW / 2;

        return `
          <g class="chart-bar-group" data-label="${pt.label}" data-kwh="${pt.kwh}" data-money="${Math.round(pt.money)}" data-cx="${cx}" data-y="${y}">
            <rect class="chart-bar-rect" style="--bar-index:${idx}" x="${x}" y="${y}" width="${barW}" height="${barH}" rx="8" fill="url(#skyBarGrad)" />
            <text x="${cx}" y="${height - 10}" text-anchor="middle" font-size="11" font-weight="600" fill="var(--chart-label)">${pt.label}</text>
          </g>
        `;
      })
      .join("");

    els.periodChartContainer.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="${series.title}">
        <defs>
          <linearGradient id="skyBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2563eb" />
            <stop offset="100%" stop-color="#6d86f5" />
          </linearGradient>
        </defs>
        ${gridLines}
        ${bars}
      </svg>
      <div class="chart-tooltip" id="chart-tooltip" hidden></div>
    `;

    const tooltip = document.getElementById("chart-tooltip");
    const svg = els.periodChartContainer.querySelector("svg");

    els.periodChartContainer.querySelectorAll(".chart-bar-group").forEach((group) => {
      group.addEventListener("mouseenter", () => {
        const label = group.getAttribute("data-label");
        const kwh = group.getAttribute("data-kwh");
        const money = Number(group.getAttribute("data-money"));
        const cx = Number(group.getAttribute("data-cx"));
        const y = Number(group.getAttribute("data-y"));
        const rect = svg.getBoundingClientRect();
        const pxX = (cx / width) * rect.width;
        const pxY = (y / height) * rect.height;

        tooltip.innerHTML = `<div>${label}: <strong>${kwh} kWh</strong></div><div>Daromad: <strong>${formatMoney(money)}</strong></div>`;
        tooltip.style.left = `${pxX}px`;
        tooltip.style.top = `${Math.max(12, pxY - 8)}px`;
        tooltip.hidden = false;
      });

      group.addEventListener("mouseleave", () => {
        tooltip.hidden = true;
      });
    });
  }

  function renderShareChart(allInverters, selectedInverter = null) {
    const totalDaily = allInverters.reduce((sum, item) => sum + item.dailyKwh, 0);
    if (allInverters.length === 0 || totalDaily <= 0) {
      els.shareChartContainer.innerHTML = `<p class="muted-text">Ma'lumot yo'q</p>`;
      return;
    }

    const radius = 70;
    const circumference = 2 * Math.PI * radius;

    if (selectedInverter) {
      const share = selectedInverter.dailyKwh / totalDaily;
      const pct = Math.round(share * 100);
      const dash = share * circumference;

      els.shareChartContainer.innerHTML = `
        <svg viewBox="0 0 190 190" class="donut-svg" role="img" aria-label="${selectedInverter.brand} ulushi">
          <circle cx="95" cy="95" r="${radius}" fill="none" stroke="rgba(148,179,255,0.22)" stroke-width="24" />
          <circle
            cx="95"
            cy="95"
            r="${radius}"
            fill="none"
            stroke="#2563eb"
            stroke-width="24"
            stroke-dasharray="${dash} ${circumference - dash}"
            transform="rotate(-90 95 95)"
          />
          <text x="95" y="90" text-anchor="middle" font-size="22" font-weight="800" fill="var(--ink)">${pct}%</text>
          <text x="95" y="110" text-anchor="middle" font-size="11" font-weight="600" fill="var(--chart-label)">Umumiy ulush</text>
        </svg>
        <div class="donut-legend">
          <div class="legend-item">
            <span class="legend-left"><span class="legend-name">Qurilma ID</span></span>
            <span class="legend-val">${selectedInverter.id}</span>
          </div>
          <div class="legend-item">
            <span class="legend-left"><span class="legend-name">Joriy quvvat</span></span>
            <span class="legend-val">${selectedInverter.currentKw.toFixed(1)} / ${selectedInverter.ratedKw} kW</span>
          </div>
          <div class="legend-item">
            <span class="legend-left"><span class="legend-name">Kunlik daromad</span></span>
            <span class="legend-val">${formatMoney(selectedInverter.dailyKwh * state.tariffPrice)}</span>
          </div>
          <button type="button" class="btn btn-secondary btn-full" id="reset-analytics-all-btn">
            Barcha inverterlarga qaytish
          </button>
        </div>
      `;

      const resetBtn = document.getElementById("reset-analytics-all-btn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.selectedAnalyticsInverterId = "all";
          renderAnalyticsSection();
        });
      }
      return;
    }

    const blues = ["#1d4ed8", "#2563eb", "#4f75f5", "#6d86f5", "#93aefb", "#b9cbfd"];
    let offset = 0;

    const segments = allInverters
      .map((inv, idx) => {
        const share = inv.dailyKwh / totalDaily;
        const dash = share * circumference;
        const color = blues[idx % blues.length];
        const seg = `
          <circle
            cx="95"
            cy="95"
            r="${radius}"
            fill="none"
            stroke="${color}"
            stroke-width="24"
            stroke-dasharray="${dash} ${circumference - dash}"
            stroke-dashoffset="${-offset}"
            transform="rotate(-90 95 95)"
          />
        `;
        offset += dash;
        return seg;
      })
      .join("");

    const legend = allInverters
      .map((inv, idx) => {
        const pct = Math.round((inv.dailyKwh / totalDaily) * 100);
        const color = blues[idx % blues.length];
        return `
          <button type="button" class="legend-item legend-item-clickable" data-select-analytics="${inv.id}" style="border:none;width:100%;text-align:left;cursor:pointer;">
            <span class="legend-left">
              <span class="legend-dot" style="background:${color}"></span>
              <span class="legend-name">${inv.brand}</span>
            </span>
            <span class="legend-val">${pct}% · ${inv.dailyKwh.toFixed(1)} kWh</span>
          </button>
        `;
      })
      .join("");

    els.shareChartContainer.innerHTML = `
      <svg viewBox="0 0 190 190" class="donut-svg" role="img" aria-label="Inverterlar ulushi">
        <circle cx="95" cy="95" r="${radius}" fill="none" stroke="rgba(148,179,255,0.22)" stroke-width="24" />
        ${segments}
        <text x="95" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="var(--ink)">${totalDaily.toFixed(0)} kWh</text>
        <text x="95" y="110" text-anchor="middle" font-size="11" font-weight="600" fill="var(--chart-label)">Kunlik jami</text>
      </svg>
      <div class="donut-legend">${legend}</div>
    `;

    els.shareChartContainer.querySelectorAll("[data-select-analytics]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedAnalyticsInverterId = btn.getAttribute("data-select-analytics");
        renderAnalyticsSection();
      });
    });
  }

  function renderAnalyticsSection() {
    const allInverters = getAllUserInverters();
    if (!els.analyticsInverterPills) return;

    const selectedInverter =
      state.selectedAnalyticsInverterId === "all"
        ? null
        : allInverters.find((inv) => inv.id === state.selectedAnalyticsInverterId) || null;

    if (!selectedInverter && state.selectedAnalyticsInverterId !== "all") {
      state.selectedAnalyticsInverterId = "all";
    }

    const pillsHtml = [
      `<button type="button" class="chip-btn ${state.selectedAnalyticsInverterId === "all" ? "is-active" : ""}" data-analytics-inv="all">Barchasi (Umumiy)</button>`,
      ...allInverters.map(
        (inv) =>
          `<button type="button" class="chip-btn ${state.selectedAnalyticsInverterId === inv.id ? "is-active" : ""}" data-analytics-inv="${inv.id}">${inv.brand}</button>`
      )
    ].join("");

    els.analyticsInverterPills.innerHTML = pillsHtml;
    els.analyticsInverterPills.querySelectorAll("[data-analytics-inv]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedAnalyticsInverterId = btn.getAttribute("data-analytics-inv");
        renderAnalyticsSection();
      });
    });

    const targetDailyKwh = selectedInverter
      ? selectedInverter.dailyKwh
      : allInverters.reduce((sum, item) => sum + item.dailyKwh, 0);

    els.tariffPriceInput.value = state.tariffPrice;
    renderRevenueSummary(targetDailyKwh);
    renderPeriodChart(targetDailyKwh, selectedInverter);
    renderShareChart(allInverters, selectedInverter);
  }

  function renderDashboard() {
    const allInverters = getAllUserInverters();
    const totalKw = allInverters.reduce((sum, item) => sum + item.currentKw, 0);
    const totalDaily = allInverters.reduce((sum, item) => sum + item.dailyKwh, 0);
    const activeCount = allInverters.filter((item) => item.status === "online").length;

    renderAnalyticsSection();

    els.liveSummaryGrid.innerHTML = `
      <article class="card stat-card">
        <span class="icon-square" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"></path>
          </svg>
        </span>
        <div>
          <div class="stat-value">${totalKw.toFixed(1)} kW</div>
          <div class="stat-label">Joriy umumiy generatsiya</div>
        </div>
      </article>
      <article class="card stat-card">
        <span class="icon-square" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="4"></circle>
            <path d="M12 2v2"></path>
            <path d="M12 20v2"></path>
            <path d="M2 12h2"></path>
            <path d="M20 12h2"></path>
          </svg>
        </span>
        <div>
          <div class="stat-value">${totalDaily.toFixed(1)} kWh</div>
          <div class="stat-label">Bugungi ishlab chiqarilgan energiya</div>
        </div>
      </article>
      <article class="card stat-card">
        <span class="icon-square" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="4" y="4" width="16" height="16" rx="2"></rect>
            <path d="M9 9h6v6H9z"></path>
          </svg>
        </span>
        <div>
          <div class="stat-value">${activeCount} / ${allInverters.length}</div>
          <div class="stat-label">Faol ishlayotgan inverterlar</div>
        </div>
      </article>
    `;

    const query = state.searchQuery.trim().toLowerCase();
    const filtered = allInverters.filter((item) => {
      const matchesType = state.filterType === "all" || item.type === state.filterType;
      const matchesQuery =
        !query ||
        item.brand.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query);
      return matchesType && matchesQuery;
    });

    if (filtered.length === 0) {
      els.invertersGrid.innerHTML = `
        <div class="card empty-state">
          <h3>Inverter topilmadi</h3>
          <p class="muted-text">Filtrlarni o'zgartiring yoki qidiruv so'zini tekshiring.</p>
        </div>
      `;
      return;
    }

    els.invertersGrid.innerHTML = filtered
      .map(
        (inv) => `
      <article class="card card-interactive">
        <div class="card-top">
          <span class="chip">${inv.type}</span>
          <span class="status-pill status-${inv.status}">${inv.statusLabel}</span>
        </div>
        <h3 class="card-title">${inv.brand}</h3>
        <p class="card-subtitle">${inv.id} · ${inv.location}</p>

        <ul class="spec-list">
          <li class="spec-row">
            <span>Joriy quvvat</span>
            <strong>${inv.currentKw.toFixed(1)} / ${inv.ratedKw} kW</strong>
          </li>
          <li class="spec-row">
            <span>Kunlik energiya</span>
            <strong>${inv.dailyKwh.toFixed(1)} kWh</strong>
          </li>
          <li class="spec-row">
            <span>Bugungi daromad</span>
            <strong>${formatMoney(inv.dailyKwh * state.tariffPrice)}</strong>
          </li>
          <li class="spec-row">
            <span>DC / AC kuchlanish</span>
            <strong>${inv.dcVoltage} · ${inv.acVoltage.split(" / ")[0]}</strong>
          </li>
          <li class="spec-row">
            <span>${inv.batterySoc !== null ? "Batareya zaryadi" : "Samaradorlik"}</span>
            <strong>${inv.batterySoc !== null ? `${inv.batterySoc}%` : `${inv.efficiency}%`}</strong>
          </li>
        </ul>

        <div class="card-meta">
          <span>Harorat: ${inv.tempC}°C</span>
          <div class="card-actions-inline">
            <button type="button" class="btn btn-secondary" data-open-analytics="${inv.id}">
              Tahlil
            </button>
            <button type="button" class="btn btn-secondary" data-detail-id="${inv.id}">
              Batafsil
            </button>
          </div>
        </div>
      </article>
    `
      )
      .join("");

    els.invertersGrid.querySelectorAll("[data-open-analytics]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedAnalyticsInverterId = btn.getAttribute("data-open-analytics");
        renderAnalyticsSection();
        navigateTo("analytics");
      });
    });

    els.invertersGrid.querySelectorAll("[data-detail-id]").forEach((btn) => {
      btn.addEventListener("click", () => openDetailModal(btn.getAttribute("data-detail-id")));
    });
  }

  function openDetailModal(inverterId) {
    const inv = getAllUserInverters().find((item) => item.id === inverterId);
    if (!inv) return;

    state.activeDetailId = inverterId;
    els.detailModalCategory.textContent = `${inv.type} · ${inv.statusLabel}`;
    els.detailModalTitle.textContent = inv.brand;
    els.detailModalSubtitle.textContent = `${inv.id} — ${inv.location}`;

    els.detailModalBody.innerHTML = `
      <ul class="spec-list">
        <li class="spec-row"><span>Joriy chiqish quvvati</span><strong>${inv.currentKw.toFixed(1)} kW (Nominal: ${inv.ratedKw} kW)</strong></li>
        <li class="spec-row"><span>Kunlik ishlab chiqarish</span><strong>${inv.dailyKwh.toFixed(1)} kWh</strong></li>
        <li class="spec-row"><span>DC Kirish kuchlanishi</span><strong>${inv.dcVoltage}</strong></li>
        <li class="spec-row"><span>AC Tarmoq chiqishi</span><strong>${inv.acVoltage}</strong></li>
        <li class="spec-row"><span>MPPT 1 string</span><strong>${inv.mppt1}</strong></li>
        <li class="spec-row"><span>MPPT 2 string</span><strong>${inv.mppt2}</strong></li>
        <li class="spec-row"><span>Batareya holati (SoC)</span><strong>${inv.batterySoc !== null ? `${inv.batterySoc}%` : "Batareyasiz (Tarmoqli)"}</strong></li>
        <li class="spec-row"><span>Ichki harorat</span><strong>${inv.tempC}°C</strong></li>
        <li class="spec-row"><span>Konversiya samaradorligi</span><strong>${inv.efficiency}%</strong></li>
        <li class="spec-row"><span>Aloqa protokoli</span><strong>${inv.protocol}</strong></li>
        <li class="spec-row"><span>Dasturiy ta'minot (Firmware)</span><strong>${inv.firmware}</strong></li>
      </ul>
    `;

    els.detailModal.hidden = false;
  }

  function closeDetailModal() {
    els.detailModal.hidden = true;
    state.activeDetailId = null;
  }

  function refreshActiveTelemetry() {
    if (!state.activeDetailId) return;
    const inv = getAllUserInverters().find((item) => item.id === state.activeDetailId);
    if (!inv) return;

    const delta = (Math.random() - 0.45) * 0.6;
    inv.currentKw = Math.max(0.4, Math.min(inv.ratedKw, +(inv.currentKw + delta).toFixed(1)));
    inv.dailyKwh = +(inv.dailyKwh + 0.2).toFixed(1);
    if (inv.batterySoc !== null) {
      inv.batterySoc = Math.max(15, Math.min(100, inv.batterySoc + (delta > 0 ? 1 : 0)));
    }

    renderDashboard();
    openDetailModal(inv.id);
  }

  async function handleLoginSubmit(event) {
    event.preventDefault();
    const provider = els.loginProvider ? els.loginProvider.value : "demo";
    const username = els.loginUsername.value.trim();
    const password = els.loginPassword.value;
    const companyKey = els.loginCompanyKey ? els.loginCompanyKey.value.trim() : "";

    if (!username || !password) {
      els.loginError.textContent = "Login va parolni kiriting.";
      els.loginError.hidden = false;
      return;
    }

    if (els.loginSubmitBtn) {
      els.loginSubmitBtn.disabled = true;
      els.loginSubmitBtn.textContent = "Ulanmoqda...";
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, username, password, companyKey })
      });

      const data = await res.json();
      if (res.ok && data.token) {
        els.loginError.hidden = true;
        saveSession({
          username: data.user.username,
          fullName: data.user.fullName,
          role: data.user.providerId,
          backendToken: data.token
        });
        els.loginForm.reset();
        if (els.loginProvider) els.loginProvider.value = provider;
        await syncBackendInverters();
        renderAuthState();
        return;
      }

      if (provider === "shinemonitor") {
        els.loginError.textContent = data.error || "SmartClient / ShineMonitor ga ulanib bo'lmadi.";
        els.loginError.hidden = false;
        return;
      }
    } catch {
      // Fallback to local demo/custom inverter check if backend is not running
    } finally {
      if (els.loginSubmitBtn) {
        els.loginSubmitBtn.disabled = false;
        els.loginSubmitBtn.textContent = "Kabinetga kirish";
      }
    }

    const lowerUser = username.toLowerCase();
    const user = USERS[lowerUser];

    if (user && user.password === password) {
      els.loginError.hidden = true;
      saveSession({ username: lowerUser, fullName: user.fullName, role: user.role });
      els.loginForm.reset();
      renderAuthState();
      return;
    }

    const combined = [...INITIAL_INVERTERS, ...state.customInverters];
    const matchedInverter = combined.find(
      (inv) =>
        inv.invLogin &&
        inv.invLogin.toLowerCase() === lowerUser &&
        inv.invPassword === password
    );

    if (matchedInverter) {
      els.loginError.hidden = true;
      saveSession({
        username: lowerUser,
        fullName: `${matchedInverter.brand} (${matchedInverter.invLogin})`,
        role: "inverter",
        inverterId: matchedInverter.id
      });
      els.loginForm.reset();
      renderAuthState();
      return;
    }

    els.loginError.textContent =
      "Login yoki parol noto'g'ri. Demo hisoblardan foydalaning yoki yangi inverter kiriting.";
    els.loginError.hidden = false;
  }

  function toggleLivePolling() {
    if (state.livePollingTimer) {
      clearInterval(state.livePollingTimer);
      state.livePollingTimer = null;
      if (els.livePollingBtn) {
        els.livePollingBtn.textContent = "Jonli rejim: O'chiq";
        els.livePollingBtn.classList.remove("is-active");
      }
      return;
    }

    if (els.livePollingBtn) {
      els.livePollingBtn.textContent = "Jonli rejim: Yoqilgan (5s)";
      els.livePollingBtn.classList.add("is-active");
    }

    state.livePollingTimer = setInterval(async () => {
      if (!state.session) return;
      if (state.session.backendToken) {
        await syncBackendInverters();
        return;
      }
      getAllUserInverters().forEach((inv) => {
        if (inv.status === "online") {
          const delta = (Math.random() - 0.45) * 0.4;
          inv.currentKw = Math.max(0.5, Math.min(inv.ratedKw, +(inv.currentKw + delta).toFixed(1)));
          inv.dailyKwh = +(inv.dailyKwh + 0.05).toFixed(1);
        }
      });
      renderDashboard();
    }, 5000);
  }

  function handleLogout() {
    if (state.livePollingTimer) toggleLivePolling();
    if (state.session && state.session.backendToken) {
      fetch("/api/auth/logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${state.session.backendToken}` }
      }).catch(() => {});
    }
    state.backendInverters = null;
    saveSession(null);
    closeDetailModal();
    els.addModal.hidden = true;
    renderAuthState();
  }

  function scrollToLogin() {
    navigateTo("cabinet");
    if (!state.session) {
      setTimeout(() => els.loginUsername.focus(), 150);
    }
  }

  async function handleAddInverter(event) {
    event.preventDefault();
    const brand = document.getElementById("new-brand").value;
    const invLogin = document.getElementById("new-inv-login").value.trim();
    const invPassword = document.getElementById("new-inv-pass").value;
    const companyKeyInput = document.getElementById("new-company-key");
    const companyKey = companyKeyInput ? companyKeyInput.value.trim() : "";
    const errBox = document.getElementById("add-inverter-error");
    const submitBtn = document.getElementById("add-inverter-submit-btn");

    if (!invLogin || !invPassword) return;

    const isShineMonitor = brand.toLowerCase().includes("smartclient");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Inverterlar aniqlanmoqda...";
    }
    if (errBox) errBox.hidden = true;

    try {
      if (isShineMonitor) {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider: "shinemonitor",
            username: invLogin,
            password: invPassword,
            companyKey
          })
        });
        const data = await res.json();
        if (!res.ok || !data.token) {
          if (errBox) {
            errBox.textContent = data.error || "SmartClient hisobiga ulanib bo'lmadi.";
            errBox.hidden = false;
          }
          return;
        }

        saveSession({
          username: data.user.username,
          fullName: data.user.fullName,
          role: "shinemonitor",
          backendToken: data.token
        });
        els.addInverterForm.reset();
        els.addModal.hidden = true;
        await syncBackendInverters();
        renderAuthState();
        navigateTo("cabinet");
        return;
      }

      // Auto-discover matching demo/cloud inverters for other brands
      const brandPrefix = brand.split(" ")[0].toLowerCase();
      const matchedSamples = INITIAL_INVERTERS.filter((item) =>
        item.brand.toLowerCase().includes(brandPrefix)
      );
      const discovered = (matchedSamples.length ? matchedSamples : [INITIAL_INVERTERS[0]]).map(
        (sample, idx) => ({
          ...sample,
          id: `${sample.id}-${invLogin.slice(0, 3).toUpperCase()}${idx + 1}`,
          invLogin,
          invPassword,
          owner: invLogin.toLowerCase()
        })
      );

      saveCustomInverters([...state.customInverters, ...discovered]);
      els.addInverterForm.reset();
      els.addModal.hidden = true;

      saveSession({
        username: invLogin.toLowerCase(),
        fullName: `${brand} (${invLogin})`,
        role: "inverter",
        inverterId: discovered[0].id
      });
      renderAuthState();
      navigateTo("cabinet");
    } catch {
      if (errBox) {
        errBox.textContent = "Server bilan aloqa o'rnatilmadi. Qayta urinib ko'ring.";
        errBox.hidden = false;
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Inverterlarni aniqlash va ulash";
      }
    }
  }

  async function handleSupportSubmit(event) {
    event.preventDefault();
    const name = document.getElementById("support-name").value.trim();
    const contact = document.getElementById("support-contact").value.trim();
    const category = document.getElementById("support-category").value;
    const message = document.getElementById("support-message").value.trim();

    if (!name || !contact || !message) {
      els.supportFeedback.textContent = "Barcha maydonlarni to'ldiring.";
      els.supportFeedback.hidden = false;
      return;
    }

    els.supportSubmitBtn.disabled = true;
    els.supportSubmitBtn.textContent = "Yuborilmoqda...";

    try {
      const res = await fetch("/api/support/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, contact, category, message })
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        els.supportFeedback.textContent = "Xabaringiz Telegram orqali adminga yuborildi! Tez orada javob beramiz.";
        els.supportFeedback.hidden = false;
        els.supportForm.reset();
      } else {
        els.supportFeedback.textContent = data.error || "Xabarni yuborishda xatolik yuz berdi.";
        els.supportFeedback.hidden = false;
      }
    } catch {
      els.supportFeedback.textContent = "Server bilan aloqa o'rnatilmadi.";
      els.supportFeedback.hidden = false;
    } finally {
      els.supportSubmitBtn.disabled = false;
      els.supportSubmitBtn.textContent = "Telegram orqali yuborish";
    }
  }

  function openSupportModal() {
    if (els.supportFeedback) els.supportFeedback.hidden = true;
    if (els.supportModal) els.supportModal.hidden = false;
  }

  function closeSupportModal() {
    if (els.supportModal) els.supportModal.hidden = true;
  }

  function bindEvents() {
    if (els.themeToggleBtn) {
      els.themeToggleBtn.addEventListener("click", () => {
        applyTheme(state.theme === "dark" ? "light" : "dark");
      });
    }

    document.querySelectorAll("[data-nav], [data-nav-go]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const targetView = el.getAttribute("data-nav") || el.getAttribute("data-nav-go");
        navigateTo(targetView);
      });
    });

    const brandLink = document.querySelector(".brand");
    if (brandLink) {
      brandLink.addEventListener("click", (e) => {
        e.preventDefault();
        navigateTo("home");
      });
    }

    window.addEventListener("hashchange", () => {
      const view = HASH_TO_VIEW[window.location.hash] || "home";
      navigateTo(view, false);
    });

    if (els.typesFilterPills) {
      els.typesFilterPills.querySelectorAll("[data-type-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          els.typesFilterPills
            .querySelectorAll("[data-type-filter]")
            .forEach((b) => b.classList.remove("is-active"));
          btn.classList.add("is-active");
          state.typesFilter = btn.getAttribute("data-type-filter");
          renderSupportedTypes();
        });
      });
    }

    if (els.typesAddBtn) {
      els.typesAddBtn.addEventListener("click", () => {
        els.addModal.hidden = false;
      });
    }

    if (els.loginProvider && els.companyKeyGroup) {
      const updateCompanyKeyVisibility = () => {
        els.companyKeyGroup.hidden = els.loginProvider.value !== "shinemonitor";
      };
      els.loginProvider.addEventListener("change", updateCompanyKeyVisibility);
      updateCompanyKeyVisibility();
    }

    els.loginForm.addEventListener("submit", handleLoginSubmit);
    els.heroCtaBtn.addEventListener("click", scrollToLogin);

    document.querySelectorAll("[data-demo-user]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (els.loginProvider) {
          els.loginProvider.value = "demo";
          if (els.companyKeyGroup) els.companyKeyGroup.hidden = true;
        }
        els.loginUsername.value = btn.getAttribute("data-demo-user");
        els.loginPassword.value = btn.getAttribute("data-demo-pass");
        els.loginError.hidden = true;
      });
    });

    els.filterPills.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        els.filterPills.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.filterType = btn.getAttribute("data-filter");
        renderDashboard();
      });
    });

    if (els.livePollingBtn) {
      els.livePollingBtn.addEventListener("click", toggleLivePolling);
    }

    els.inverterSearch.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderDashboard();
    });

    els.tariffPriceInput.addEventListener("input", (e) => {
      const val = parseFloat(e.target.value);
      if (Number.isFinite(val) && val >= 0) {
        saveTariffPrice(val);
        renderDashboard();
      }
    });

    els.periodTabs.querySelectorAll("[data-period]").forEach((btn) => {
      btn.addEventListener("click", () => {
        els.periodTabs.querySelectorAll("[data-period]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.activePeriod = btn.getAttribute("data-period");
        renderAnalyticsSection();
      });
    });

    if (els.detailAnalyticsBtn) {
      els.detailAnalyticsBtn.addEventListener("click", () => {
        if (!state.activeDetailId) return;
        state.selectedAnalyticsInverterId = state.activeDetailId;
        closeDetailModal();
        renderAnalyticsSection();
        navigateTo("analytics");
      });
    }

    els.closeDetailModal.addEventListener("click", closeDetailModal);
    els.closeDetailModalBtn.addEventListener("click", closeDetailModal);
    els.refreshTelemetryBtn.addEventListener("click", refreshActiveTelemetry);
    els.detailModal.addEventListener("click", (e) => {
      if (e.target === els.detailModal) closeDetailModal();
    });

    const authAddBtn = document.getElementById("auth-add-inverter-btn");
    if (authAddBtn) {
      authAddBtn.addEventListener("click", () => {
        els.addModal.hidden = false;
      });
    }

    const newBrandSelect = document.getElementById("new-brand");
    const newCompanyGroup = document.getElementById("new-company-key-group");
    if (newBrandSelect && newCompanyGroup) {
      newBrandSelect.addEventListener("change", () => {
        newCompanyGroup.hidden = !newBrandSelect.value.toLowerCase().includes("smartclient");
      });
    }

    els.openAddModalBtn.addEventListener("click", () => {
      openAddModalWithPreset();
    });
    els.closeAddModal.addEventListener("click", () => {
      els.addModal.hidden = true;
    });
    els.cancelAddModal.addEventListener("click", () => {
      els.addModal.hidden = true;
    });
    els.addModal.addEventListener("click", (e) => {
      if (e.target === els.addModal) els.addModal.hidden = true;
    });
    els.addInverterForm.addEventListener("submit", handleAddInverter);

    if (els.openSupportNavBtn) els.openSupportNavBtn.addEventListener("click", openSupportModal);
    if (els.authSupportBtn) els.authSupportBtn.addEventListener("click", openSupportModal);
    if (els.closeSupportModal) els.closeSupportModal.addEventListener("click", closeSupportModal);
    if (els.cancelSupportModal) els.cancelSupportModal.addEventListener("click", closeSupportModal);
    if (els.supportModal) {
      els.supportModal.addEventListener("click", (e) => {
        if (e.target === els.supportModal) closeSupportModal();
      });
    }
    if (els.supportForm) els.supportForm.addEventListener("submit", handleSupportSubmit);
  }

  applyTheme(state.theme);
  renderSupportedTypes();
  bindEvents();
  renderAuthState();
  if (state.session && state.session.backendToken) {
    syncBackendInverters();
  }
  navigateTo(state.activeView, false);
})();

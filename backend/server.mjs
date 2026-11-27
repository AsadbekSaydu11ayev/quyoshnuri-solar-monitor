import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { CONFIG } from "./config.mjs";
import { ProviderRegistry } from "./core/ProviderRegistry.mjs";
import { SessionStore } from "./core/SessionStore.mjs";
import { TelegramNotifier } from "./core/TelegramNotifier.mjs";
import { DataStore } from "./core/DataStore.mjs";
import { ShineMonitorProvider } from "./providers/ShineMonitorProvider.mjs";
import { DemoProvider } from "./providers/DemoProvider.mjs";
import { HuaweiProvider } from "./providers/HuaweiProvider.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");

const registry = new ProviderRegistry();
registry.register(new ShineMonitorProvider());
registry.register(new DemoProvider());
registry.register(new HuaweiProvider());

const sessionStore = new SessionStore(CONFIG.sessionTtlMs);
const telegram = new TelegramNotifier(CONFIG.telegram);
const dataStore = new DataStore(path.join(__dirname, "data", "store.json"));

function checkInverterHealthAlerts(inverters) {
  const settings = dataStore.getSettings();
  if (!settings.autoAlertsEnabled) return;

  for (const inv of inverters) {
    if (inv.status === "offline") {
      telegram.sendAlert({
        title: `Inverter aloqadan uzildi: ${inv.brand}`,
        message: `${inv.id} (${inv.location}) hozir offline holatda.`,
        source: "Inverter Monitoring"
      });
    } else if (typeof inv.tempC === "number" && inv.tempC >= settings.tempAlertThreshold) {
      telegram.sendAlert({
        title: `Yuqori harorat: ${inv.brand}`,
        message: `${inv.id} harorati ${inv.tempC}°C ga yetdi!`,
        source: "Harorat nazorati"
      });
    } else if (typeof inv.batterySoc === "number" && inv.batterySoc <= settings.batteryAlertThreshold) {
      telegram.sendAlert({
        title: `Batareya quvvati kam: ${inv.brand}`,
        message: `${inv.id} batareyasi ${inv.batterySoc}% ga tushdi.`,
        source: "Batareya nazorati"
      });
    }
  }
}

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg"
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

function getBearerToken(req) {
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

async function handleApi(req, res, url) {
  if (req.method === "GET" && url.pathname === "/api/health") {
    return sendJson(res, 200, {
      ok: true,
      providers: registry.list(),
      timestamp: new Date().toISOString()
    });
  }

  if (req.method === "POST" && url.pathname === "/api/auth/login") {
    try {
      const body = await readJsonBody(req);
      const providerId = body.provider || "demo";
      const provider = registry.get(providerId);
      if (!provider) {
        return sendJson(res, 400, { error: `Noma'lum provayder: ${providerId}` });
      }

      const providerSession = await provider.authenticate({
        username: body.username,
        password: body.password,
        companyKey: body.companyKey
      });

      const session = sessionStore.create({
        providerId,
        providerSession
      });

      return sendJson(res, 200, {
        token: session.token,
        user: {
          username: providerSession.username,
          fullName: providerSession.fullName,
          providerId
        }
      });
    } catch (err) {
      if ((req.headers["content-type"] || "").includes("json")) {
        telegram.sendAlert({
          title: "Kirishda xatolik",
          message: err.message || "Autentifikatsiya muvaffaqiyatsiz tugadi",
          source: "Auth API"
        });
      }
      return sendJson(res, 401, { error: err.message || "Autentifikatsiya xatosi" });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/auth/logout") {
    const token = getBearerToken(req);
    if (token) sessionStore.delete(token);
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === "GET" && url.pathname === "/api/inverters") {
    const token = getBearerToken(req);
    const session = sessionStore.get(token);
    if (!session) {
      return sendJson(res, 401, { error: "Sessiya muddati tugagan yoki tizimga kirilmagan" });
    }

    try {
      const provider = registry.get(session.providerId);
      const inverters = await provider.fetchInverters(session.providerSession);
      checkInverterHealthAlerts(inverters);
      return sendJson(res, 200, {
        providerId: session.providerId,
        inverters
      });
    } catch (err) {
      telegram.sendAlert({
        title: "Inverter ma'lumotlarini olishda xatolik",
        message: err.message || "Bulut API bilan aloqa uzildi",
        source: session.providerId
      });
      return sendJson(res, 502, { error: err.message || "Inverter ma'lumotlarini olishda xatolik" });
    }
  }

  if (req.method === "GET" && url.pathname === "/api/telegram/status") {
    try {
      const bot = await telegram.getBotInfo();
      return sendJson(res, 200, {
        ok: true,
        botUsername: bot.username,
        botName: bot.first_name,
        chatId: telegram.chatId || null,
        configured: telegram.isConfigured()
      });
    } catch (err) {
      return sendJson(res, 502, { error: err.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/telegram/detect-chat") {
    try {
      const body = await readJsonBody(req);
      if (body.chatId) {
        telegram.setChatId(body.chatId);
        return sendJson(res, 200, { ok: true, chatId: telegram.chatId });
      }
      const detected = await telegram.detectChatId();
      if (!detected) {
        return sendJson(res, 404, {
          error: "Chat ID topilmadi. Avval Telegram'da botingizga /start yuboring, so'ng qayta bosing."
        });
      }
      return sendJson(res, 200, { ok: true, ...detected });
    } catch (err) {
      return sendJson(res, 502, { error: err.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/telegram/test") {
    try {
      const result = await telegram.sendMessage(
        "✅ QuyoshNuri: Telegram bot muvaffaqiyatli ulandi! Sayt yoki inverterlarda muammo bo'lsa shu yerga xabar keladi.",
        { force: true }
      );
      return sendJson(res, 200, { ok: true, ...result });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/alerts/report") {
    try {
      const body = await readJsonBody(req);
      const result = await telegram.sendAlert({
        title: body.title || "Saytda xatolik yuz berdi",
        message: body.message || "Noma'lum xatolik",
        source: body.source || "Frontend"
      });
      return sendJson(res, 200, { ok: true, result });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/support/send") {
    try {
      const body = await readJsonBody(req);
      const name = String(body.name || "").trim();
      const contact = String(body.contact || "").trim();
      const category = String(body.category || "Umumiy murojaat").trim();
      const message = String(body.message || "").trim();

      if (!name || !contact || !message) {
        return sendJson(res, 400, {
          error: "Ism, aloqa ma'lumoti (telefon/Telegram) va xabar matnini kiriting."
        });
      }

      const savedMsg = dataStore.addMessage({ name, contact, category, message });

      const timestamp = new Date().toLocaleString("uz-UZ", { timeZone: "Asia/Tashkent" });
      const text = [
        "📩 QuyoshNuri — Yangi foydalanuvchi murojaati",
        "",
        `👤 Ism: ${name}`,
        `📱 Aloqa: ${contact}`,
        `🏷 Mavzu: ${category}`,
        `💬 Xabar: ${message}`,
        `🕒 Vaqt: ${timestamp}`
      ].join("\n");

      const result = await telegram.sendMessage(text, { force: true }).catch((err) => ({
        warning: err.message
      }));
      return sendJson(res, 200, { ok: true, id: savedMsg.id, ...result });
    } catch (err) {
      return sendJson(res, 400, {
        error: err.message || "Xabarni saqlashda xatolik yuz berdi."
      });
    }
  }

  if (req.method === "GET" && url.pathname === "/api/admin/overview") {
    try {
      const demoProvider = registry.get("demo");
      const demoInverters = await demoProvider.fetchInverters({ allowedIds: null });
      const activeSessions = sessionStore.sessions.size;
      const messages = dataStore.getMessages();
      const settings = dataStore.getSettings();

      const totalCurrentKw = +demoInverters.reduce((s, i) => s + i.currentKw, 0).toFixed(1);
      const totalDailyKwh = +demoInverters.reduce((s, i) => s + i.dailyKwh, 0).toFixed(1);
      const onlineCount = demoInverters.filter((i) => i.status === "online").length;
      const unreadCount = messages.filter((m) => m.status === "yangi").length;

      return sendJson(res, 200, {
        ok: true,
        stats: {
          usersCount: Math.max(2, activeSessions + 2),
          activeSessions,
          invertersCount: demoInverters.length,
          onlineInvertersCount: onlineCount,
          totalCurrentKw,
          totalDailyKwh,
          dailyRevenue: Math.round(totalDailyKwh * settings.tariffPrice),
          unreadMessagesCount: unreadCount
        },
        inverters: demoInverters,
        messages,
        settings
      });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/admin/messages/status") {
    try {
      const body = await readJsonBody(req);
      const updated = dataStore.updateMessageStatus(body.id, body.status || "hal qilindi");
      if (!updated) return sendJson(res, 404, { error: "Xabar topilmadi" });
      return sendJson(res, 200, { ok: true, message: updated });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/admin/settings") {
    try {
      const body = await readJsonBody(req);
      const updated = dataStore.updateSettings({
        ...(body.tariffPrice !== undefined ? { tariffPrice: Number(body.tariffPrice) || 1000 } : {}),
        ...(body.tempAlertThreshold !== undefined
          ? { tempAlertThreshold: Number(body.tempAlertThreshold) || 55 }
          : {}),
        ...(body.batteryAlertThreshold !== undefined
          ? { batteryAlertThreshold: Number(body.batteryAlertThreshold) || 15 }
          : {}),
        ...(body.autoAlertsEnabled !== undefined
          ? { autoAlertsEnabled: Boolean(body.autoAlertsEnabled) }
          : {}),
        ...(body.supportPhone !== undefined ? { supportPhone: String(body.supportPhone).trim() } : {})
      });
      return sendJson(res, 200, { ok: true, settings: updated });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/admin/bot-menu") {
    try {
      const body = await readJsonBody(req);
      const webAppUrl = String(body.url || "").trim();
      if (!webAppUrl.startsWith("https://")) {
        return sendJson(res, 400, {
          error: "Telegram Mini App uchun URL 'https://' bilan boshlanishi shart (masalan, ngrok yoki domain)."
        });
      }
      const result = await telegram.callApi("setChatMenuButton", {
        menu_button: {
          type: "web_app",
          text: "QuyoshNuri Admin",
          web_app: { url: webAppUrl }
        }
      });
      return sendJson(res, 200, { ok: true, result });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  return sendJson(res, 404, { error: "API endpoint topilmadi" });
}

async function serveStatic(res, url) {
  let reqPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, "");

  // Block direct web access to backend source files
  if (safePath.startsWith("/backend") || safePath.startsWith("backend")) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  const fullPath = path.join(ROOT_DIR, safePath);
  try {
    const content = await fs.readFile(fullPath);
    const ext = path.extname(fullPath);
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream"
    });
    res.end(content);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (url.pathname.startsWith("/api/")) {
    await handleApi(req, res, url);
    return;
  }
  await serveStatic(res, url);
});

server.listen(CONFIG.port, CONFIG.host, () => {
  console.log(`QuyoshNuri backend server running at http://${CONFIG.host}:${CONFIG.port}`);
});

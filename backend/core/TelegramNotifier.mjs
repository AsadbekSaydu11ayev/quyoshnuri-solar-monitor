/**
 * Telegram Bot Notification Service for QuyoshNuri.
 * Sends error, offline-inverter, and system alerts without exposing the bot token to the frontend.
 */
export class TelegramNotifier {
  constructor({ botToken, chatId = "", cooldownMs = 300000 }) {
    this.botToken = botToken;
    this.chatId = chatId;
    this.cooldownMs = cooldownMs;
    this.lastSentByKey = new Map();
  }

  isConfigured() {
    return Boolean(this.botToken && this.chatId);
  }

  setChatId(chatId) {
    this.chatId = String(chatId || "").trim();
  }

  async callApi(method, body = null) {
    if (!this.botToken) {
      throw new Error("Telegram bot tokeni sozlanmagan");
    }

    const url = `https://api.telegram.org/bot${this.botToken}/${method}`;
    const res = await fetch(url, {
      method: body ? "POST" : "GET",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10000)
    });

    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.description || `Telegram API xatosi (${res.status})`);
    }
    return data.result;
  }

  async getBotInfo() {
    return this.callApi("getMe");
  }

  async detectChatId() {
    const updates = await this.callApi("getUpdates");
    if (!Array.isArray(updates) || updates.length === 0) {
      return null;
    }
    for (let i = updates.length - 1; i >= 0; i -= 1) {
      const msg = updates[i].message || updates[i].edited_message || updates[i].channel_post;
      if (msg && msg.chat && msg.chat.id) {
        this.chatId = String(msg.chat.id);
        return {
          chatId: this.chatId,
          title: msg.chat.username || msg.chat.first_name || msg.chat.title || this.chatId
        };
      }
    }
    return null;
  }

  async sendMessage(text, { dedupeKey = null, force = false } = {}) {
    if (!this.chatId) {
      await this.detectChatId().catch(() => null);
    }
    if (!this.chatId) {
      throw new Error("Telegram Chat ID topilmadi. Botga /start yuboring va qayta urining.");
    }

    if (dedupeKey && !force) {
      const last = this.lastSentByKey.get(dedupeKey);
      if (last && Date.now() - last < this.cooldownMs) {
        return { skipped: true, reason: "cooldown" };
      }
      this.lastSentByKey.set(dedupeKey, Date.now());
    }

    const result = await this.callApi("sendMessage", {
      chat_id: this.chatId,
      text
    });
    return { sent: true, messageId: result.message_id };
  }

  async sendAlert({ title, message, source = "Tizim" }) {
    const timestamp = new Date().toLocaleString("uz-UZ", { timeZone: "Asia/Tashkent" });
    const text = `⚠️ QuyoshNuri Ogohlantirish\n\n📌 ${title}\n🔎 Manba: ${source}\n📝 Tafsilot: ${message}\n🕒 Vaqt: ${timestamp}`;
    return this.sendMessage(text, { dedupeKey: `${source}:${title}` }).catch(() => null);
  }
}

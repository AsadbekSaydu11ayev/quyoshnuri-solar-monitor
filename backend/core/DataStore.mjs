import fs from "node:fs";
import path from "node:path";

const DEFAULT_DATA = {
  settings: {
    tariffPrice: 1000,
    tempAlertThreshold: 55,
    batteryAlertThreshold: 15,
    autoAlertsEnabled: true,
    supportPhone: "+998901234567"
  },
  messages: [
    {
      id: "MSG-1001",
      name: "Azizbek",
      contact: "+998901112233",
      category: "SmartClient login/parol muammosi",
      message: "SmartClient ilovasidagi login-parolimni kiritdim, ulanishda yordam kerak.",
      status: "yangi",
      createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString()
    }
  ]
};

export class DataStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.data = this.load();
  }

  load() {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      if (!fs.existsSync(this.filePath)) {
        fs.writeFileSync(this.filePath, JSON.stringify(DEFAULT_DATA, null, 2), "utf8");
        return structuredClone(DEFAULT_DATA);
      }
      const parsed = JSON.parse(fs.readFileSync(this.filePath, "utf8"));
      return {
        settings: { ...DEFAULT_DATA.settings, ...(parsed.settings || {}) },
        messages: Array.isArray(parsed.messages) ? parsed.messages : []
      };
    } catch {
      return structuredClone(DEFAULT_DATA);
    }
  }

  save() {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), "utf8");
    } catch {
      // Ignore disk write errors
    }
  }

  addMessage({ name, contact, category, message }) {
    const record = {
      id: `MSG-${Date.now().toString().slice(-6)}`,
      name,
      contact,
      category,
      message,
      status: "yangi",
      createdAt: new Date().toISOString()
    };
    this.data.messages.unshift(record);
    this.save();
    return record;
  }

  updateMessageStatus(id, status) {
    const msg = this.data.messages.find((m) => m.id === id);
    if (!msg) return null;
    msg.status = status;
    this.save();
    return msg;
  }

  getSettings() {
    return this.data.settings;
  }

  updateSettings(patch) {
    this.data.settings = { ...this.data.settings, ...patch };
    this.save();
    return this.data.settings;
  }

  getMessages() {
    return this.data.messages;
  }
}

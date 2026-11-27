import crypto from "node:crypto";

export class SessionStore {
  constructor(ttlMs) {
    this.ttlMs = ttlMs;
    this.sessions = new Map();
  }

  create(payload) {
    const token = crypto.randomBytes(24).toString("hex");
    const record = {
      ...payload,
      token,
      createdAt: Date.now(),
      expiresAt: Date.now() + this.ttlMs
    };
    this.sessions.set(token, record);
    return record;
  }

  get(token) {
    if (!token) return null;
    const record = this.sessions.get(token);
    if (!record) return null;
    if (Date.now() > record.expiresAt) {
      this.sessions.delete(token);
      return null;
    }
    return record;
  }

  update(token, patch) {
    const record = this.get(token);
    if (!record) return null;
    const updated = { ...record, ...patch };
    this.sessions.set(token, updated);
    return updated;
  }

  delete(token) {
    this.sessions.delete(token);
  }
}

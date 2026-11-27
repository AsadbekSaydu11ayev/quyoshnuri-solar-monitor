import crypto from "node:crypto";
import { BaseProvider } from "../core/BaseProvider.mjs";
import { CONFIG } from "../config.mjs";

function sha1(value) {
  return crypto.createHash("sha1").update(String(value), "utf8").digest("hex");
}

function toNumber(val, fallback = 0) {
  const num = parseFloat(val);
  return Number.isFinite(num) ? num : fallback;
}

/**
 * Real ShineMonitor / SmartClient (Eybond) Cloud API Provider.
 * Authenticates with user credentials and fetches live plant & inverter telemetry.
 */
export class ShineMonitorProvider extends BaseProvider {
  constructor() {
    super("shinemonitor", "SmartClient (ShineMonitor)");
    this.apiUrl = CONFIG.providers.shinemonitor.apiUrl;
    this.defaultCompanyKey = CONFIG.providers.shinemonitor.defaultCompanyKey;
    this.timeoutMs = CONFIG.providers.shinemonitor.timeoutMs;
  }

  async requestSigned(queryString, { token = "", secret = "", pwdSha1 = "" } = {}) {
    const salt = Date.now().toString();
    const signBase = token
      ? `${salt}${secret}${token}&${queryString}`
      : `${salt}${pwdSha1}&${queryString}`;
    const sign = sha1(signBase);

    const url = `${this.apiUrl}?sign=${sign}&salt=${salt}${token ? `&token=${encodeURIComponent(token)}` : ""}&${queryString}`;
    const res = await fetch(url, {
      method: "GET",
      signal: AbortSignal.timeout(this.timeoutMs)
    });

    if (!res.ok) {
      throw new Error(`ShineMonitor HTTP xatosi: ${res.status}`);
    }

    const data = await res.json();
    if (data.err && data.err !== 0) {
      throw new Error(data.desc || `ShineMonitor API xatosi (kod: ${data.err})`);
    }
    return data.dat || {};
  }

  async authenticate({ username, password, companyKey }) {
    if (!username || !password) {
      throw new Error("SmartClient login va paroli kiritilishi shart");
    }

    const keysToTry = companyKey
      ? [companyKey.trim()]
      : [this.defaultCompanyKey, "0123456789ABCDEF"];

    const pwdSha1 = sha1(password);
    let dat = null;
    let lastError = null;

    for (const key of keysToTry) {
      const query = `action=authSource&usr=${encodeURIComponent(username)}&company-key=${encodeURIComponent(key)}&source=1`;
      try {
        dat = await this.requestSigned(query, { pwdSha1 });
        break;
      } catch (err) {
        lastError = err;
        if (!String(err.message || "").includes("ERR_NOT_FOUND_USR")) {
          throw err;
        }
      }
    }

    if (!dat) {
      throw lastError || new Error("ShineMonitor hisobi topilmadi.");
    }
    if (!dat.token || !dat.secret) {
      throw new Error("ShineMonitor token olinmadi. Login, parol yoki company-key ni tekshiring.");
    }

    return {
      providerId: this.id,
      username,
      fullName: `${username} (SmartClient)`,
      token: dat.token,
      secret: dat.secret,
      uid: dat.uid || username
    };
  }

  async fetchInverters(providerSession) {
    const plantsDat = await this.requestSigned("action=queryPlants&pagesize=50&page=0", {
      token: providerSession.token,
      secret: providerSession.secret
    });

    const plants = Array.isArray(plantsDat.plant) ? plantsDat.plant : [];
    const inverters = [];

    for (const plant of plants) {
      const pid = plant.pid;
      let devices = [];

      try {
        const devDat = await this.requestSigned(
          `action=queryPlantDeviceDesignated&pid=${encodeURIComponent(pid)}&devtype=512&pagesize=50&page=0`,
          { token: providerSession.token, secret: providerSession.secret }
        );
        devices = Array.isArray(devDat.device) ? devDat.device : [];
      } catch {
        devices = [];
      }

      if (devices.length === 0) {
        inverters.push({
          id: `SM-PLANT-${pid}`,
          brand: plant.name || "SmartClient Stansiya",
          type: "Gibrid",
          location: plant.address?.city || plant.address?.province || "ShineMonitor Cloud",
          status: plant.status === 0 ? "online" : "standby",
          statusLabel: plant.status === 0 ? "Faol" : "Kutishda",
          ratedKw: toNumber(plant.nominalPower, 10) / (toNumber(plant.nominalPower, 10) > 500 ? 1000 : 1),
          currentKw: +(toNumber(plant.currentPower, 0)).toFixed(2),
          dailyKwh: +(toNumber(plant.energyToday, 0)).toFixed(2),
          dcVoltage: "—",
          acVoltage: "—",
          batterySoc: null,
          tempC: 35,
          efficiency: 98.0,
          mppt1: "Cloud Plant",
          mppt2: "—",
          protocol: "ShineMonitor Cloud API",
          firmware: "Eybond"
        });
        continue;
      }

      for (const dev of devices) {
        const sn = dev.sn || `${pid}-${dev.devcode || "INV"}`;
        const pn = dev.pn || "";
        const devcode = dev.devcode || "";
        const devaddr = dev.devaddr || "";
        let lastMetrics = {};

        try {
          const lastDat = await this.requestSigned(
            `action=queryDeviceLastData&sn=${encodeURIComponent(sn)}&pn=${encodeURIComponent(pn)}&devcode=${encodeURIComponent(devcode)}&devaddr=${encodeURIComponent(devaddr)}`,
            { token: providerSession.token, secret: providerSession.secret }
          );
          const pars = Array.isArray(lastDat.pars) ? lastDat.pars : [];
          for (const p of pars) {
            if (p.id && p.val !== undefined) {
              lastMetrics[p.id] = p.val;
            }
          }
        } catch {
          // Device last data optional fallback
        }

        const isOnline = dev.status === 0 || dev.status === "0";
        const currentPowerW = toNumber(
          lastMetrics.pac || lastMetrics.out_active_power || plant.currentPower,
          0
        );
        const currentKw = currentPowerW > 200 ? +(currentPowerW / 1000).toFixed(2) : +currentPowerW.toFixed(2);
        const dailyKwh = +(toNumber(lastMetrics.e_today || plant.energyToday, 0)).toFixed(2);
        const ratedKw = +(toNumber(plant.nominalPower, 10) / (toNumber(plant.nominalPower, 10) > 500 ? 1000 : 1)).toFixed(1);

        inverters.push({
          id: sn,
          brand: dev.alias || dev.devalias || plant.name || "SmartClient ShineMonitor",
          type: lastMetrics.bt_soc !== undefined ? "Gibrid" : "Tarmoqli",
          location: plant.name || "ShineMonitor Cloud",
          status: isOnline ? "online" : "standby",
          statusLabel: isOnline ? "Faol" : "Kutishda",
          ratedKw,
          currentKw,
          dailyKwh,
          dcVoltage: lastMetrics.vpv1 ? `${lastMetrics.vpv1} V` : "—",
          acVoltage: lastMetrics.vac1 ? `${lastMetrics.vac1} V` : "—",
          batterySoc: lastMetrics.bt_soc !== undefined ? Math.round(toNumber(lastMetrics.bt_soc)) : null,
          tempC: Math.round(toNumber(lastMetrics.temp, 36)),
          efficiency: 98.0,
          mppt1: lastMetrics.vpv1 ? `${lastMetrics.vpv1} V / ${lastMetrics.ipv1 || 0} A` : "—",
          mppt2: lastMetrics.vpv2 ? `${lastMetrics.vpv2} V / ${lastMetrics.ipv2 || 0} A` : "—",
          protocol: "ShineMonitor Cloud (Eybond)",
          firmware: dev.fw || "SmartClient"
        });
      }
    }

    return inverters;
  }

  async fetchHistory(providerSession, { period = "daily" }) {
    // Aggregates from live plants; can be extended with queryPlantActiveOuputPowerOneDay / Month / Year
    const inverters = await this.fetchInverters(providerSession);
    const totalDaily = inverters.reduce((sum, item) => sum + item.dailyKwh, 0);
    return { period, totalDaily };
  }
}

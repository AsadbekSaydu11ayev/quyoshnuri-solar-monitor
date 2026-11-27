import { BaseProvider } from "../core/BaseProvider.mjs";

const DEMO_USERS = {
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
    allowedIds: ["INV-HW-001", "INV-DY-002", "INV-GR-003", "INV-SC-007"]
  }
};

const DEMO_INVERTERS = [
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

export class DemoProvider extends BaseProvider {
  constructor() {
    super("demo", "Demo Stansiya");
  }

  async authenticate({ username, password }) {
    const key = String(username || "").trim().toLowerCase();
    const user = DEMO_USERS[key];
    if (!user || user.password !== password) {
      throw new Error("Demo login yoki parol noto'g'ri");
    }
    return {
      providerId: this.id,
      username: key,
      fullName: user.fullName,
      role: user.role,
      allowedIds: user.allowedIds
    };
  }

  async fetchInverters(providerSession) {
    if (!providerSession.allowedIds) return DEMO_INVERTERS;
    return DEMO_INVERTERS.filter((inv) => providerSession.allowedIds.includes(inv.id));
  }

  async fetchHistory(providerSession, { period = "daily" }) {
    const inverters = await this.fetchInverters(providerSession);
    const totalDaily = inverters.reduce((sum, item) => sum + item.dailyKwh, 0);
    return { period, totalDaily };
  }
}

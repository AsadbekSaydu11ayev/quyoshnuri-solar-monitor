import { BaseProvider } from "../core/BaseProvider.mjs";

/**
 * Extensible template for Huawei FusionSolar Northbound API integration.
 * Ready to be wired with real FusionSolar systemCode + thirdPartyUser credentials.
 */
export class HuaweiProvider extends BaseProvider {
  constructor() {
    super("huawei", "Huawei FusionSolar");
  }

  async authenticate() {
    throw new Error("Huawei FusionSolar API kalitlari (northbound) hali sozlanmagan.");
  }

  async fetchInverters() {
    return [];
  }

  async fetchHistory() {
    return { period: "daily", totalDaily: 0 };
  }
}

/**
 * Base interface for all inverter cloud/local providers.
 * Extend this class when adding a new inverter brand (e.g. Huawei, Deye, Growatt, Fronius).
 */
export class BaseProvider {
  constructor(id, displayName) {
    this.id = id;
    this.displayName = displayName;
  }

  /**
   * Authenticate with the provider and return a provider session payload.
   * @param {{ username: string, password: string, companyKey?: string }} credentials
   */
  async authenticate(credentials) {
    throw new Error(`${this.id}: authenticate() must be implemented`);
  }

  /**
   * Fetch normalized inverter list and live telemetry for the authenticated session.
   * @param {object} providerSession
   */
  async fetchInverters(providerSession) {
    throw new Error(`${this.id}: fetchInverters() must be implemented`);
  }

  /**
   * Fetch historical series (daily, weekly, monthly, yearly) for a specific inverter or all.
   * @param {object} providerSession
   * @param {{ period: string, inverterId?: string }} options
   */
  async fetchHistory(providerSession, options) {
    throw new Error(`${this.id}: fetchHistory() must be implemented`);
  }
}

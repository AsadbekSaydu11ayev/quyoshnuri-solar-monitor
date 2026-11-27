/**
 * Central registry for inverter providers (Adapter / Strategy pattern).
 * New inverter brands register here without changing the HTTP server or frontend.
 */
export class ProviderRegistry {
  constructor() {
    this.providers = new Map();
  }

  register(provider) {
    if (!provider || !provider.id) {
      throw new Error("Provider must have an id");
    }
    this.providers.set(provider.id, provider);
  }

  get(id) {
    return this.providers.get(id) || null;
  }

  list() {
    return Array.from(this.providers.values()).map((p) => ({
      id: p.id,
      displayName: p.displayName
    }));
  }
}

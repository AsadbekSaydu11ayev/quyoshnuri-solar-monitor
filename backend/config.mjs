export const CONFIG = {
  port: Number(process.env.PORT) || 8080,
  host: process.env.HOST || "0.0.0.0",
  sessionTtlMs: 1000 * 60 * 60 * 12, // 12 hours
  providers: {
    shinemonitor: {
      apiUrl: process.env.SHINEMONITOR_API_URL || "https://api.shinemonitor.com/public/",
      defaultCompanyKey: process.env.SHINEMONITOR_COMPANY_KEY || "bnrl_frRFjEz8Mkn",
      timeoutMs: 12000
    }
  },
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || "",
    chatId: process.env.TELEGRAM_CHAT_ID || "",
    cooldownMs: 1000 * 60 * 5 // 5 minutes between identical alerts
  }
};

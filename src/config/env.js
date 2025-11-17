const dotenv = require("dotenv");

dotenv.config();

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: toNumber(process.env.PORT, 3001),
  mongoUri: (process.env.MONGO_DB || "").trim(),
  client: {
    origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
    id: process.env.CLIENT_ID || "",
  },
  tokens: {
    access: process.env.ACCESS_TOKEN || "",
    refresh: process.env.REFRESH_TOKEN || "",
  },
  mail: {
    account: process.env.MAIL_ACCOUNT || "",
    password: process.env.MAIL_PASSWORD || "",
  },
  openAI: {
    apiKey: process.env.OPENAI_API_KEY || "",
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    maxTokens: toNumber(process.env.OPENAI_MAX_TOKENS, 512),
    moderationModel: process.env.OPENAI_MODERATION_MODEL || "omni-moderation-latest",
  },
  redis: {
    enabled: String(process.env.REDIS_ENABLED || "").toLowerCase() === "true",
    url: (process.env.REDIS_URL || "").trim(),
    host: process.env.REDIS_HOST || "127.0.0.1",
    port: toNumber(process.env.REDIS_PORT, 6379),
    password: process.env.REDIS_PASSWORD || "",
  },
};

module.exports = env;

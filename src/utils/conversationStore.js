const redisClient = require("../config/redis");
const logger = require("./logger");

const MAX_HISTORY = 6;
const memoryStore = new Map();
const buildKey = (sessionId) => `chat:history:${sessionId}`;

const parseHistory = (value) => {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    logger.warn("Failed to parse cached history", error);
    return [];
  }
};

const loadHistory = async (sessionId) => {
  if (!sessionId) return [];

  if (redisClient) {
    try {
      const value = await redisClient.get(buildKey(sessionId));
      return parseHistory(value);
    } catch (error) {
      logger.error("Redis get history failed", error);
    }
  }

  return memoryStore.get(sessionId) || [];
};

const storeHistory = async (sessionId, userMessage, assistantMessage) => {
  if (!sessionId) return;
  const history = await loadHistory(sessionId);

  if (userMessage) history.push({ role: "user", content: userMessage });
  if (assistantMessage)
    history.push({ role: "assistant", content: assistantMessage });

  const trimmedHistory = history.slice(-MAX_HISTORY);

  if (redisClient) {
    try {
      await redisClient.set(buildKey(sessionId), JSON.stringify(trimmedHistory), "EX", 60 * 60);
      return;
    } catch (error) {
      logger.error("Redis set history failed", error);
    }
  }

  memoryStore.set(sessionId, trimmedHistory);
};

module.exports = {
  loadHistory,
  storeHistory,
};

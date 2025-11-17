const redisClient = require('../config/redis');
const logger = require('./logger');

const memoryStore = new Map();
const PROFILE_TTL_SECONDS = 60 * 60 * 24;
const MAX_KEYWORDS = 10;
const MAX_FAVORITE_BRANDS = 10;
const MAX_PURCHASE_HISTORY = 20;

const buildKey = (sessionId) => `chat:profile:${sessionId}`;

const loadProfile = async (sessionId) => {
  if (!sessionId) return null;
  if (redisClient) {
    try {
      const raw = await redisClient.get(buildKey(sessionId));
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      logger.error('Redis load profile failed', error);
    }
  }
  const memoryProfile = memoryStore.get(sessionId);
  if (memoryProfile && memoryProfile.expireAt > Date.now()) {
    return memoryProfile.data;
  }
  return null;
};

const storeProfile = async (sessionId, profile) => {
  if (!sessionId || !profile) return;
  if (redisClient) {
    try {
      await redisClient.set(buildKey(sessionId), JSON.stringify(profile), 'EX', PROFILE_TTL_SECONDS);
      return;
    } catch (error) {
      logger.error('Redis store profile failed', error);
    }
  }
  memoryStore.set(sessionId, {
    data: profile,
    expireAt: Date.now() + PROFILE_TTL_SECONDS * 1000,
  });
};

const mergeProfile = (current, updates) => {
  const next = { ...(current || {}) };
  if (updates.priceRange) next.priceRange = updates.priceRange;
  if (updates.keywords && updates.keywords.length) {
    const merged = new Set([...(next.keywords || []), ...updates.keywords]);
    next.keywords = Array.from(merged).slice(-MAX_KEYWORDS);
  }
  if (typeof updates.budget === 'number') {
    next.budget = updates.budget;
  }
  if (updates.favoriteBrands && updates.favoriteBrands.length) {
    const mergedBrands = new Set([...(next.favoriteBrands || []), ...updates.favoriteBrands]);
    next.favoriteBrands = Array.from(mergedBrands).slice(-MAX_FAVORITE_BRANDS);
  }
  if (updates.purchaseHistory && updates.purchaseHistory.length) {
    const history = [...(next.purchaseHistory || []), ...updates.purchaseHistory];
    next.purchaseHistory = history.slice(-MAX_PURCHASE_HISTORY);
  }
  return next;
};

module.exports = { loadProfile, storeProfile, mergeProfile };

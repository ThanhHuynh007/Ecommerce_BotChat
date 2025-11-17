const Redis = require("ioredis");
const env = require("./env");
const logger = require("../utils/logger");

let redisClient = null;

const createRedisClient = () => {
  if (!env.redis.enabled) {
    return null;
  }

  try {
    const options = env.redis.url
      ? env.redis.url
      : {
          host: env.redis.host,
          port: env.redis.port,
          password: env.redis.password || undefined,
        };

    const client = new Redis(options);

    client.on("ready", () => logger.success("Redis cache connected"));
    client.on("error", (err) => {
      logger.error("Redis connection error", err);
    });

    return client;
  } catch (error) {
    logger.error("Failed to initialize Redis", error);
    return null;
  }
};

if (env.redis.enabled) {
  redisClient = createRedisClient();
}

module.exports = redisClient;

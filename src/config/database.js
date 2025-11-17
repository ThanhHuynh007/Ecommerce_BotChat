const mongoose = require("mongoose");
const env = require("./env");
const logger = require("../utils/logger");

const DEFAULT_URI = "mongodb://127.0.0.1:27017/ecommerce_botchat";

const validateMongoUri = (uri) => {
  if (!uri) return false;
  return uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://");
};

const resolveMongoUri = () => {
  const trimmed = env.mongoUri;
  if (validateMongoUri(trimmed)) {
    return trimmed;
  }
  if (trimmed) {
    logger.warn(
      'Invalid MongoDB connection string. Falling back to local instance "mongodb://127.0.0.1:27017/ecommerce_botchat".'
    );
  }
  return DEFAULT_URI;
};

const connectDatabase = async () => {
  const uri = resolveMongoUri();
  try {
    await mongoose.connect(uri);
    logger.success("MongoDB connected");
  } catch (error) {
    logger.error("MongoDB connection error", error);
    throw error;
  }
};

module.exports = connectDatabase;

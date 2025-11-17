const app = require("./app");
const env = require("./config/env");
const connectDatabase = require("./config/database");
const logger = require("./utils/logger");

const startServer = async () => {
  try {
    await connectDatabase();
    app.listen(env.port, () => {
      logger.success(`Server is running on port: ${env.port}`);
    });
  } catch (error) {
    logger.error("Failed to start server", error);
    process.exit(1);
  }
};

startServer();

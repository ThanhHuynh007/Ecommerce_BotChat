const env = require("./env");

const corsOptions = {
  origin: env.client.origin,
  credentials: true,
};

module.exports = corsOptions;

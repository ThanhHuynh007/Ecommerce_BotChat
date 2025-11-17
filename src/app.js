const express = require("express");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const routes = require("./routes");
const corsOptions = require("./config/corsOptions");
const logger = require("./utils/logger");

const app = express();

app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ limit: "10mb", extended: true }));
app.use(cors(corsOptions));
app.use(cookieParser());

app.get("/sw.js", (_req, res) => {
  res.set("Content-Type", "application/javascript");
  res.send("self.addEventListener('message', () => {});");
});

app.use("/api", routes);

app.get("/health", (_req, res) => {
  logger.info("Health check");
  res.status(200).json({ status: "OK", message: "Service healthy" });
});

app.use((req, res, next) => {
  const error = new Error(`Route ${req.method} ${req.originalUrl} not found`);
  logger.warn(error.message);
  error.status = 404;
  next(error);
});

app.use((err, _req, res, _next) => {
  logger.error("Unhandled error", err);
  res.status(err.status || 500).json({
    status: "ERR",
    message: err.message || "Internal Server Error",
  });
});

module.exports = app;

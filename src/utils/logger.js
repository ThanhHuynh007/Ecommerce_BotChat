const formatMessage = (level, message, meta) => {
  const timestamp = new Date().toISOString();
  const base = `[${timestamp}] [${level}] ${message}`;
  if (!meta) return base;
  if (meta instanceof Error) {
    return `${base} | ${meta.message}\n${meta.stack}`;
  }
  if (typeof meta === "object") {
    return `${base} | ${JSON.stringify(meta)}`;
  }
  return `${base} | ${meta}`;
};

const log = (level, message, meta) => {
  const formatted = formatMessage(level, message, meta);
  switch (level) {
    case "ERROR":
      console.error(formatted);
      break;
    case "WARN":
      console.warn(formatted);
      break;
    default:
      console.log(formatted);
  }
};

const logger = {
  info: (message, meta) => log("INFO", message, meta),
  success: (message, meta) => log("SUCCESS", message, meta),
  warn: (message, meta) => log("WARN", message, meta),
  error: (message, meta) => log("ERROR", message, meta),
};

module.exports = logger;

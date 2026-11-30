import { pino } from "pino";
import { config } from "../config.js";

export const REDACT_PATHS = [
      "req.headers.authorization",
      "req.headers.cookie",
      'res.headers["set-cookie"]',
    ];

export const logger = pino({
      name: "loan-svc",
      level: config.NODE_ENV === "test" ? "silent" : config.LOG_LEVEL,
      redact: { paths: REDACT_PATHS, censor: "[redacted]" },
    });


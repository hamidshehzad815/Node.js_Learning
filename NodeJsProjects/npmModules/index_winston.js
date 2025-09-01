const winston = require("winston");
require("winston-daily-rotate-file");
const { timestamp, json, combine, colorize, simple, align, printf, errors } =
  winston.format;

let logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: json(),
  transports: [new winston.transports.Console()],
});

logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: combine(colorize(), json(), timestamp()),
  transports: [new winston.transports.Console()],
});

logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: combine(
    colorize({ all: true }),
    timestamp({
      format: "YYYY-MM-DD",
    }),
    align(),
    printf((info) => `[${info.timestamp}] ${info.level}: ${info.message}`)
  ),
  transports: [new winston.transports.Console()],
});

//Logging in file
logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: combine(timestamp(), json()),
  transports: [
    new winston.transports.File({
      filename: "combined.log",
    }),
    new winston.transports.File({
      filename: "app-error.log",
      level: "error",
    }),
  ],
});

const errorFilter = winston.format((info, opts) =>
  info.level === "error" ? info : false
);
const infoFilter = winston.format((info, opts) =>
  info.level === "info" ? info : false
);
logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: combine(timestamp(), json()),
  transports: [
    new winston.transports.File({
      filename: "combined.log",
    }),
    new winston.transports.File({
      filename: "app-error.log",
      level: "error",
      format: combine(errorFilter(), timestamp(), json()),
    }),
    new winston.transports.File({
      filename: "app-info.log",
      level: "info",
      format: combine(infoFilter(), timestamp(), json()),
    }),
  ],
});

const fileRotateTransport = new winston.transports.DailyRotateFile({
  filename: "combine-%DATE%.log",
  datePattern: "YYYY-MM-DD",
  maxFiles: "14d",
});

logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: combine(timestamp(), json()),
  transports: [fileRotateTransport],
});

//Problem in this create logger when error is thron it will not show the message
//solution: add errors({name/stack:ture}) in format
logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: combine(errors({ name: true }), timestamp(), json()),
  transports: [new winston.transports.Console()],
});

// logger.error(new Error("An error"));

//Handling uncaught exceptions and uncaught promise rejections
const consoleTransport = new winston.transports.Console();
const expectionHandlerTransport = new winston.transports.File({
  filename: "exception.log",
});
const rejectionHandlerTransport = new winston.transports.File({
  filename: "rejection.log",
});
logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: json(),
  transports: [consoleTransport],
  exceptionHandlers: [expectionHandlerTransport],
  rejectionHandlers: [rejectionHandlerTransport],
});

// Promise.reject(new Error("This is and unhandled rejection"));
// throw new Error("An error");

// start a timer
logger.profile("test");

setTimeout(() => {
  // End the timer and log the duration
  logger.profile("test");
}, 1000);

// start a timer
const profiler = logger.startTimer();

setTimeout(() => {
  // End the timer and log the duration
  profiler.done({ message: 'Logging message' });
}, 1000);


// logger.info("Failed");
// logger.error("Error message");
// logger.warn("Warning message");

{
  // fired when a log file is created
  fileRotateTransport.on("new", (filename) => {});
  // fired when a log file is rotated
  fileRotateTransport.on("rotate", (oldFilename, newFilename) => {});
  // fired when a log file is archived
  fileRotateTransport.on("archive", (zipFilename) => {});
  // fired when a log file is deleted
  fileRotateTransport.on("logRemoved", (removedFilename) => {});
}

const colors = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  bright: '\x1b[1m',
  blue: '\x1b[34m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function formatTimestamp() {
  return new Date().toISOString();
}

export const logger = {
  info: (message, ...args) => {
    console.log(
      `${colors.dim}[${formatTimestamp()}]${colors.reset} ${colors.green}[INFO]${colors.reset} ${message}`,
      ...args
    );
  },
  warn: (message, ...args) => {
    console.warn(
      `${colors.dim}[${formatTimestamp()}]${colors.reset} ${colors.yellow}[WARN]${colors.reset} ${message}`,
      ...args
    );
  },
  error: (message, ...args) => {
    console.error(
      `${colors.dim}[${formatTimestamp()}]${colors.reset} ${colors.red}[ERROR]${colors.reset} ${message}`,
      ...args
    );
  },
  debug: (message, ...args) => {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(
        `${colors.dim}[${formatTimestamp()}]${colors.reset} ${colors.magenta}[DEBUG]${colors.reset} ${message}`,
        ...args
      );
    }
  },
  http: (message) => {
    console.log(
      `${colors.dim}[${formatTimestamp()}]${colors.reset} ${colors.cyan}[HTTP]${colors.reset} ${message}`
    );
  },
};

export default logger;

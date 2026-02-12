const LOG_LEVELS = {
    INFO: 'INFO',
    WARN: 'WARN',
    ERROR: 'ERROR',
    DEBUG: 'DEBUG',
};

class Logger {
    constructor() {
        this.isDev = import.meta.env.DEV;
    }

    _log(level, message, ...args) {
        const timestamp = new Date().toISOString();
        const logMessage = `[${timestamp}] [${level}] ${message}`;

        // In production, only log errors and warnings
        if (import.meta.env.PROD && level !== LOG_LEVELS.ERROR && level !== LOG_LEVELS.WARN) {
            return;
        }

        switch (level) {
            case LOG_LEVELS.INFO:
                console.log(logMessage, ...args);
                break;
            case LOG_LEVELS.WARN:
                console.warn(logMessage, ...args);
                break;
            case LOG_LEVELS.ERROR:
                console.error(logMessage, ...args);
                break;
            case LOG_LEVELS.DEBUG:
                if (this.isDev) {
                    console.debug(logMessage, ...args);
                }
                break;
            default:
                console.log(logMessage, ...args);
        }

        // TODO: In the future, send logs to an external service here
        // if (level === LOG_LEVELS.ERROR) { Sentry.captureException(...) }
    }

    info(message, ...args) {
        this._log(LOG_LEVELS.INFO, message, ...args);
    }

    warn(message, ...args) {
        this._log(LOG_LEVELS.WARN, message, ...args);
    }

    error(message, ...args) {
        this._log(LOG_LEVELS.ERROR, message, ...args);
    }

    debug(message, ...args) {
        this._log(LOG_LEVELS.DEBUG, message, ...args);
    }
}

export const logger = new Logger();

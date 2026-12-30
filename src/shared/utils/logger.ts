type LogValue = unknown;

export const logger = {
  info(message: string, value?: LogValue) {
    if (__DEV__) {
      console.info(message, value ?? '');
    }
  },
  warn(message: string, value?: LogValue) {
    console.warn(message, value ?? '');
  },
  error(message: string, value?: LogValue) {
    console.error(message, value ?? '');
  },
};

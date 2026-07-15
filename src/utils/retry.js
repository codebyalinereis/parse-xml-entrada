'use strict';

const { getLogger } = require('./logger');

function jitter(maxMs) {
  return Math.random() * maxMs;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(err) {
  if (!err) return false;
  const code = err.code || err.message || '';
  // Database connection / network errors
  return (
    code.includes('ECONNREFUSED') ||
    code.includes('ECONNRESET') ||
    code.includes('ETIMEDOUT') ||
    code.includes('PROTOCOL_CONNECTION_LOST') ||
    code.includes('connection') ||
    code.includes('timeout') ||
    code.includes('pool') ||
    code.includes('SOCKET')
  );
}

async function withRetry(fn, { maxAttempts = 3, baseDelay = 1000, label = '' } = {}) {
  const logger = getLogger();
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (!isRetryableError(err) || attempt === maxAttempts) throw err;
      const delay = baseDelay * Math.pow(2, attempt - 1) + jitter(200);
      logger.warn({ attempt, maxAttempts, delay, label, error: err.message }, 'Retrying');
      await sleep(delay);
    }
  }
}

module.exports = { withRetry, isRetryableError };

'use strict';

const pino = require('pino');

let _logger = null;

function getLogger() {
  if (!_logger) {
    const isPretty = process.env.NODE_ENV !== 'production';
    _logger = pino({
      level: process.env.LOG_LEVEL || 'info',
      ...(isPretty ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:yyyy-mm-dd HH:MM:ss.l',
            ignore: 'pid,hostname',
          },
        },
      } : {}),
    });
  }
  return _logger;
}

module.exports = { getLogger };

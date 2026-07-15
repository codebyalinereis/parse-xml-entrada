'use strict';

const path = require('path');
const os = require('os');

function getConfig() {
  return {
    inputDir: process.env.INPUT_DIR || './xml-input',
    concurrency: parseInt(process.env.CONCURRENCY, 10) || 50,
    batchSize: parseInt(process.env.BATCH_SIZE, 10) || 100,
    moveOnError: process.env.MOVE_ON_ERROR !== 'false',
    errorsDir: process.env.ERRORS_DIR || './errors',
    workerMaxThreads: parseInt(process.env.WORKER_THREADS_MAX, 10) || Math.min(os.cpus().length - 1, 8),
    dryRun: false,
    verbose: false,
    watch: false,
    watchInterval: parseInt(process.env.WATCH_INTERVAL, 10) || 60,
  };
}

module.exports = { getConfig };

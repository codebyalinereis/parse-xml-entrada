'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const pLimit = require('p-limit');
const Piscina = require('piscina');
const { getLogger } = require('../utils/logger');
const { computeFileHash } = require('../utils/fileHash');
const { withRetry } = require('../utils/retry');
const { writeNfeData } = require('./dbWriter');

let _pool = null;

function getWorkerPool(maxThreads) {
  if (!_pool) {
    const logger = getLogger();
    const workerPath = path.resolve(__dirname, '../parser/xmlParserWorker.js');
    logger.info({ maxThreads, workerPath }, 'Initializing worker pool');

    _pool = new Piscina({
      filename: workerPath,
      minThreads: 2,
      maxThreads: maxThreads || Math.min(os.cpus().length - 1, 8),
    });
  }
  return _pool;
}

async function destroyWorkerPool() {
  if (_pool) {
    await _pool.destroy();
    _pool = null;
  }
}

/**
 * Process a single file: read -> parse in worker -> write to DB -> log.
 */
async function processFile(filePath, knex, options = {}) {
  const { dryRun = false, moveOnError = true, errorsDir = './errors' } = options;
  const logger = getLogger();
  const start = Date.now();
  const fileName = path.basename(filePath);

  try {
    // Read file
    const fileContent = await fs.promises.readFile(filePath);
    const fileHash = computeFileHash(fileContent);

    // Check deduplication (skip in dry-run)
    if (!dryRun) {
      const existing = await knex('nfe_processing_log')
        .where('file_hash', fileHash)
        .select('id')
        .first();
      if (existing) {
        logger.debug({ fileName, fileHash }, 'File already processed (duplicate), skipping');
        return { status: 'duplicate', fileName, fileHash, processing_time_ms: Date.now() - start };
      }
    }

    // Parse in worker thread (skip worker pool if dry-run single file for simplicity)
    const pool = getWorkerPool();
    const result = await withRetry(() => pool.run({
      filePath,
      fileContent: fileContent.toString('utf-8'),
    }), {
      label: `parse:${fileName}`,
      maxAttempts: 2,
    });

    const processingTime = Date.now() - start;

    if (!dryRun) {
      // Write to database
      await withRetry(() => writeNfeData(knex, result.data, fileName), {
        label: `db:${result.chave_nfe}`,
        maxAttempts: 3,
      });
    }

    // Log success (skip in dry-run)
    if (!dryRun) {
      await knex('nfe_processing_log').insert({
        xml_filename: fileName,
        chave_nfe: result.chave_nfe,
        status: 'success',
        processing_time_ms: processingTime,
        file_hash: fileHash,
      }).catch((logErr) => {
        logger.warn({ error: logErr.message }, 'Failed to write processing log (non-fatal)');
      });
    }

    if (dryRun) {
      logger.info({ fileName, chave_nfe: result.chave_nfe, processingTime }, 'DRY RUN - parsed successfully');
    } else {
      logger.info({ fileName, chave_nfe: result.chave_nfe, processingTime }, 'Processed successfully');
    }

    return { status: 'success', chave_nfe: result.chave_nfe, fileName, processing_time_ms: processingTime };
  } catch (err) {
    const processingTime = Date.now() - start;

    // Log error (skip in dry-run)
    if (!dryRun) {
      await knex('nfe_processing_log').insert({
        xml_filename: fileName,
        status: 'error',
        error_message: err.message?.substring(0, 2000),
        processing_time_ms: processingTime,
      }).catch((logErr) => {
        logger.warn({ error: logErr.message }, 'Failed to write error log (non-fatal)');
      });
    }

    logger.error({ fileName, error: err.message, processingTime }, 'Processing failed');

    // Move to errors directory
    if (moveOnError) {
      try {
        await fs.promises.mkdir(errorsDir, { recursive: true });
        const dest = path.join(errorsDir, fileName);
        await fs.promises.rename(filePath, dest);
        logger.info({ fileName, dest }, 'Moved to errors directory');
      } catch (moveErr) {
        logger.warn({ error: moveErr.message }, 'Failed to move file to errors directory');
      }
    }

    return { status: 'error', fileName, error: err.message, processing_time_ms: processingTime };
  }
}

/**
 * Process a batch of files with concurrency control.
 */
async function processBatch(filePaths, knex, options = {}) {
  const { concurrency = 50 } = options;
  const limit = pLimit(concurrency);

  const tasks = filePaths.map((filePath) =>
    limit(() => processFile(filePath, knex, options))
  );

  return Promise.all(tasks);
}

module.exports = { processFile, processBatch, getWorkerPool, destroyWorkerPool };

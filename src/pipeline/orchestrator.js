'use strict';

const { getLogger } = require('../utils/logger');
const { scanXmlFiles } = require('./fileScanner');
const { processFile, processBatch, destroyWorkerPool } = require('./batchProcessor');

/**
 * Main pipeline orchestrator:
 * 1. Scan input directory for XML files
 * 2. Split into batches
 * 3. Process each batch with concurrency control
 * 4. Report summary statistics
 */
async function runPipeline(knex, options = {}) {
  const logger = getLogger();
  const {
    inputDir,
    batchSize = 100,
    concurrency = 50,
    singleFile = null,
    dryRun = false,
    moveOnError = true,
    errorsDir = './errors',
    watch = false,
    watchInterval = 60,
  } = options;

  const startTime = Date.now();
  let totalStats = { success: 0, error: 0, duplicate: 0, skipped: 0 };

  // Single file mode
  if (singleFile) {
    logger.info({ file: singleFile, dryRun }, 'Processing single file');
    const result = await processFile(singleFile, knex, { dryRun, moveOnError, errorsDir });
    totalStats[result.status] = (totalStats[result.status] || 0) + 1;
    printSummary(totalStats, Date.now() - startTime);
    return totalStats;
  }

  // Directory mode
  logger.info({ inputDir, batchSize, concurrency, dryRun, watch }, 'Starting pipeline');

  const processAll = async () => {
    const files = await scanXmlFiles(inputDir);

    if (files.length === 0) {
      logger.info('No XML files found in input directory');
      return;
    }

    logger.info({ fileCount: files.length }, 'Processing files');

    for (let i = 0; i < files.length; i += batchSize) {
      const batchNum = Math.floor(i / batchSize) + 1;
      const totalBatches = Math.ceil(files.length / batchSize);
      const batch = files.slice(i, i + batchSize);

      logger.info({ batchNum, totalBatches, batchSize: batch.length }, 'Processing batch');

      const results = await processBatch(batch, knex, {
        concurrency,
        dryRun,
        moveOnError,
        errorsDir,
      });

      // Aggregate stats
      for (const r of results) {
        totalStats[r.status] = (totalStats[r.status] || 0) + 1;
      }

      logger.info(
        { batchNum, totalBatches, batchStats: totalStats },
        'Batch completed'
      );
    }
  };

  await processAll();

  // Watch mode
  if (watch) {
    logger.info({ interval: watchInterval }, 'Entering watch mode - press Ctrl+C to stop');

    const interval = setInterval(async () => {
      try {
        await processAll();
      } catch (err) {
        logger.error({ error: err.message }, 'Error in watch cycle');
      }
    }, watchInterval * 1000);

    // Keep alive until SIGINT
    await new Promise((resolve) => {
      process.on('SIGINT', () => {
        logger.info('Received SIGINT, shutting down...');
        clearInterval(interval);
        resolve();
      });
    });
  }

  printSummary(totalStats, Date.now() - startTime);
  return totalStats;
}

function printSummary(stats, elapsedMs) {
  const logger = getLogger();
  const rate = elapsedMs > 0 ? ((stats.success || 0) / (elapsedMs / 1000)).toFixed(1) : 0;

  logger.info({
    total_processed: Object.values(stats).reduce((a, b) => a + b, 0),
    success: stats.success || 0,
    errors: stats.error || 0,
    duplicates: stats.duplicate || 0,
    elapsed_seconds: (elapsedMs / 1000).toFixed(1),
    files_per_second: rate,
  }, 'Pipeline completed');
}

module.exports = { runPipeline };

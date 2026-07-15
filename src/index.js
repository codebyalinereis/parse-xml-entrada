#!/usr/bin/env node
'use strict';

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const { Command } = require('commander');
const { getConfig } = require('./config');
const { getKnex, destroyKnex } = require('./db/connection');
const { getLogger } = require('./utils/logger');
const { runPipeline } = require('./pipeline/orchestrator');
const { destroyWorkerPool } = require('./pipeline/batchProcessor');

const program = new Command();

program
  .name('parse-xml-entrada')
  .description('High-performance NF-e XML parser - extracts all fields and stores in database')
  .version('1.0.0');

program
  .option('-i, --input <dir>', 'Input directory containing XML files')
  .option('-f, --file <path>', 'Process a single XML file')
  .option('-c, --concurrency <n>', 'Max concurrent file processing', parseInt)
  .option('-b, --batch-size <n>', 'Files per batch', parseInt)
  .option('--dry-run', 'Parse XML without writing to database')
  .option('--verbose', 'Enable verbose (debug) logging')
  .option('--watch', 'Watch input directory and process new files periodically')
  .option('--watch-interval <seconds>', 'Interval in seconds for watch mode', parseInt)
  .option('--no-move-on-error', 'Do not move failed files to errors directory')
  .option('--errors-dir <dir>', 'Directory for failed XML files')
  .action(async (opts) => {
    const config = getConfig();
    const logger = getLogger();

    // Override config with CLI options
    if (opts.verbose) process.env.LOG_LEVEL = 'debug';
    if (opts.concurrency) config.concurrency = opts.concurrency;
    if (opts.batchSize) config.batchSize = opts.batchSize;
    if (opts.noMoveOnError) config.moveOnError = false;
    if (opts.errorsDir) config.errorsDir = opts.errorsDir;
    if (opts.watchInterval) config.watchInterval = opts.watchInterval;

    config.dryRun = !!opts.dryRun;
    config.verbose = !!opts.verbose;
    config.watch = !!opts.watch;

    const inputDir = opts.input || config.inputDir;
    const singleFile = opts.file || null;

    if (!singleFile && !inputDir) {
      logger.error('Either --input <dir> or --file <path> is required');
      process.exit(1);
    }

    const knex = getKnex();

    if (!config.dryRun) {
      try {
        // Verify database connection
        await knex.raw('SELECT 1');
        logger.info('Database connection verified');
      } catch (err) {
        logger.error({ error: err.message }, 'Failed to connect to database');
        logger.error('Check your .env configuration. To create tables, run: npm run db:migrate');
        process.exit(1);
      }
    } else {
      logger.info('Dry-run mode — skipping database connection check');
    }

    try {
      const stats = await runPipeline(knex, {
        inputDir,
        singleFile,
        batchSize: config.batchSize,
        concurrency: config.concurrency,
        dryRun: config.dryRun,
        moveOnError: config.moveOnError,
        errorsDir: config.errorsDir,
        watch: config.watch,
        watchInterval: config.watchInterval,
      });

      // Exit with error code if there were failures
      if (stats.error > 0) {
        process.exit(1);
      }
    } catch (err) {
      logger.error({ error: err.message, stack: err.stack }, 'Fatal pipeline error');
      process.exit(1);
    } finally {
      await destroyWorkerPool();
      await destroyKnex();
    }
  });

program.parse(process.argv);

'use strict';

const fg = require('fast-glob');
const fs = require('fs');
const { getLogger } = require('../utils/logger');

/**
 * Scan a directory recursively for XML files.
 */
async function scanXmlFiles(inputDir) {
  const logger = getLogger();

  if (!fs.existsSync(inputDir)) {
    throw new Error(`Input directory does not exist: ${inputDir}`);
  }

  const patterns = ['**/*.xml', '**/*.XML'];
  const files = await fg(patterns, {
    cwd: inputDir,
    absolute: true,
    onlyFiles: true,
    followSymlinks: false,
    dot: false,
  });

  logger.info({ fileCount: files.length, inputDir }, 'XML files discovered');

  return files;
}

module.exports = { scanXmlFiles };

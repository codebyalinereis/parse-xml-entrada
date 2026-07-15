'use strict';

/**
 * Worker thread module for Piscina worker pool.
 * This file runs inside a worker thread - it parses one XML file and returns
 * the extracted data back to the main thread via structured clone.
 *
 * Piscina calls the exported function with the task data.
 */
const { parseNfeXml } = require('./nfeParser');
const path = require('path');

module.exports = function parseXmlFile({ filePath, fileContent }) {
  // fileContent may be a Buffer or string depending on transfer mode
  const content = typeof fileContent === 'string'
    ? fileContent
    : fileContent.toString('utf-8');

  const data = parseNfeXml(content);

  if (!data.chave_nfe) {
    throw new Error(`Could not extract chave_nfe from ${filePath}`);
  }

  return {
    chave_nfe: data.chave_nfe,
    data,
    fileName: path.basename(filePath),
  };
};

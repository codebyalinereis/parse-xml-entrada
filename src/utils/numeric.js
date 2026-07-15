'use strict';

/**
 * Safely parse a decimal value from XML string.
 * NF-e XML uses dot-separated decimals (e.g., "564.30", "7.0000").
 * Returns null for missing/empty values.
 */
function parseDecimal(value) {
  if (value === undefined || value === null || value === '') return null;
  const parsed = parseFloat(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function parseInteger(value) {
  if (value === undefined || value === null || value === '') return null;
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

function parseString(value) {
  if (value === undefined || value === null) return null;
  return String(value).trim() || null;
}

module.exports = { parseDecimal, parseInteger, parseString };

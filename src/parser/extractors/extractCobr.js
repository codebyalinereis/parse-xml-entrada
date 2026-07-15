'use strict';

const { parseString, parseDecimal } = require('../../utils/numeric');

/**
 * Extract billing data: fatura and duplicatas.
 * Returns { fatura: {}, duplicatas: [] }
 */
function extractCobr(cobr, chave_nfe) {
  const result = { fatura: null, duplicatas: [] };

  if (!cobr) return result;

  // fatura
  if (cobr.fat) {
    result.fatura = {
      chave_nfe,
      nFat: parseString(cobr.fat.nFat),
      vOrig: parseDecimal(cobr.fat.vOrig),
      vDesc: parseDecimal(cobr.fat.vDesc),
      vLiq: parseDecimal(cobr.fat.vLiq),
    };
  }

  // duplicatas (array)
  const dupArray = Array.isArray(cobr.dup) ? cobr.dup : (cobr.dup ? [cobr.dup] : []);
  for (const dup of dupArray) {
    result.duplicatas.push({
      chave_nfe,
      nDup: parseString(dup.nDup),
      dVenc: parseString(dup.dVenc),
      vDup: parseDecimal(dup.vDup),
    });
  }

  return result;
}

module.exports = { extractCobr };

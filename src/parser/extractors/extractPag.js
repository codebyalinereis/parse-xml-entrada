'use strict';

const { parseString, parseInteger, parseDecimal } = require('../../utils/numeric');

function extractPag(pag, chave_nfe) {
  if (!pag) return [];

  const detPagArray = Array.isArray(pag.detPag) ? pag.detPag : (pag.detPag ? [pag.detPag] : []);
  const rows = [];

  for (const det of detPagArray) {
    const row = {
      chave_nfe,
      indPag: parseInteger(det.indPag),
      tPag: parseString(det.tPag),
      vPag: parseDecimal(det.vPag),
      dPag: parseString(det.dPag),
    };

    // card sub-group
    if (det.card) {
      row.tpIntegra = parseString(det.card.tpIntegra);
      row.CNPJ_Card = parseString(det.card.CNPJ);
      row.tBand = parseString(det.card.tBand);
      row.cAut = parseString(det.card.cAut);
    }

    rows.push(row);
  }

  return rows;
}

module.exports = { extractPag };

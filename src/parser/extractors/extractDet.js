'use strict';

const { parseString, parseInteger, parseDecimal } = require('../../utils/numeric');

/**
 * Extract all line items (det[]) from infNFe.
 * Returns { items: [], rastros: [] }
 */
function extractDet(detArray, chave_nfe) {
  if (!detArray || !Array.isArray(detArray)) return { items: [], rastros: [] };

  const items = [];
  const rastros = [];

  for (const det of detArray) {
    const nItem = parseInteger(det.nItem);
    const prod = det.prod || {};

    const item = {
      chave_nfe,
      nItem,
      cProd: parseString(prod.cProd),
      cEAN: parseString(prod.cEAN),
      xProd: parseString(prod.xProd),
      NCM: parseString(prod.NCM),
      CEST: parseString(prod.CEST),
      EXTIPI: parseString(prod.EXTIPI),
      CFOP: parseString(prod.CFOP),
      uCom: parseString(prod.uCom),
      qCom: parseDecimal(prod.qCom),
      vUnCom: parseDecimal(prod.vUnCom),
      vProd: parseDecimal(prod.vProd),
      cEANTrib: parseString(prod.cEANTrib),
      uTrib: parseString(prod.uTrib),
      qTrib: parseDecimal(prod.qTrib),
      vUnTrib: parseDecimal(prod.vUnTrib),
      indTot: parseInteger(prod.indTot),
    };
    items.push(item);

    // Extract rastro (tracking/lots) - can be array or single object
    const rastroArray = Array.isArray(prod.rastro) ? prod.rastro : (prod.rastro ? [prod.rastro] : []);
    for (const rastro of rastroArray) {
      rastros.push({
        chave_nfe,
        nItem,
        nLote: parseString(rastro.nLote),
        qLote: parseDecimal(rastro.qLote),
        dFab: parseString(rastro.dFab),
        dVal: parseString(rastro.dVal),
        cNPPI: parseString(rastro.cNPPI),
      });
    }
  }

  return { items, rastros };
}

module.exports = { extractDet };

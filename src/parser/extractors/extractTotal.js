'use strict';

const { parseDecimal } = require('../../utils/numeric');

function extractTotal(total, chave_nfe) {
  if (!total) return null;

  const row = { chave_nfe };

  // ICMSTot
  const icsmTot = total.ICMSTot || {};
  row.vBC = parseDecimal(icsmTot.vBC);
  row.vICMS = parseDecimal(icsmTot.vICMS);
  row.vICMSDeson = parseDecimal(icsmTot.vICMSDeson);
  row.vFCP = parseDecimal(icsmTot.vFCP);
  row.vBCST = parseDecimal(icsmTot.vBCST);
  row.vST = parseDecimal(icsmTot.vST);
  row.vFCPST = parseDecimal(icsmTot.vFCPST);
  row.vFCPSTRet = parseDecimal(icsmTot.vFCPSTRet);
  row.vProd = parseDecimal(icsmTot.vProd);
  row.vFrete = parseDecimal(icsmTot.vFrete);
  row.vSeg = parseDecimal(icsmTot.vSeg);
  row.vDesc = parseDecimal(icsmTot.vDesc);
  row.vII = parseDecimal(icsmTot.vII);
  row.vIPI = parseDecimal(icsmTot.vIPI);
  row.vIPIDevol = parseDecimal(icsmTot.vIPIDevol);
  row.vPIS = parseDecimal(icsmTot.vPIS);
  row.vCOFINS = parseDecimal(icsmTot.vCOFINS);
  row.vOutro = parseDecimal(icsmTot.vOutro);
  row.vNF = parseDecimal(icsmTot.vNF);
  row.vNFTot = parseDecimal(total.vNFTot);

  // IBSCBSTot (new tax reform fields)
  const ibscbsTot = total.IBSCBSTot;
  if (ibscbsTot) {
    row.vBCIBSCBS = parseDecimal(ibscbsTot.vBCIBSCBS);

    // gCBS
    if (ibscbsTot.gCBS) {
      row.vCBS_Total = parseDecimal(ibscbsTot.gCBS.vCBS);
      row.vDevTrib_CBS = parseDecimal(ibscbsTot.gCBS.vDevTrib);
      row.vCredPres_CBS = parseDecimal(ibscbsTot.gCBS.vCredPres);
      row.vCredPresCondSus_CBS = parseDecimal(ibscbsTot.gCBS.vCredPresCondSus);
      row.vDif_CBS = parseDecimal(ibscbsTot.gCBS.vDif);
    }

    // gIBS
    if (ibscbsTot.gIBS) {
      row.vIBS_Total = parseDecimal(ibscbsTot.gIBS.vIBS);

      // gIBSUF (nested under gIBS)
      if (ibscbsTot.gIBS.gIBSUF) {
        row.vIBSUF_Total = parseDecimal(ibscbsTot.gIBS.gIBSUF.vIBSUF);
        row.vDevTrib_IBSUF = parseDecimal(ibscbsTot.gIBS.gIBSUF.vDevTrib);
        row.vCredPres_IBSUF = parseDecimal(ibscbsTot.gIBS.gIBSUF.vCredPres);
        row.vCredPresCondSus_IBSUF = parseDecimal(ibscbsTot.gIBS.gIBSUF.vCredPresCondSus);
        row.vDif_IBSUF = parseDecimal(ibscbsTot.gIBS.gIBSUF.vDif);
      }

      // gIBSMun (nested under gIBS)
      if (ibscbsTot.gIBS.gIBSMun) {
        row.vIBSMun_Total = parseDecimal(ibscbsTot.gIBS.gIBSMun.vIBSMun);
        row.vDevTrib_IBSMun = parseDecimal(ibscbsTot.gIBS.gIBSMun.vDevTrib);
        row.vCredPres_IBSMun = parseDecimal(ibscbsTot.gIBS.gIBSMun.vCredPres);
        row.vCredPresCondSus_IBSMun = parseDecimal(ibscbsTot.gIBS.gIBSMun.vCredPresCondSus);
        row.vDif_IBSMun = parseDecimal(ibscbsTot.gIBS.gIBSMun.vDif);
      }
    }
  }

  return row;
}

module.exports = { extractTotal };

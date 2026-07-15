'use strict';

const { parseString, parseInteger, parseDecimal } = require('../../utils/numeric');

/**
 * Extract all tax data from every det[].imposto.
 * Returns array of flat tax rows, one per tax type per item.
 */
function extractImpostoAll(detArray, chave_nfe) {
  if (!detArray || !Array.isArray(detArray)) return [];

  const rows = [];

  for (const det of detArray) {
    const nItem = parseInteger(det.nItem);
    const imposto = det.imposto || {};

    // ICMS
    extractTaxGroup(imposto.ICMS, 'ICMS', chave_nfe, nItem, rows);
    // IPI
    extractTaxGroup(imposto.IPI, 'IPI', chave_nfe, nItem, rows);
    // PIS
    extractTaxGroup(imposto.PIS, 'PIS', chave_nfe, nItem, rows);
    // COFINS
    extractTaxGroup(imposto.COFINS, 'COFINS', chave_nfe, nItem, rows);
    // IBSCBS (new tax reform)
    extractIBSCBS(imposto.IBSCBS, chave_nfe, nItem, rows);
  }

  return rows;
}

/**
 * Generic extractor for ICMS/IPI/PIS/COFINS variants.
 * These have a single variant sub-object (e.g., ICMS00, PISAliq).
 */
function extractTaxGroup(taxGroup, tipoImposto, chave_nfe, nItem, rows) {
  if (!taxGroup) return;

  // Find the variant key (skip @_ attributes)
  const variantKey = Object.keys(taxGroup).find(
    (k) => !k.startsWith('@_') && k !== 'vICMS' && k !== 'vIPI' && k !== 'vPIS' && k !== 'vCOFINS'
  );
  if (!variantKey) return;

  const variant = taxGroup[variantKey];
  const row = {
    chave_nfe,
    nItem,
    tipo_imposto: tipoImposto,
    variante: variantKey,
  };

  // Extract all known fields from variant
  const fieldMap = getFieldMap(variantKey, tipoImposto);
  for (const [xmlKey, dbCol] of Object.entries(fieldMap)) {
    const value = getNestedValue(variant, xmlKey);
    row[dbCol] = (typeof value === 'string' && (dbCol.startsWith('v') || dbCol.startsWith('p') || dbCol.startsWith('q')))
      ? parseDecimal(value)
      : parseString(value);
  }

  // Handle numeric fields explicitly
  if (variant.CST !== undefined) row.CST = parseString(variant.CST);
  if (variant.CSOSN !== undefined) row.CSOSN = parseString(variant.CSOSN);
  if (variant.orig !== undefined) row.orig = parseInteger(variant.orig);
  if (variant.modBC !== undefined) row.modBC = parseInteger(variant.modBC);

  rows.push(row);
}

/**
 * Special extractor for IBSCBS which has deeply nested gIBSCBS structure.
 */
function extractIBSCBS(ibscbs, chave_nfe, nItem, rows) {
  if (!ibscbs) return;

  const row = {
    chave_nfe,
    nItem,
    tipo_imposto: 'IBSCBS',
    variante: 'IBSCBS',
    CST: parseString(ibscbs.CST),
    cClassTrib: parseString(ibscbs.cClassTrib),
  };

  const g = ibscbs.gIBSCBS;
  if (g) {
    // Top-level gIBSCBS fields
    row.vIBS = parseDecimal(g.vIBS);
    row.vBC = parseDecimal(g.vBC);

    // gCBS sub-group
    if (g.gCBS) {
      row.pCBS = parseDecimal(g.gCBS.pCBS);
      row.vCBS = parseDecimal(g.gCBS.vCBS);
      row.vDevTrib = parseDecimal(g.gCBS.vDevTrib);
      row.vCredPres = parseDecimal(g.gCBS.vCredPres);
      row.vCredPresCondSus = parseDecimal(g.gCBS.vCredPresCondSus);
      row.vDif = parseDecimal(g.gCBS.vDif);
      // gRed inside gCBS
      if (g.gCBS.gRed) {
        row.pAliqEfet = parseDecimal(g.gCBS.gRed.pAliqEfet);
        row.pRedAliq = parseDecimal(g.gCBS.gRed.pRedAliq);
      }
    }

    // gIBSUF sub-group
    if (g.gIBSUF) {
      row.pIBSUF = parseDecimal(g.gIBSUF.pIBSUF);
      row.vIBSUF = parseDecimal(g.gIBSUF.vIBSUF);
      row.vDevTrib = row.vDevTrib ?? parseDecimal(g.gIBSUF.vDevTrib);
      row.vCredPres = row.vCredPres ?? parseDecimal(g.gIBSUF.vCredPres);
      row.vCredPresCondSus = row.vCredPresCondSus ?? parseDecimal(g.gIBSUF.vCredPresCondSus);
      row.vDif = row.vDif ?? parseDecimal(g.gIBSUF.vDif);
      // gRed inside gIBSUF
      if (g.gIBSUF.gRed) {
        row.pAliqEfet = row.pAliqEfet ?? parseDecimal(g.gIBSUF.gRed.pAliqEfet);
        row.pRedAliq = row.pRedAliq ?? parseDecimal(g.gIBSUF.gRed.pRedAliq);
      }
    }

    // gIBSMun sub-group
    if (g.gIBSMun) {
      row.pIBSMun = parseDecimal(g.gIBSMun.pIBSMun);
      row.vIBSMun = parseDecimal(g.gIBSMun.vIBSMun);
      if (g.gIBSMun.gRed) {
        row.pAliqEfet = row.pAliqEfet ?? parseDecimal(g.gIBSMun.gRed.pAliqEfet);
        row.pRedAliq = row.pRedAliq ?? parseDecimal(g.gIBSMun.gRed.pRedAliq);
      }
    }
  }

  rows.push(row);
}

/**
 * Get field mapping for a given tax variant.
 * Maps XML field names to database column names.
 */
function getFieldMap(variantKey, tipoImposto) {
  // Common ICMS fields
  const icmsCommon = {
    vBC: 'vBC', pICMS: 'pImposto', vICMS: 'vImposto',
    modBC: 'modBC', pRedBC: 'pRedBC', vICMSDeson: 'vICMSDeson', motDesICMS: 'motDesICMS',
    modBCST: 'modBCST', pMVAST: 'pMVAST', pRedBCST: 'pRedBCST', vBCST: 'vBCST',
    pST: 'pST', vST: 'vST', vFCP: 'vFCP', vFCPST: 'vFCPST', pFCPST: 'pFCPST',
    pFCP: 'pFCP', vFCPSTRet: 'vFCPSTRet', pFCPSTRet: 'pFCPSTRet',
  };

  const icsnCommon = {
    vBC: 'vBC', pImposto: 'pImposto', vImposto: 'vImposto',
    modBC: 'modBC', pRedBC: 'pRedBC', vICMSDeson: 'vICMSDeson',
  };

  // ICMS variants
  if (variantKey.startsWith('ICMS')) return icmsCommon;
  if (variantKey.startsWith('ICMSSN')) return icsnCommon;

  // IPI
  if (tipoImposto === 'IPI') {
    return {
      cEnq: 'cEnq', vBC: 'vBCIPI', pIPI: 'pIPI', vIPI: 'vImposto',
      qUnid: 'qUnid', vUnid: 'vUnid', vBCIPI: 'vBCIPI',
    };
  }

  // PIS
  if (tipoImposto === 'PIS') {
    return {
      vBC: 'vBC', pPIS: 'pImposto', vPIS: 'vImposto',
      qBCProd: 'qBCProd', vAliqProd: 'vAliqProd',
    };
  }

  // COFINS
  if (tipoImposto === 'COFINS') {
    return {
      vBC: 'vBC', pCOFINS: 'pImposto', vCOFINS: 'vImposto',
      qBCProd: 'qBCProd', vAliqProd: 'vAliqProd',
    };
  }

  return {};
}

function getNestedValue(obj, path) {
  return obj?.[path];
}

module.exports = { extractImpostoAll };

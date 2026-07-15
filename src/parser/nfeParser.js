'use strict';

const { XMLParser } = require('fast-xml-parser');
const { extractProtNFe } = require('./extractors/extractProtNFe');
const { extractIde } = require('./extractors/extractIde');
const { extractEmit } = require('./extractors/extractEmit');
const { extractDest } = require('./extractors/extractDest');
const { extractDet } = require('./extractors/extractDet');
const { extractImpostoAll } = require('./extractors/extractImposto');
const { extractTotal } = require('./extractors/extractTotal');
const { extractCobr } = require('./extractors/extractCobr');
const { extractTransp } = require('./extractors/extractTransp');
const { extractPag } = require('./extractors/extractPag');
const { extractInfAdic } = require('./extractors/extractInfAdic');
const { parseString } = require('../utils/numeric');

// --- fast-xml-parser configuration ---
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  ignoreNameSpace: true,
  isArray: (name) => [
    'det', 'dup', 'vol', 'lacres', 'nLacre', 'rastro',
    'detPag', 'autXML', 'obsCont', 'obsFisco',
    'procRef', 'reboque', 'DI',
  ].includes(name),
  allowBooleanAttributes: false,
  parseTagValue: false,
  parseNodeValue: false,
  trimValues: true,
  // Security: disable entity processing (mitigates CVE-2026-25896)
  processEntities: false,
  htmlEntities: false,
  // Preserve array for single-element collections
  stopNodes: [],
  updateTag: (tagPath, jPath, val) => {
    // Keep tags as-is, just used for potential future normalization
    return tagPath;
  },
});

/**
 * Parse a raw XML string and extract all NF-e data.
 * Returns a structured object with all sections.
 */
function parseNfeXml(xmlString) {
  const parsed = parser.parse(xmlString);

  // Navigate to root: nfeProc
  const nfeProc = parsed.nfeProc;
  if (!nfeProc) {
    throw new Error('Invalid NF-e XML: missing <nfeProc> root element');
  }

  // Navigate to NFe > infNFe
  const infNFe = nfeProc.NFe?.infNFe;
  if (!infNFe) {
    throw new Error('Invalid NF-e XML: missing <infNFe> element');
  }

  // Navigate to protNFe > infProt
  const infProt = nfeProc.protNFe?.infProt;

  // Extract chave_nfe from infNFe Id attribute or protNFe.chNFe
  // infNFe has @_Id="NFe31260602089969001340550010006357011577151513"
  const infNFeId = infNFe['@_Id'] || '';
  const chave_nfe = infNFeId.replace(/^NFe/, '') || parseString(infProt?.chNFe);

  if (!chave_nfe) {
    throw new Error('Could not extract chave_nfe from XML');
  }

  // 1. Protocol
  const protocolo = extractProtNFe(infProt, chave_nfe);

  // 2. Header (ide)
  const ide = extractIde(infNFe.ide);

  // 3. Issuer (emit)
  const emit = extractEmit(infNFe.emit, chave_nfe);

  // 4. Destination (dest)
  const dest = extractDest(infNFe.dest, chave_nfe);

  // 5. Items and rastros
  const { items, rastros } = extractDet(infNFe.det, chave_nfe);

  // 6. Tax impostos
  const impostos = extractImpostoAll(infNFe.det, chave_nfe);

  // 7. Totals
  const totals = extractTotal(infNFe.total, chave_nfe);

  // 8. Billing (fatura + duplicatas)
  const { fatura, duplicatas } = extractCobr(infNFe.cobr, chave_nfe);

  // 9. Transport
  const transporte = extractTransp(infNFe.transp, chave_nfe);

  // 10. Payment
  const pagamentos = extractPag(infNFe.pag, chave_nfe);

  // 11. Additional info
  const adicional = extractInfAdic(infNFe.infAdic, chave_nfe);

  // Build header record with chave_nfe
  const header = ide || {};
  header.chave_nfe = chave_nfe;

  return {
    header,
    emit,
    dest,
    items,
    impostos,
    rastros,
    totals,
    fatura,
    duplicatas,
    transporte,
    pagamentos,
    protocolo,
    adicional,
    chave_nfe,
  };
}

module.exports = { parseNfeXml, parser };

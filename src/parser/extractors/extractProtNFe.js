'use strict';

const { parseString, parseInteger } = require('../../utils/numeric');

function extractProtNFe(infProt, chave_nfe) {
  if (!infProt) return null;
  return {
    chave_nfe,
    nProt: parseString(infProt.nProt),
    digVal: parseString(infProt.digVal),
    dhRecbto: parseString(infProt.dhRecbto),
    chNFe: parseString(infProt.chNFe),
    xMotivo: parseString(infProt.xMotivo),
    cStat: parseString(infProt.cStat),
  };
}

module.exports = { extractProtNFe };

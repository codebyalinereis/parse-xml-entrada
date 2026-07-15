'use strict';

const { parseString, parseInteger } = require('../../utils/numeric');

function extractIde(ide) {
  if (!ide) return null;
  return {
    nNF: parseString(ide.nNF),
    serie: parseString(ide.serie),
    cNF: parseString(ide.cNF),
    tpNF: parseInteger(ide.tpNF),
    natOp: parseString(ide.natOp),
    mod: parseString(ide.mod) || '55',
    dhEmi: parseString(ide.dhEmi),
    dhSaiEnt: parseString(ide.dhSaiEnt),
    tpAmb: parseInteger(ide.tpAmb),
    finNFe: parseInteger(ide.finNFe),
    verProc: parseString(ide.verProc),
    tpEmis: parseInteger(ide.tpEmis),
    cUF: parseString(ide.cUF),
    cMunFG: parseString(ide.cMunFG),
    procEmi: parseInteger(ide.procEmi),
    indPres: parseInteger(ide.indPres),
    indFinal: parseInteger(ide.indFinal),
    indIntermed: parseInteger(ide.indIntermed),
    tpImp: parseInteger(ide.tpImp),
    idDest: parseInteger(ide.idDest),
    cDV: parseString(ide.cDV),
  };
}

module.exports = { extractIde };

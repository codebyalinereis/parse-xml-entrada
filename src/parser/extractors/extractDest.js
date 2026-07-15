'use strict';

const { parseString, parseInteger } = require('../../utils/numeric');

function extractDest(dest, chave_nfe) {
  if (!dest) return null;
  return {
    chave_nfe,
    CNPJ: parseString(dest.CNPJ),
    CPF: parseString(dest.CPF),
    idEstrangeiro: parseString(dest.idEstrangeiro),
    xNome: parseString(dest.xNome),
    indIEDest: parseInteger(dest.indIEDest),
    IE: parseString(dest.IE),
    ISUF: parseString(dest.ISUF),
    IM: parseString(dest.IM),
    // enderDest
    xLgr: parseString(dest.enderDest?.xLgr),
    nro: parseString(dest.enderDest?.nro),
    xCpl: parseString(dest.enderDest?.xCpl),
    xBairro: parseString(dest.enderDest?.xBairro),
    cMun: parseString(dest.enderDest?.cMun),
    xMun: parseString(dest.enderDest?.xMun),
    UF: parseString(dest.enderDest?.UF),
    CEP: parseString(dest.enderDest?.CEP),
    cPais: parseString(dest.enderDest?.cPais),
    xPais: parseString(dest.enderDest?.xPais),
    fone: parseString(dest.enderDest?.fone),
  };
}

module.exports = { extractDest };

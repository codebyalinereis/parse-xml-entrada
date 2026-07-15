'use strict';

const { parseString, parseInteger } = require('../../utils/numeric');

function extractEmit(emit, chave_nfe) {
  if (!emit) return null;
  return {
    chave_nfe,
    CNPJ: parseString(emit.CNPJ),
    CPF: parseString(emit.CPF),
    xNome: parseString(emit.xNome),
    xFant: parseString(emit.xFant),
    IE: parseString(emit.IE),
    IM: parseString(emit.IM),
    CNAE: parseString(emit.CNAE),
    CRT: parseInteger(emit.CRT),
    // enderEmit
    xLgr: parseString(emit.enderEmit?.xLgr),
    nro: parseString(emit.enderEmit?.nro),
    xCpl: parseString(emit.enderEmit?.xCpl),
    xBairro: parseString(emit.enderEmit?.xBairro),
    cMun: parseString(emit.enderEmit?.cMun),
    xMun: parseString(emit.enderEmit?.xMun),
    UF: parseString(emit.enderEmit?.UF),
    CEP: parseString(emit.enderEmit?.CEP),
    cPais: parseString(emit.enderEmit?.cPais),
    xPais: parseString(emit.enderEmit?.xPais),
    fone: parseString(emit.enderEmit?.fone),
  };
}

module.exports = { extractEmit };

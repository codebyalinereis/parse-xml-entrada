'use strict';

const { parseString } = require('../../utils/numeric');

function extractInfAdic(infAdic, chave_nfe) {
  if (!infAdic) return null;

  return {
    chave_nfe,
    infCpl: parseString(infAdic.infCpl),
    infAdFisco: parseString(infAdic.infAdFisco),
  };
}

module.exports = { extractInfAdic };

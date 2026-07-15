'use strict';

const { parseString, parseInteger, parseDecimal } = require('../../utils/numeric');

function extractTransp(transp, chave_nfe) {
  if (!transp) return null;

  const row = {
    chave_nfe,
    modFrete: parseInteger(transp.modFrete),
  };

  // transporta
  if (transp.transporta) {
    row.CNPJ_Tran = parseString(transp.transporta.CNPJ);
    row.CPF_Tran = parseString(transp.transporta.CPF);
    row.xNome_Tran = parseString(transp.transporta.xNome);
    row.IE_Tran = parseString(transp.transporta.IE);
    row.xEnder_Tran = parseString(transp.transporta.xEnder);
    row.xMun_Tran = parseString(transp.transporta.xMun);
    row.UF_Tran = parseString(transp.transporta.UF);
  }

  // veicTransp
  if (transp.veicTransp) {
    row.placa = parseString(transp.veicTransp.placa);
    row.UF_veic = parseString(transp.veicTransp.UF);
    row.RNTC = parseString(transp.veicTransp.RNTC);
  }

  // reboque (take first)
  const reboqueArray = Array.isArray(transp.reboque) ? transp.reboque : (transp.reboque ? [transp.reboque] : []);
  if (reboqueArray.length > 0) {
    row.placa_reboque = parseString(reboqueArray[0].placa);
    row.UF_reboque = parseString(reboqueArray[0].UF);
    row.RNTC_reboque = parseString(reboqueArray[0].RNTC);
  }

  // vol (take first volume)
  const volArray = Array.isArray(transp.vol) ? transp.vol : (transp.vol ? [transp.vol] : []);
  if (volArray.length > 0) {
    const vol = volArray[0];
    row.qVol = parseInteger(vol.qVol);
    row.esp = parseString(vol.esp);
    row.marca = parseString(vol.marca);
    row.nVol = parseString(vol.nVol);
    row.pesoL = parseDecimal(vol.pesoL);
    row.pesoB = parseDecimal(vol.pesoB);
    // lacres (take first)
    const lacresArray = Array.isArray(vol.lacres?.nLacre) ? vol.lacres.nLacre : (vol.lacres?.nLacre ? [vol.lacres.nLacre] : []);
    row.nLacre = lacresArray.length > 0 ? parseString(lacresArray[0]) : null;
  }

  return row;
}

module.exports = { extractTransp };

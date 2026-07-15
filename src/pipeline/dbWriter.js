'use strict';

const { getLogger } = require('../utils/logger');

/**
 * Write all extracted NF-e data to the database in a single transaction.
 * Uses batch inserts for array data.
 */
async function writeNfeData(knex, nfeData, fileName) {
  const logger = getLogger();
  const trx = await knex.transaction();

  try {
    // 1. Header (required)
    if (!nfeData.header) {
      throw new Error('No header data to insert');
    }
    const headerRow = { ...nfeData.header, xml_filename: fileName };
    await trx('nfe_headers').insert(headerRow);

    // 2. Emit (single row)
    if (nfeData.emit) {
      await trx('nfe_emit').insert(nfeData.emit);
    }

    // 3. Dest (single row)
    if (nfeData.dest) {
      await trx('nfe_dest').insert(nfeData.dest);
    }

    // 4. Items (batch)
    if (nfeData.items && nfeData.items.length > 0) {
      await trx.batchInsert('nfe_items', nfeData.items, 100);
    }

    // 5. Impostos (batch - typically the largest dataset)
    if (nfeData.impostos && nfeData.impostos.length > 0) {
      await trx.batchInsert('nfe_item_impostos', nfeData.impostos, 500);
    }

    // 6. Rastros (batch)
    if (nfeData.rastros && nfeData.rastros.length > 0) {
      await trx.batchInsert('nfe_rastro', nfeData.rastros, 100);
    }

    // 7. Totals (single row)
    if (nfeData.totals) {
      await trx('nfe_totals').insert(nfeData.totals);
    }

    // 8. Fatura (single row)
    if (nfeData.fatura) {
      await trx('nfe_fatura').insert(nfeData.fatura);
    }

    // 9. Duplicatas (batch)
    if (nfeData.duplicatas && nfeData.duplicatas.length > 0) {
      await trx.batchInsert('nfe_duplicatas', nfeData.duplicatas, 100);
    }

    // 10. Transporte (single row)
    if (nfeData.transporte) {
      await trx('nfe_transporte').insert(nfeData.transporte);
    }

    // 11. Pagamentos (batch)
    if (nfeData.pagamentos && nfeData.pagamentos.length > 0) {
      await trx.batchInsert('nfe_pagamentos', nfeData.pagamentos, 100);
    }

    // 12. Protocolo (single row)
    if (nfeData.protocolo) {
      await trx('nfe_protocolo').insert(nfeData.protocolo);
    }

    // 13. Adicional (single row)
    if (nfeData.adicional) {
      await trx('nfe_adicional').insert(nfeData.adicional);
    }

    await trx.commit();
    return { success: true };
  } catch (err) {
    await trx.rollback();
    logger.error({ fileName, chave_nfe: nfeData.chave_nfe, error: err.message }, 'DB write failed, transaction rolled back');
    throw err;
  }
}

module.exports = { writeNfeData };

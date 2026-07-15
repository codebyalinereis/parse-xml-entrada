/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function (knex) {
  await knex.schema.createTable('nfe_pagamentos', (table) => {
    table.bigIncrements('id').primary();
    table.string('chave_nfe', 44).notNullable();
    table.tinyint('indPag');
    table.string('tPag', 2);
    table.decimal('vPag', 15, 2);
    table.date('dPag');
    table.string('tpIntegra', 2);
    // card
    table.string('CNPJ_Card', 14);
    table.string('tBand', 2);
    table.string('cAut', 20);
    table.foreign('chave_nfe').references('chave_nfe').inTable('nfe_headers').onDelete('CASCADE');
    table.index('chave_nfe', 'idx_pag');
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('nfe_pagamentos');
};

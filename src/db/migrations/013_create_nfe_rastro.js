/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function (knex) {
  await knex.schema.createTable('nfe_rastro', (table) => {
    table.bigIncrements('id').primary();
    table.string('chave_nfe', 44).notNullable();
    table.integer('nItem').notNullable();
    table.string('nLote', 20);
    table.decimal('qLote', 15, 3);
    table.date('dFab');
    table.date('dVal');
    table.string('cNPPI', 21);
    table.foreign('chave_nfe').references('chave_nfe').inTable('nfe_headers').onDelete('CASCADE');
    table.index(['chave_nfe', 'nItem'], 'idx_rastro');
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('nfe_rastro');
};

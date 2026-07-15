/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function (knex) {
  await knex.schema.createTable('nfe_duplicatas', (table) => {
    table.bigIncrements('id').primary();
    table.string('chave_nfe', 44).notNullable();
    table.string('nDup', 20);
    table.date('dVenc');
    table.decimal('vDup', 15, 2);
    table.foreign('chave_nfe').references('chave_nfe').inTable('nfe_headers').onDelete('CASCADE');
    table.index(['chave_nfe', 'nDup'], 'idx_dup');
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('nfe_duplicatas');
};

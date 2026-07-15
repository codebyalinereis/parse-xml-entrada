/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function (knex) {
  await knex.schema.createTable('nfe_fatura', (table) => {
    table.bigIncrements('id').primary();
    table.string('chave_nfe', 44).notNullable().unique();
    table.string('nFat', 20);
    table.decimal('vOrig', 15, 2);
    table.decimal('vDesc', 15, 2);
    table.decimal('vLiq', 15, 2);
    table.foreign('chave_nfe').references('chave_nfe').inTable('nfe_headers').onDelete('CASCADE');
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('nfe_fatura');
};

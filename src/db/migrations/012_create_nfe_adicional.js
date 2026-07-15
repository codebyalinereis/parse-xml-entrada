/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function (knex) {
  await knex.schema.createTable('nfe_adicional', (table) => {
    table.bigIncrements('id').primary();
    table.string('chave_nfe', 44).notNullable().unique();
    table.text('infCpl');
    table.text('infAdFisco');
    table.foreign('chave_nfe').references('chave_nfe').inTable('nfe_headers').onDelete('CASCADE');
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('nfe_adicional');
};

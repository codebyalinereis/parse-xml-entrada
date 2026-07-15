/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function (knex) {
  await knex.schema.createTable('nfe_protocolo', (table) => {
    table.bigIncrements('id').primary();
    table.string('chave_nfe', 44).notNullable().unique();
    table.string('nProt', 15);
    table.string('digVal', 28);
    table.datetime('dhRecbto', { precision: 3 });
    table.string('chNFe', 44);
    table.string('xMotivo', 255);
    table.string('cStat', 3);
    table.foreign('chave_nfe').references('chave_nfe').inTable('nfe_headers').onDelete('CASCADE');
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('nfe_protocolo');
};

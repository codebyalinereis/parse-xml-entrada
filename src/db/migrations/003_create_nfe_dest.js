/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function (knex) {
  await knex.schema.createTable('nfe_dest', (table) => {
    table.bigIncrements('id').primary();
    table.string('chave_nfe', 44).notNullable();
    table.string('CNPJ', 14);
    table.string('CPF', 11);
    table.string('idEstrangeiro', 20);
    table.string('xNome', 60);
    table.tinyint('indIEDest');
    table.string('IE', 14);
    table.string('ISUF', 9);
    table.string('IM', 15);
    // enderDest
    table.string('xLgr', 60);
    table.string('nro', 60);
    table.string('xCpl', 60);
    table.string('xBairro', 60);
    table.string('cMun', 7);
    table.string('xMun', 60);
    table.string('UF', 2);
    table.string('CEP', 8);
    table.string('cPais', 4);
    table.string('xPais', 60);
    table.string('fone', 20);
    table.foreign('chave_nfe').references('chave_nfe').inTable('nfe_headers').onDelete('CASCADE');
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('nfe_dest');
};

/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function (knex) {
  await knex.schema.createTable('nfe_items', (table) => {
    table.bigIncrements('id').primary();
    table.string('chave_nfe', 44).notNullable();
    table.integer('nItem');
    table.string('cProd', 60);
    table.string('cEAN', 14);
    table.string('xProd', 120);
    table.string('NCM', 8);
    table.string('CEST', 7);
    table.string('EXTIPI', 2);
    table.string('CFOP', 4);
    table.string('uCom', 6);
    table.decimal('qCom', 15, 4);
    table.decimal('vUnCom', 15, 10);
    table.decimal('vProd', 15, 2);
    table.string('cEANTrib', 14);
    table.string('uTrib', 6);
    table.decimal('qTrib', 15, 4);
    table.decimal('vUnTrib', 15, 10);
    table.tinyint('indTot');
    table.foreign('chave_nfe').references('chave_nfe').inTable('nfe_headers').onDelete('CASCADE');
    table.unique(['chave_nfe', 'nItem'], 'uk_item');
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('nfe_items');
};

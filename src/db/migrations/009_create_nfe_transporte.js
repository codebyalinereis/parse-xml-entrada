/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function (knex) {
  await knex.schema.createTable('nfe_transporte', (table) => {
    table.bigIncrements('id').primary();
    table.string('chave_nfe', 44).notNullable().unique();
    table.tinyint('modFrete');
    // transporta
    table.string('CNPJ_Tran', 14);
    table.string('CPF_Tran', 11);
    table.string('xNome_Tran', 60);
    table.string('IE_Tran', 14);
    table.string('xEnder_Tran', 60);
    table.string('xMun_Tran', 60);
    table.string('UF_Tran', 2);
    // veicTransp
    table.string('placa', 7);
    table.string('UF_veic', 2);
    table.string('RNTC', 20);
    // reboque (first one)
    table.string('placa_reboque', 7);
    table.string('UF_reboque', 2);
    table.string('RNTC_reboque', 20);
    // volume
    table.integer('qVol');
    table.string('esp', 60);
    table.string('marca', 60);
    table.string('nVol', 60);
    table.decimal('pesoL', 15, 3);
    table.decimal('pesoB', 15, 3);
    table.string('nLacre', 60);
    table.foreign('chave_nfe').references('chave_nfe').inTable('nfe_headers').onDelete('CASCADE');
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('nfe_transporte');
};

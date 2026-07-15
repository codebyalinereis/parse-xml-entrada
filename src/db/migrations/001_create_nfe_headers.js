/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function (knex) {
  await knex.schema.createTable('nfe_headers', (table) => {
    table.bigIncrements('id').primary();
    table.string('chave_nfe', 44).notNullable().unique();
    table.string('nNF', 9);
    table.string('serie', 3);
    table.string('cNF', 8);
    table.tinyint('tpNF');
    table.string('natOp', 60);
    table.string('mod', 2).defaultTo('55');
    table.datetime('dhEmi', { precision: 3 });
    table.datetime('dhSaiEnt', { precision: 3 });
    table.tinyint('tpAmb');
    table.tinyint('finNFe');
    table.string('verProc', 20);
    table.tinyint('tpEmis');
    table.string('cUF', 2);
    table.string('cMunFG', 7);
    table.tinyint('procEmi');
    table.tinyint('indPres');
    table.tinyint('indFinal');
    table.tinyint('indIntermed');
    table.tinyint('tpImp');
    table.tinyint('idDest');
    table.string('cDV', 1);
    table.string('xml_filename', 255);
    table.datetime('processed_at', { precision: 3 }).notNullable().defaultTo(knex.fn.now(3));
    table.index(['nNF', 'serie'], 'idx_nNF');
    table.index('dhEmi', 'idx_dhEmi');
    table.index('dhSaiEnt', 'idx_dhSaiEnt');
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('nfe_headers');
};

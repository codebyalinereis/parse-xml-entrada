/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function (knex) {
  await knex.schema.createTable('nfe_totals', (table) => {
    table.bigIncrements('id').primary();
    table.string('chave_nfe', 44).notNullable().unique();
    // ICMSTot
    table.decimal('vBC', 15, 2);
    table.decimal('vICMS', 15, 2);
    table.decimal('vICMSDeson', 15, 2);
    table.decimal('vFCP', 15, 2);
    table.decimal('vBCST', 15, 2);
    table.decimal('vST', 15, 2);
    table.decimal('vFCPST', 15, 2);
    table.decimal('vFCPSTRet', 15, 2);
    table.decimal('vProd', 15, 2);
    table.decimal('vFrete', 15, 2);
    table.decimal('vSeg', 15, 2);
    table.decimal('vDesc', 15, 2);
    table.decimal('vII', 15, 2);
    table.decimal('vIPI', 15, 2);
    table.decimal('vIPIDevol', 15, 2);
    table.decimal('vPIS', 15, 2);
    table.decimal('vCOFINS', 15, 2);
    table.decimal('vOutro', 15, 2);
    table.decimal('vNF', 15, 2);
    table.decimal('vNFTot', 15, 2);
    // IBSCBSTot
    table.decimal('vBCIBSCBS', 15, 2);
    table.decimal('vCBS_Total', 15, 2);
    table.decimal('vDevTrib_CBS', 15, 2);
    table.decimal('vCredPres_CBS', 15, 2);
    table.decimal('vCredPresCondSus_CBS', 15, 2);
    table.decimal('vDif_CBS', 15, 2);
    table.decimal('vIBS_Total', 15, 2);
    table.decimal('vIBSUF_Total', 15, 2);
    table.decimal('vDevTrib_IBSUF', 15, 2);
    table.decimal('vCredPres_IBSUF', 15, 2);
    table.decimal('vCredPresCondSus_IBSUF', 15, 2);
    table.decimal('vDif_IBSUF', 15, 2);
    table.decimal('vIBSMun_Total', 15, 2);
    table.decimal('vDevTrib_IBSMun', 15, 2);
    table.decimal('vCredPres_IBSMun', 15, 2);
    table.decimal('vCredPresCondSus_IBSMun', 15, 2);
    table.decimal('vDif_IBSMun', 15, 2);
    table.foreign('chave_nfe').references('chave_nfe').inTable('nfe_headers').onDelete('CASCADE');
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('nfe_totals');
};

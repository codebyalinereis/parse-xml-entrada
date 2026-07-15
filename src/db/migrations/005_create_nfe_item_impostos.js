/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function (knex) {
  await knex.schema.createTable('nfe_item_impostos', (table) => {
    table.bigIncrements('id').primary();
    table.string('chave_nfe', 44).notNullable();
    table.integer('nItem').notNullable();
    table.string('tipo_imposto', 10).notNullable(); // ICMS, IPI, PIS, COFINS, IBSCBS
    table.string('variante', 20).notNullable();    // ICMS00, COFINSAliq, etc.
    // Common
    table.string('CST', 3);
    table.string('CSOSN', 4);
    table.decimal('vBC', 15, 2);
    table.decimal('pImposto', 7, 4);  // generic: pICMS, pPIS, pCOFINS, pCBS, pIBS
    table.decimal('vImposto', 15, 2); // generic: vICMS, vPIS, vCOFINS, vCBS, vIBS
    // ICMS-specific
    table.tinyint('orig');
    table.tinyint('modBC');
    table.decimal('pRedBC', 7, 4);
    table.decimal('vICMSDeson', 15, 2);
    table.string('motDesICMS', 2);
    table.tinyint('modBCST');
    table.decimal('pMVAST', 7, 4);
    table.decimal('pRedBCST', 7, 4);
    table.decimal('vBCST', 15, 2);
    table.decimal('pST', 7, 4);
    table.decimal('vST', 15, 2);
    table.decimal('vFCP', 15, 2);
    table.decimal('pFCP', 7, 4);
    table.decimal('vFCPST', 15, 2);
    table.decimal('pFCPST', 7, 4);
    table.decimal('vFCPSTRet', 15, 2);
    table.decimal('pFCPSTRet', 7, 4);
    // IPI-specific
    table.string('cEnq', 3);
    table.decimal('vBCIPI', 15, 2);
    table.decimal('pIPI', 7, 4);
    table.decimal('qUnid', 15, 4);
    table.decimal('vUnid', 15, 4);
    // PIS/COFINS quantity-type
    table.decimal('qBCProd', 15, 4);
    table.decimal('vAliqProd', 15, 4);
    // IBSCBS-specific
    table.string('cClassTrib', 6);
    table.decimal('vDevTrib', 15, 2);
    table.decimal('vCredPres', 15, 2);
    table.decimal('pAliqEfet', 7, 4);
    table.decimal('pRedAliq', 7, 4);
    table.decimal('vDif', 15, 2);
    table.decimal('vCredPresCondSus', 15, 2);
    // CBS sub-fields
    table.decimal('pCBS', 7, 4);
    table.decimal('vCBS', 15, 2);
    // IBS total
    table.decimal('vIBS', 15, 2);
    // IBS UF sub-fields
    table.decimal('pIBSUF', 7, 4);
    table.decimal('vIBSUF', 15, 2);
    // IBS Mun sub-fields
    table.decimal('pIBSMun', 7, 4);
    table.decimal('vIBSMun', 15, 2);
    // Indexes
    table.index(['chave_nfe', 'nItem', 'tipo_imposto'], 'idx_imposto');
    table.foreign('chave_nfe').references('chave_nfe').inTable('nfe_headers').onDelete('CASCADE');
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('nfe_item_impostos');
};

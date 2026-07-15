/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function (knex) {
  await knex.schema.createTable('nfe_processing_log', (table) => {
    table.bigIncrements('id').primary();
    table.string('xml_filename', 255).notNullable();
    table.string('chave_nfe', 44);
    table.enu('status', ['success', 'error', 'skipped', 'duplicate']).notNullable();
    table.text('error_message');
    table.integer('processing_time_ms').unsigned();
    table.datetime('processed_at', { precision: 3 }).notNullable().defaultTo(knex.fn.now(3));
    table.string('file_hash', 64);
    table.index('status', 'idx_status');
    table.index('xml_filename', 'idx_filename');
    table.unique('file_hash', 'uk_hash');
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('nfe_processing_log');
};

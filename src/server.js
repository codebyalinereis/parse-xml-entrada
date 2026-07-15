#!/usr/bin/env node
'use strict';

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const Fastify = require('fastify');
const { parseNfeXml } = require('./parser/nfeParser');
const { getKnex, destroyKnex } = require('./db/connection');
const { writeNfeData } = require('./pipeline/dbWriter');
const { computeFileHash } = require('./utils/fileHash');
const { getLogger } = require('./utils/logger');

const logger = getLogger();

const PORT = parseInt(process.env.API_PORT) || 3100;
const HOST = process.env.API_HOST || '0.0.0.0';

/**
 * Servidor HTTP para parse de NF-e.
 *
 * Uso:
 *   npm run server          # Inicia na porta 3100
 *   npm run server -- --port 8080
 *
 * Endpoints:
 *   POST /parse             - Parse XML e grava no banco
 *   POST /parse/dry-run     - Parse XML sem gravar (só retorna dados)
 *   GET  /health            - Health check
 *   GET  /parse/:chave_nfe  - Busca NF-e já processada pelo chave
 */
async function startServer() {
  const app = Fastify({
    logger: false, // usamos pino próprio
    requestIdHeader: 'x-request-id',
    requestIdLogLabel: 'reqId',
  });

  // --- Health check ---
  app.get('/health', async (request, reply) => {
    try {
      const knex = getKnex();
      await knex.raw('SELECT 1');
      return { status: 'ok', database: 'connected', timestamp: new Date().toISOString() };
    } catch (err) {
      return reply.code(503).send({ status: 'error', database: 'disconnected', error: err.message });
    }
  });

  // --- POST /parse --- Parse XML e grava no banco
  app.post('/parse', async (request, reply) => {
    const start = Date.now();

    // Aceita XML como string no body ou como campo 'xml'
    const xmlContent = request.body?.xml || request.body;

    if (!xmlContent || typeof xmlContent !== 'string' || xmlContent.length === 0) {
      return reply.code(400).send({
        error: 'XML content is required',
        usage: 'POST /parse with body: { "xml": "<nfeProc>...</nfeProc>" }',
      });
    }

    try {
      // Parse
      const data = parseNfeXml(xmlContent);
      const parseTime = Date.now() - start;

      // Grava no banco
      const knex = getKnex();
      await writeNfeData(knex, data, 'api-request');

      // Log
      await knex('nfe_processing_log').insert({
        xml_filename: 'api-request',
        chave_nfe: data.chave_nfe,
        status: 'success',
        processing_time_ms: Date.now() - start,
        file_hash: computeFileHash(Buffer.from(xmlContent)),
      }).catch(() => {});

      logger.info({ chave_nfe: data.chave_nfe, parseTime, totalTime: Date.now() - start }, 'API: parsed and saved');

      return {
        status: 'success',
        chave_nfe: data.chave_nfe,
        parse_time_ms: parseTime,
        total_time_ms: Date.now() - start,
        data: {
          header: data.header,
          emit: data.emit,
          dest: data.dest,
          totals: data.totals,
          items: data.items,
          impostos: data.impostos,
          rastros: data.rastros,
          duplicatas: data.duplicatas,
          fatura: data.fatura,
          transporte: data.transporte,
          pagamentos: data.pagamentos,
          protocolo: data.protocolo,
          adicional: data.adicional,
        },
      };
    } catch (err) {
      logger.error({ error: err.message }, 'API: parse failed');

      // Log erro no banco
      try {
        const knex = getKnex();
        await knex('nfe_processing_log').insert({
          xml_filename: 'api-request',
          status: 'error',
          error_message: err.message?.substring(0, 2000),
          processing_time_ms: Date.now() - start,
        });
      } catch (_) {}

      return reply.code(422).send({
        status: 'error',
        error: err.message,
        processing_time_ms: Date.now() - start,
      });
    }
  });

  // --- POST /parse/dry-run --- Parse sem gravar
  app.post('/parse/dry-run', async (request, reply) => {
    const start = Date.now();

    const xmlContent = request.body?.xml || request.body;

    if (!xmlContent || typeof xmlContent !== 'string' || xmlContent.length === 0) {
      return reply.code(400).send({
        error: 'XML content is required',
        usage: 'POST /parse/dry-run with body: { "xml": "<nfeProc>...</nfeProc>" }',
      });
    }

    try {
      const data = parseNfeXml(xmlContent);
      const parseTime = Date.now() - start;

      return {
        status: 'success',
        chave_nfe: data.chave_nfe,
        parse_time_ms: parseTime,
        data: {
          header: data.header,
          emit: data.emit,
          dest: data.dest,
          totals: data.totals,
          items: data.items,
          impostos: data.impostos,
          rastros: data.rastros,
          duplicatas: data.duplicatas,
          fatura: data.fatura,
          transporte: data.transporte,
          pagamentos: data.pagamentos,
          protocolo: data.protocolo,
          adicional: data.adicional,
        },
      };
    } catch (err) {
      return reply.code(422).send({
        status: 'error',
        error: err.message,
        processing_time_ms: Date.now() - start,
      });
    }
  });

  // --- GET /parse/:chave_nfe --- Busca NF-e já processada
  app.get('/parse/:chave_nfe', async (request, reply) => {
    const { chave_nfe } = request.params;
    const knex = getKnex();

    const header = await knex('nfe_headers').where({ chave_nfe }).first();
    if (!header) {
      return reply.code(404).send({ error: 'NF-e not found', chave_nfe });
    }

    const [emit, dest, totals, fatura, transporte, protocolo, adicional] = await Promise.all([
      knex('nfe_emit').where({ chave_nfe }).first(),
      knex('nfe_dest').where({ chave_nfe }).first(),
      knex('nfe_totals').where({ chave_nfe }).first(),
      knex('nfe_fatura').where({ chave_nfe }).first(),
      knex('nfe_transporte').where({ chave_nfe }).first(),
      knex('nfe_protocolo').where({ chave_nfe }).first(),
      knex('nfe_adicional').where({ chave_nfe }).first(),
    ]);

    const [items, impostos, rastros, duplicatas, pagamentos] = await Promise.all([
      knex('nfe_items').where({ chave_nfe }).orderBy('nItem'),
      knex('nfe_item_impostos').where({ chave_nfe }).orderBy(['nItem', 'tipo_imposto']),
      knex('nfe_rastro').where({ chave_nfe }).orderBy('nItem'),
      knex('nfe_duplicatas').where({ chave_nfe }).orderBy('nDup'),
      knex('nfe_pagamentos').where({ chave_nfe }),
    ]);

    return { status: 'success', data: { header, emit, dest, items, impostos, rastros, totals, duplicatas, fatura, transporte, pagamentos, protocolo, adicional } };
  });

  // Start
  try {
    await app.listen({ port: PORT, host: HOST });
    logger.info(`🚀 NF-e Parser API rodando em http://${HOST}:${PORT}`);
    logger.info(`   POST /parse         - Parse XML e grava no banco`);
    logger.info(`   POST /parse/dry-run - Parse XML sem gravar`);
    logger.info(`   GET  /parse/:chave  - Busca NF-e processada`);
    logger.info(`   GET  /health         - Health check`);
  } catch (err) {
    logger.fatal({ err }, 'Falha ao iniciar servidor');
    process.exit(1);
  }
}

// Graceful shutdown
const shutdown = async (signal) => {
  logger.info(`Recebido ${signal}, encerrando...`);
  await destroyKnex();
  process.exit(0);
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer().catch((err) => {
  console.error('Erro fatal:', err);
  process.exit(1);
});

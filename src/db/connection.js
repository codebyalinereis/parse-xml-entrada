'use strict';

const knex = require('knex');
const path = require('path');

let _knex = null;

function getKnex() {
  if (!_knex) {
    const env = process.env.NODE_ENV || 'development';
    const config = require(path.resolve(__dirname, '../../knexfile.js'));
    _knex = knex(config[env]);
  }
  return _knex;
}

function destroyKnex() {
  if (_knex) {
    return _knex.destroy().then(() => { _knex = null; });
  }
  return Promise.resolve();
}

module.exports = { getKnex, destroyKnex };

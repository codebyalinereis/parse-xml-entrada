'use strict';

const crypto = require('crypto');

function computeFileHash(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

module.exports = { computeFileHash };

const rolService = require('../services/rol.service');

/** @param {import('express').Request} req @param {import('express').Response} res */
async function listar(req, res) {
  res.json(await rolService.listar());
}

module.exports = { listar };

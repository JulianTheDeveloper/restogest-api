const inventarioService = require('../services/inventario.service');
const { idDe } = require('../utils/http');

/** @param {import('express').Request} req @param {import('express').Response} res */
async function listar(req, res) {
  res.json(await inventarioService.listar());
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function ajustar(req, res) {
  res.json(await inventarioService.ajustar(idDe(req), req.body));
}

module.exports = { listar, ajustar };

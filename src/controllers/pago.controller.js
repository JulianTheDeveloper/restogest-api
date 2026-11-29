const pagoService = require('../services/pago.service');

/** @param {import('express').Request} req @param {import('express').Response} res */
async function listar(req, res) {
  res.json(await pagoService.listar());
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function registrar(req, res) {
  res.status(201).json(await pagoService.registrar(req.usuario, req.body));
}

module.exports = { listar, registrar };

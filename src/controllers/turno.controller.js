const turnoService = require('../services/turno.service');
const { idDe } = require('../utils/http');

/** @param {import('express').Request} req @param {import('express').Response} res */
async function listar(req, res) {
  res.json(await turnoService.listar());
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function crear(req, res) {
  res.status(201).json(await turnoService.crear(req.body));
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function actualizar(req, res) {
  res.json(await turnoService.actualizar(idDe(req), req.body));
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function eliminar(req, res) {
  res.json(await turnoService.eliminar(idDe(req)));
}

module.exports = { listar, crear, actualizar, eliminar };

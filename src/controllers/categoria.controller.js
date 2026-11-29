const categoriaService = require('../services/categoria.service');
const { idDe } = require('../utils/http');

/** @param {import('express').Request} req @param {import('express').Response} res */
async function listar(req, res) {
  res.json(await categoriaService.listar());
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function obtener(req, res) {
  res.json(await categoriaService.obtener(idDe(req)));
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function crear(req, res) {
  res.status(201).json(await categoriaService.crear(req.body));
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function actualizar(req, res) {
  res.json(await categoriaService.actualizar(idDe(req), req.body));
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function eliminar(req, res) {
  res.json(await categoriaService.eliminar(idDe(req)));
}

module.exports = { listar, obtener, crear, actualizar, eliminar };

const productoService = require('../services/producto.service');
const { idDe } = require('../utils/http');

/** @param {import('express').Request} req @param {import('express').Response} res */
async function listar(req, res) {
  res.json(await productoService.listar());
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function obtener(req, res) {
  res.json(await productoService.obtener(idDe(req)));
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function crear(req, res) {
  res.status(201).json(await productoService.crear(req.body));
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function actualizar(req, res) {
  res.json(await productoService.actualizar(idDe(req), req.body));
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function eliminar(req, res) {
  res.json(await productoService.eliminar(idDe(req)));
}

module.exports = { listar, obtener, crear, actualizar, eliminar };

const pedidoService = require('../services/pedido.service');
const { idDe } = require('../utils/http');

/** @param {import('express').Request} req @param {import('express').Response} res */
async function listar(req, res) {
  res.json(await pedidoService.listar(req.usuario));
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function obtener(req, res) {
  res.json(await pedidoService.obtener(req.usuario, idDe(req)));
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function crear(req, res) {
  res.status(201).json(await pedidoService.crear(req.usuario, req.body));
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function cambiarEstado(req, res) {
  res.json(await pedidoService.cambiarEstado(req.usuario, idDe(req), req.body.estado));
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function eliminar(req, res) {
  res.json(await pedidoService.eliminar(req.usuario, idDe(req)));
}

module.exports = { listar, obtener, crear, cambiarEstado, eliminar };

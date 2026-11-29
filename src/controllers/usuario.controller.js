const usuarioService = require('../services/usuario.service');
const { idDe } = require('../utils/http');

/** @param {import('express').Request} req @param {import('express').Response} res */
async function listar(req, res) {
  res.json(await usuarioService.listar());
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function obtener(req, res) {
  res.json(await usuarioService.obtener(idDe(req)));
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function crear(req, res) {
  res.status(201).json(await usuarioService.crear(req.body));
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function actualizar(req, res) {
  res.json(await usuarioService.actualizar(idDe(req), req.body));
}

/** @param {import('express').Request} req @param {import('express').Response} res */
async function eliminar(req, res) {
  res.json(await usuarioService.eliminar(idDe(req), req.usuario.id_usuario));
}

module.exports = { listar, obtener, crear, actualizar, eliminar };

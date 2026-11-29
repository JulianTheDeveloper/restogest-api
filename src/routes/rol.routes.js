const express = require('express');
const { asyncHandler } = require('../utils/async-handler');
const rolController = require('../controllers/rol.controller');

const router = express.Router();

router.get('/', asyncHandler(rolController.listar));

module.exports = router;

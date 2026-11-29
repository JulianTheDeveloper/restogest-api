const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const usuarioRepo = require('../repositories/usuario.repository');
const AppError = require('../utils/app-error');
const { codigoDeRol, nombreDeRol } = require('../constants/roles');
const { nombreCompleto } = require('../utils/presentar');

/**
 * Hash real de una clave de relleno. Sirve para que un correo inexistente
 * tarde lo mismo que una contraseña incorrecta.
 */
const HASH_DE_RELLENO = '$2b$10$kxfiR/RvBdiyv3gVtYCaC.WX/ktU9XdjHeJkqqfmWiXKJ/A0zqe3K';

/**
 * Comprueba correo y contraseña con bcrypt y firma un JWT.
 * El rol del token sale de la base, no del formulario.
 * @param {{ correo: string, clave: string, rol?: string }} datos
 */
async function login(datos) {
  const correo = String(datos.correo || '')
    .trim()
    .toLowerCase();
  const clave = String(datos.clave || '');
  if (!correo) throw new AppError('Este campo es obligatorio', 400, { campo: 'correo' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    throw new AppError('Ingresa un correo válido', 400, { campo: 'correo' });
  }
  if (!clave) throw new AppError('Este campo es obligatorio', 400, { campo: 'clave' });

  const usuario = await usuarioRepo.buscarPorCorreo(correo);
  const coincide = await bcrypt.compare(clave, usuario ? usuario.contrasena : HASH_DE_RELLENO);
  if (!usuario || !coincide) {
    throw new AppError('Correo o contraseña incorrectos', 401, { campo: 'clave' });
  }
  if (usuario.estado !== 'activo') {
    throw new AppError('Este usuario está inactivo', 403, { campo: 'correo' });
  }

  if (datos.rol) {
    const codigo = codigoDeRol(datos.rol);
    if (!codigo || codigo !== usuario.rol_codigo) {
      throw new AppError('El rol seleccionado no corresponde a este usuario', 403, { campo: 'rol' });
    }
  }

  const secreto = process.env.JWT_SECRET;
  if (!secreto) throw new AppError('Falta la configuración JWT_SECRET', 500);

  const nombre = nombreCompleto(usuario);
  const token = jwt.sign(
    {
      id_usuario: usuario.id_usuario,
      correo: usuario.correo,
      rol: usuario.rol_codigo,
      nombre
    },
    secreto,
    { expiresIn: process.env.JWT_EXPIRES || '8h' }
  );

  return {
    token,
    usuario: {
      id_usuario: usuario.id_usuario,
      correo: usuario.correo,
      nombre,
      rol: usuario.rol_codigo,
      rolNombre: usuario.rol_nombre || nombreDeRol(usuario.rol_codigo),
      estado: usuario.estado
    }
  };
}

module.exports = { login };

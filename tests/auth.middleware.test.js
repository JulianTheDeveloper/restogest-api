const jwt = require('jsonwebtoken');
const { autenticar, permitirRoles } = require('../src/middlewares/auth.middleware');

function peticion(token) {
  return {
    headers: token ? { authorization: `Bearer ${token}` } : {}
  };
}

describe('autenticar', () => {
  test('responde 401 si no hay token', () => {
    const next = jest.fn();
    autenticar(peticion(), {}, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ status: 401 }));
  });

  test('responde 401 si el token no es válido', () => {
    const next = jest.fn();
    autenticar(peticion('esto-no-es-un-jwt'), {}, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ status: 401, message: 'Token inválido o expirado' }));
  });

  test('deja el usuario en la petición cuando el token es válido', () => {
    const token = jwt.sign(
      { id_usuario: 2, rol: 'mesero', correo: 'mesero@restogest.com', nombre: 'Camilo Rojas' },
      process.env.JWT_SECRET
    );
    const req = peticion(token);
    const next = jest.fn();
    autenticar(req, {}, next);
    expect(next).toHaveBeenCalledWith();
    expect(req.usuario.rol).toBe('mesero');
    expect(req.usuario.id_usuario).toBe(2);
  });
});

describe('permitirRoles', () => {
  test('deja pasar al rol autorizado', () => {
    const next = jest.fn();
    permitirRoles('admin', 'cajero')({ usuario: { rol: 'cajero' } }, {}, next);
    expect(next).toHaveBeenCalledWith();
  });

  test('responde 403 si el rol no está autorizado', () => {
    const next = jest.fn();
    permitirRoles('admin')({ usuario: { rol: 'mesero' } }, {}, next);
    const error = next.mock.calls[0][0];
    expect(error.status).toBe(403);
  });

  test('responde 401 si no hay usuario autenticado', () => {
    const next = jest.fn();
    permitirRoles('admin')({}, {}, next);
    expect(next.mock.calls[0][0].status).toBe(401);
  });
});

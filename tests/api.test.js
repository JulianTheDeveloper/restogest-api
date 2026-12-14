const request = require('supertest');
const bcrypt = require('bcryptjs');
const { tokenDe } = require('./helpers/token');

jest.mock('../src/repositories/usuario.repository', () => ({
  buscarPorCorreo: jest.fn()
}));

jest.mock('../src/repositories/producto.repository', () => ({
  listar: jest.fn()
}));

const usuarioRepo = require('../src/repositories/usuario.repository');
const productoRepo = require('../src/repositories/producto.repository');
const app = require('../src/app');

const usuarioAdmin = {
  id_usuario: 1,
  nombres: 'Laura',
  apellidos: 'Gómez',
  correo: 'admin@restogest.com',
  contrasena: '',
  estado: 'activo',
  rol_codigo: 'admin',
  rol_nombre: 'Administrador'
};

beforeAll(async () => {
  usuarioAdmin.contrasena = await bcrypt.hash('clave-de-prueba', 4);
});

describe('POST /api/auth/login', () => {
  test('devuelve un token cuando el correo y la contraseña son correctos', async () => {
    usuarioRepo.buscarPorCorreo.mockResolvedValue(usuarioAdmin);

    const respuesta = await request(app).post('/api/auth/login').send({
      correo: 'admin@restogest.com',
      clave: 'clave-de-prueba'
    });

    expect(respuesta.status).toBe(200);
    expect(typeof respuesta.body.token).toBe('string');
    expect(respuesta.body.usuario.rol).toBe('admin');
    expect(respuesta.body.usuario.rolNombre).toBe('Administrador');
    expect(respuesta.body.usuario.contrasena).toBeUndefined();
  });

  test('ignora un rol enviado y usa el de la cuenta', async () => {
    usuarioRepo.buscarPorCorreo.mockResolvedValue(usuarioAdmin);

    const respuesta = await request(app).post('/api/auth/login').send({
      correo: 'admin@restogest.com',
      clave: 'clave-de-prueba',
      rol: 'Cocina'
    });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.usuario.rol).toBe('admin');
    expect(respuesta.body.usuario.rolNombre).toBe('Administrador');
  });

  test('responde 401 si la contraseña no coincide', async () => {
    usuarioRepo.buscarPorCorreo.mockResolvedValue(usuarioAdmin);

    const respuesta = await request(app).post('/api/auth/login').send({
      correo: 'admin@restogest.com',
      clave: 'incorrecta'
    });

    expect(respuesta.status).toBe(401);
    expect(respuesta.body.error).toMatch(/contraseña/i);
  });

  test('responde 403 si la cuenta está inactiva', async () => {
    usuarioRepo.buscarPorCorreo.mockResolvedValue({ ...usuarioAdmin, estado: 'inactivo' });

    const respuesta = await request(app).post('/api/auth/login').send({
      correo: 'admin@restogest.com',
      clave: 'clave-de-prueba'
    });

    expect(respuesta.status).toBe(403);
    expect(respuesta.body.error).toMatch(/inactivo/i);
  });

  test('responde 401 si el correo no existe', async () => {
    usuarioRepo.buscarPorCorreo.mockResolvedValue(null);

    const respuesta = await request(app).post('/api/auth/login').send({
      correo: 'nadie@restogest.com',
      clave: 'clave-de-prueba'
    });

    expect(respuesta.status).toBe(401);
  });
});

describe('GET /api/productos', () => {
  test('lista los productos cuando hay token', async () => {
    productoRepo.listar.mockResolvedValue([
      {
        id_producto: 1,
        id_categoria: 1,
        nombre: 'Ajiaco santafereño',
        descripcion: 'Sopa de papa criolla',
        precio: 28000,
        disponible: 1,
        imagen: '🍲',
        categoria: 'Platos fuertes'
      }
    ]);

    const respuesta = await request(app)
      .get('/api/productos')
      .set('Authorization', `Bearer ${tokenDe('mesero')}`);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toHaveLength(1);
    expect(respuesta.body[0].nombre).toBe('Ajiaco santafereño');
    expect(respuesta.body[0].precio).toBe(28000);
    expect(respuesta.body[0].disponible).toBe(true);
  });

  test('responde 401 si no se envía token', async () => {
    const respuesta = await request(app).get('/api/productos');
    expect(respuesta.status).toBe(401);
    expect(respuesta.body.error).toBe('No autenticado');
  });
});

describe('autorización por rol', () => {
  test('un mesero recibe 403 al crear un producto', async () => {
    const respuesta = await request(app)
      .post('/api/productos')
      .set('Authorization', `Bearer ${tokenDe('mesero', { id_usuario: 2 })}`)
      .send({ nombre: 'Arepa', precio: 8000, id_categoria: 1 });

    expect(respuesta.status).toBe(403);
  });

  test('cocina recibe 403 al registrar un pago', async () => {
    const respuesta = await request(app)
      .post('/api/pagos')
      .set('Authorization', `Bearer ${tokenDe('cocina', { id_usuario: 3 })}`)
      .send({ id_pedido: 1, metodo: 'efectivo', monto: 10000 });

    expect(respuesta.status).toBe(403);
  });
});

describe('GET /api/pagos (DEF-04)', () => {
  const pagoRepo = require('../src/repositories/pago.repository');
  const fila = {
    id_pago: 1,
    id_pedido: 2,
    numero_mesa: 3,
    metodo: 'efectivo',
    monto: 45000,
    total: 45000,
    fecha: '2026-01-01 12:00:00'
  };

  beforeEach(() => {
    jest.spyOn(pagoRepo, 'listar').mockResolvedValue([fila]);
  });

  test.each(['admin', 'cajero'])('el rol %s puede listar los pagos', async (rol) => {
    const respuesta = await request(app)
      .get('/api/pagos')
      .set('Authorization', `Bearer ${tokenDe(rol)}`);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toHaveLength(1);
    expect(respuesta.body[0].monto).toBe(45000);
  });

  test.each(['mesero', 'cocina'])('el rol %s recibe 403 y no se consulta la base', async (rol) => {
    const respuesta = await request(app)
      .get('/api/pagos')
      .set('Authorization', `Bearer ${tokenDe(rol)}`);

    expect(respuesta.status).toBe(403);
    expect(respuesta.body.error).toBe('No tienes permiso para esta acción');
    expect(pagoRepo.listar).not.toHaveBeenCalled();
  });

  test('responde 401 si no se envía token', async () => {
    const respuesta = await request(app).get('/api/pagos');
    expect(respuesta.status).toBe(401);
  });
});

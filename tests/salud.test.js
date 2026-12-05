const request = require('supertest');

jest.mock('../src/config/db', () => ({
  precalentar: jest.fn(),
  getPool: jest.fn(),
  query: jest.fn(),
  withTransaction: jest.fn()
}));

const db = require('../src/config/db');
const app = require('../src/app');

describe('GET /api/salud/base', () => {
  test('responde 200 con el tiempo de la primera consulta', async () => {
    db.precalentar.mockResolvedValue(42);

    const respuesta = await request(app).get('/api/salud/base');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({
      ok: true,
      servicio: 'restogest',
      base: 'conectada',
      primera_consulta_ms: 42
    });
  });

  test('responde 500 sin filtrar el mensaje de la base si no conecta', async () => {
    db.precalentar.mockRejectedValue(new Error('connect ETIMEDOUT 10.0.0.1:4000'));
    jest.spyOn(console, 'error').mockImplementation(() => {});

    const respuesta = await request(app).get('/api/salud/base');

    expect(respuesta.status).toBe(500);
    expect(respuesta.body.error).toBe('Error interno del servidor');
  });

  test('/api/salud sigue sin tocar la base', async () => {
    const respuesta = await request(app).get('/api/salud');
    expect(respuesta.status).toBe(200);
    expect(db.precalentar).not.toHaveBeenCalled();
  });
});

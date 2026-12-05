jest.mock('mysql2/promise', () => ({ createPool: jest.fn() }));

describe('precalentar (DEF-05)', () => {
  let mysql;
  let consulta;
  let db;

  beforeEach(() => {
    jest.resetModules();
    mysql = require('mysql2/promise');
    consulta = jest.fn();
    mysql.createPool.mockReturnValue({ query: consulta });
    db = require('../src/config/db');
  });

  test('abre una sola conexión aunque se pida varias veces', async () => {
    consulta.mockResolvedValue([[{ 1: 1 }]]);

    const [a, b] = await Promise.all([db.precalentar(), db.precalentar()]);
    await db.precalentar();

    expect(consulta).toHaveBeenCalledTimes(1);
    expect(consulta).toHaveBeenCalledWith('SELECT 1');
    expect(typeof a).toBe('number');
    expect(b).toBe(a);
    expect(mysql.createPool).toHaveBeenCalledTimes(1);
  });

  test('si falla, el siguiente intento vuelve a probar', async () => {
    consulta.mockRejectedValueOnce(new Error('sin red')).mockResolvedValueOnce([[{ 1: 1 }]]);

    await expect(db.precalentar()).rejects.toThrow('sin red');
    await expect(db.precalentar()).resolves.toEqual(expect.any(Number));
    expect(consulta).toHaveBeenCalledTimes(2);
  });

  test('el pool lleva la conexión viva y un tope de espera', () => {
    db.getPool();
    const config = mysql.createPool.mock.calls[0][0];
    expect(config.enableKeepAlive).toBe(true);
    expect(config.connectTimeout).toBe(10000);
    expect(config.connectionLimit).toBe(5);
  });
});

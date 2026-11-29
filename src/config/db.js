/**
 * Pool de MySQL como singleton. No abre conexiones al cargar el módulo:
 * la primera consulta crea el pool y mysql2 pide las conexiones.
 */
const mysql = require('mysql2/promise');
require('dotenv').config();

/** @type {import('mysql2/promise').Pool|null} */
let pool = null;

function configuracion() {
  return {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'restogest',
    waitForConnections: true,
    connectionLimit: 10,
    decimalNumbers: true,
    dateStrings: true
  };
}

/**
 * @returns {import('mysql2/promise').Pool}
 */
function getPool() {
  if (!pool) pool = mysql.createPool(configuracion());
  return pool;
}

/**
 * Consulta parametrizada. `params` siempre viaja aparte del SQL.
 * @param {string} sql
 * @param {any[]} [params]
 * @param {import('mysql2/promise').PoolConnection} [conexion]
 */
async function query(sql, params = [], conexion) {
  const ejecutor = conexion || getPool();
  const [resultado] = await ejecutor.query(sql, params);
  return resultado;
}

/**
 * Ejecuta `trabajo` dentro de una transacción y hace rollback si falla.
 * @template T
 * @param {(ctx: { query: (sql: string, params?: any[]) => Promise<any> }) => Promise<T>} trabajo
 * @returns {Promise<T>}
 */
async function withTransaction(trabajo) {
  const conexion = await getPool().getConnection();
  try {
    await conexion.beginTransaction();
    const resultado = await trabajo({
      query: (sql, params = []) => query(sql, params, conexion)
    });
    await conexion.commit();
    return resultado;
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}

module.exports = { getPool, query, withTransaction };

const db = require('../config/db');
const productoRepo = require('../repositories/producto.repository');
const categoriaRepo = require('../repositories/categoria.repository');
const inventarioRepo = require('../repositories/inventario.repository');
const AppError = require('../utils/app-error');

/**
 * @param {object} fila
 */
function presentar(fila) {
  if (!fila) return null;
  return {
    id_producto: fila.id_producto,
    id_categoria: fila.id_categoria,
    nombre: fila.nombre,
    descripcion: fila.descripcion,
    precio: Number(fila.precio),
    disponible: Boolean(fila.disponible),
    imagen: fila.imagen || '🍽️',
    categoria: fila.categoria || null
  };
}

async function listar() {
  const filas = await productoRepo.listar();
  return filas.map(presentar);
}

async function obtener(id) {
  const fila = await productoRepo.buscarPorId(id);
  if (!fila) throw new AppError('Producto no encontrado', 404);
  return presentar(fila);
}

/**
 * @param {object} datos
 * @param {number|null} idExcluir
 */
async function validar(datos, idExcluir) {
  if (!datos.nombre) {
    throw new AppError('El nombre es obligatorio', 400, { campo: 'nombre' });
  }
  if (!(Number(datos.precio) > 0)) {
    throw new AppError('El precio debe ser mayor que 0', 400, { campo: 'precio' });
  }
  const categoria = await categoriaRepo.buscarPorId(datos.id_categoria);
  if (!categoria) {
    throw new AppError('La categoría no existe', 400, {
      campo: 'categoria_id',
      detalles: { categoria_id: 'La categoría no existe' }
    });
  }
  const repetido = await productoRepo.buscarPorNombre(datos.nombre, idExcluir);
  if (repetido) {
    throw new AppError('Ya existe un producto con ese nombre', 409, {
      campo: 'nombre',
      detalles: { nombre: 'Ya existe un producto con ese nombre' }
    });
  }
}

function aDatos(datos, anterior = {}) {
  const previo =
    typeof anterior === 'object' && anterior ? anterior : { disponible: Boolean(anterior) };
  return {
    idCategoria: datos.id_categoria,
    nombre: datos.nombre,
    descripcion: datos.descripcion || null,
    precio: Number(datos.precio),
    disponible: datos.disponible === undefined ? Boolean(previo.disponible) : Boolean(datos.disponible),
    imagen: datos.imagen || previo.imagen || '🍽️'
  };
}

/** @param {object} datos */
async function crear(datos) {
  await validar(datos, null);
  const id = await db.withTransaction(async ({ query }) => {
    const nuevoId = await productoRepo.insertar(aDatos(datos, true), query);
    await inventarioRepo.insertar({ idProducto: nuevoId, stock: 0, stockMinimo: 5 }, query);
    return nuevoId;
  });
  return { mensaje: 'Producto creado', id_producto: id, producto: await obtener(id) };
}

/** @param {number} id @param {object} datos */
async function actualizar(id, datos) {
  const actual = await obtener(id);
  await validar(datos, id);
  await productoRepo.actualizar(id, aDatos(datos, actual));
  return { mensaje: 'Producto actualizado', producto: await obtener(id) };
}

/** @param {number} id */
async function eliminar(id) {
  await obtener(id);
  const usos = await productoRepo.contarEnPedidos(id);
  if (usos > 0) {
    throw new AppError('No se puede eliminar: el producto está en pedidos registrados', 409);
  }
  await db.withTransaction(async ({ query }) => {
    await inventarioRepo.eliminarPorProducto(id, query);
    await productoRepo.eliminar(id, query);
  });
  return { mensaje: 'Producto eliminado' };
}

module.exports = { listar, obtener, crear, actualizar, eliminar, presentar };

const db = require('../config/db');
const pedidoRepo = require('../repositories/pedido.repository');
const productoRepo = require('../repositories/producto.repository');
const AppError = require('../utils/app-error');
const { fechaIso } = require('../utils/presentar');
const { calcularTotal, transicionPermitida } = require('./reglas-pedido.service');

/**
 * @param {object} fila
 */
function presentarDetalle(fila) {
  return {
    id_detalle: fila.id_detalle,
    id_pedido: fila.id_pedido,
    id_producto: fila.id_producto,
    nombre: fila.nombre,
    imagen: fila.imagen || '🍽️',
    cantidad: Number(fila.cantidad),
    precio_unitario: Number(fila.precio_unitario),
    subtotal: Number(fila.subtotal)
  };
}

/**
 * @param {object} fila
 * @param {object[]} [detalle]
 */
function presentar(fila, detalle) {
  return {
    id_pedido: fila.id_pedido,
    id_usuario: fila.id_usuario,
    numero_mesa: fila.numero_mesa,
    fecha: fechaIso(fila.fecha),
    estado: fila.estado,
    total: Number(fila.total),
    mesero_nombre: fila.mesero_nombre,
    detalle: detalle || []
  };
}

/**
 * @param {object[]} pedidos
 */
async function conDetalle(pedidos) {
  const detalles = await pedidoRepo.detallesDe(pedidos.map((pedido) => pedido.id_pedido));
  const porPedido = new Map();
  detalles.forEach((fila) => {
    const lista = porPedido.get(fila.id_pedido) || [];
    lista.push(presentarDetalle(fila));
    porPedido.set(fila.id_pedido, lista);
  });
  return pedidos.map((pedido) => presentar(pedido, porPedido.get(pedido.id_pedido) || []));
}

/**
 * El mesero solo ve sus pedidos. Cocina, caja y admin ven el salón completo.
 * @param {{ id_usuario: number, rol: string }} usuario
 */
async function listar(usuario) {
  const soloMesero = usuario.rol === 'mesero' ? usuario.id_usuario : null;
  const pedidos = await pedidoRepo.listar(soloMesero);
  return conDetalle(pedidos);
}

/**
 * @param {{ id_usuario: number, rol: string }} usuario
 * @param {number} id
 */
async function obtener(usuario, id) {
  const pedido = await pedidoRepo.buscarPorId(id);
  if (!pedido) throw new AppError('Pedido no encontrado', 404);
  if (usuario.rol === 'mesero' && pedido.id_usuario !== usuario.id_usuario) {
    throw new AppError('No tienes permiso para ver este pedido', 403);
  }
  const [presentado] = await conDetalle([pedido]);
  return presentado;
}

/**
 * El mesero que toma el pedido sale del token, no del cuerpo.
 * @param {{ id_usuario: number }} usuario
 * @param {{ numero_mesa: number, items: { id_producto: number, cantidad: number }[] }} datos
 */
async function crear(usuario, datos) {
  const items = datos.items;
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError('Agrega al menos un producto', 400);
  }
  const numeroMesa = Number(datos.numero_mesa);
  if (!Number.isInteger(numeroMesa) || numeroMesa < 1 || numeroMesa > 99) {
    throw new AppError('La mesa no es válida', 400, { campo: 'mesa' });
  }

  return db.withTransaction(async ({ query }) => {
    const lineas = [];
    for (const item of items) {
      const idProducto = Number(item.id_producto);
      const producto = await productoRepo.buscarPorId(idProducto, query);
      if (!producto || !producto.disponible) {
        throw new AppError('Hay un producto que ya no está disponible', 400);
      }
      lineas.push({
        id_producto: producto.id_producto,
        cantidad: Number(item.cantidad),
        precio: Number(producto.precio)
      });
    }
    const total = calcularTotal(lineas);
    const idPedido = await pedidoRepo.insertar(
      { idUsuario: usuario.id_usuario, numeroMesa, total },
      query
    );
    await pedidoRepo.insertarDetalles(idPedido, lineas, query);
    return { mensaje: 'Pedido creado', id_pedido: idPedido, total };
  });
}

/**
 * Cocina avanza a preparación o servido. El estado pagado solo entra por caja.
 * @param {{ id_usuario: number, rol: string }} usuario
 * @param {number} id
 * @param {string} estadoNuevo
 */
async function cambiarEstado(usuario, id, estadoNuevo) {
  if (estadoNuevo === 'pagado') {
    throw new AppError('El estado pagado se registra desde el módulo de pagos', 400);
  }
  const pedido = await pedidoRepo.buscarPorId(id);
  if (!pedido) throw new AppError('Pedido no encontrado', 404);
  transicionPermitida(pedido.estado, estadoNuevo, usuario.rol);
  if (
    usuario.rol === 'mesero' &&
    estadoNuevo === 'cancelado' &&
    pedido.id_usuario !== usuario.id_usuario
  ) {
    throw new AppError('Solo puedes cancelar tus propios pedidos', 403);
  }
  await pedidoRepo.actualizarEstado(id, estadoNuevo);
  return { mensaje: 'Estado actualizado', id_pedido: id, estado: estadoNuevo };
}

/**
 * @param {{ rol: string }} usuario
 * @param {number} id
 */
async function eliminar(usuario, id) {
  if (usuario.rol !== 'admin') {
    throw new AppError('No tienes permiso para esta acción', 403);
  }
  const pedido = await pedidoRepo.buscarPorId(id);
  if (!pedido) throw new AppError('Pedido no encontrado', 404);
  const pagos = await pedidoRepo.contarPagos(id);
  if (pagos > 0) {
    throw new AppError('No se puede eliminar un pedido que ya tiene pago', 409);
  }
  await db.withTransaction(async ({ query }) => {
    await pedidoRepo.eliminarDetalles(id, query);
    await pedidoRepo.eliminar(id, query);
  });
  return { mensaje: 'Pedido eliminado' };
}

module.exports = { listar, obtener, crear, cambiarEstado, eliminar };

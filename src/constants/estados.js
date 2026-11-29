const ESTADOS_PEDIDO = ['pendiente', 'en_preparacion', 'servido', 'pagado', 'cancelado'];

/** Un pedido solo avanza un paso. Cancelar es posible antes de servirlo. */
const TRANSICIONES = {
  pendiente: ['en_preparacion', 'cancelado'],
  en_preparacion: ['servido', 'cancelado'],
  servido: ['pagado'],
  pagado: [],
  cancelado: []
};

/** Quién puede dejar el pedido en cada estado nuevo. */
const ROLES_PARA_ESTADO = {
  en_preparacion: ['cocina', 'admin'],
  servido: ['cocina', 'admin'],
  cancelado: ['mesero', 'admin'],
  pagado: ['cajero', 'admin']
};

const METODOS_PAGO = ['efectivo', 'tarjeta', 'transferencia'];

module.exports = { ESTADOS_PEDIDO, TRANSICIONES, ROLES_PARA_ESTADO, METODOS_PAGO };

/**
 * Respaldo opcional. Las pantallas ya no cargan este archivo:
 * leen y escriben por js/api.js. Se deja por si hay que demostrar
 * la interfaz sin el servidor.
 *
 * Datos de ejemplo de un restaurante colombiano.
 * La semilla se guarda en localStorage para que pedidos, pagos y CRUD
 * se conserven al pasar de una pantalla a otra, sin backend.
 */
/**
 * Copia compartida entre pantallas. En doble clic (file://) cada HTML
 * tiene su propio localStorage; window.name sí viaja con la pestaña.
 */
const Almacen = (() => {
  const PREFIJO = 'restogest::';

  function leerBolsa() {
    if (typeof window.name !== 'string' || !window.name.startsWith(PREFIJO)) return {};
    try {
      const bolsa = JSON.parse(window.name.slice(PREFIJO.length));
      return bolsa && typeof bolsa === 'object' ? bolsa : {};
    } catch (error) {
      return {};
    }
  }

  function escribirBolsa(bolsa) {
    window.name = PREFIJO + JSON.stringify(bolsa);
  }

  function obtener(clave) {
    const bolsa = leerBolsa();
    if (Object.prototype.hasOwnProperty.call(bolsa, clave)) return bolsa[clave];
    let valor = null;
    try {
      valor = localStorage.getItem(clave);
    } catch (error) {
      valor = null;
    }
    if (valor !== null) {
      bolsa[clave] = valor;
      escribirBolsa(bolsa);
    }
    return valor;
  }

  function guardar(clave, valor) {
    const bolsa = leerBolsa();
    bolsa[clave] = valor;
    escribirBolsa(bolsa);
    try {
      localStorage.setItem(clave, valor);
    } catch (error) {
      /* La bolsa de la pestaña sigue siendo la copia que ven las demás pantallas. */
    }
  }

  function borrar(clave) {
    const bolsa = leerBolsa();
    delete bolsa[clave];
    escribirBolsa(bolsa);
    try {
      localStorage.removeItem(clave);
    } catch (error) {
      /* No hay almacenamiento local que limpiar. */
    }
  }

  return { obtener, guardar, borrar };
})();

const Datos = (() => {
  const CLAVE = 'restogest-datos';

  function fechaLocal(diasAtras) {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() - diasAtras);
    const dos = (numero) => String(numero).padStart(2, '0');
    return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
  }

  function isoEn(diasAtras, hora, minuto) {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() - diasAtras);
    fecha.setHours(hora, minuto, 0, 0);
    return fecha.toISOString();
  }

  function semilla() {
    const hoy = fechaLocal(0);
    const ayer = fechaLocal(1);

    return {
      roles: [
        { id: 1, nombre: 'Administrador' },
        { id: 2, nombre: 'Mesero' },
        { id: 3, nombre: 'Cocina' },
        { id: 4, nombre: 'Cajero' }
      ],
      categorias: [
        { id: 1, nombre: 'Platos fuertes', descripcion: 'Platos principales de la carta colombiana.' },
        { id: 2, nombre: 'Entradas', descripcion: 'Porciones para picar y acompañar.' },
        { id: 3, nombre: 'Bebidas', descripcion: 'Jugos naturales, gaseosas y limonadas.' },
        { id: 4, nombre: 'Postres', descripcion: 'Dulces de la casa.' }
      ],
      usuarios: [
        { id: 1, nombre: 'Laura Gómez', correo: 'admin@restogest.com', telefono: '3001112233', rol_id: 1, estado: 'activo', clave: '123456' },
        { id: 2, nombre: 'Camilo Rojas', correo: 'mesero@restogest.com', telefono: '3012223344', rol_id: 2, estado: 'activo', clave: '123456' },
        { id: 3, nombre: 'Andrea Ruiz', correo: 'cocina@restogest.com', telefono: '3023334455', rol_id: 3, estado: 'activo', clave: '123456' },
        { id: 4, nombre: 'Julián Pérez', correo: 'cajero@restogest.com', telefono: '3034445566', rol_id: 4, estado: 'activo', clave: '123456' },
        { id: 5, nombre: 'Valentina Díaz', correo: 'valentina@restogest.com', telefono: '3045556677', rol_id: 2, estado: 'inactivo', clave: '123456' }
      ],
      productos: [
        { id: 1, nombre: 'Bandeja paisa', descripcion: 'Frijoles, arroz, carne molida, chicharrón, huevo, aguacate y arepa.', categoria_id: 1, precio: 32000, imagen: '🍛', disponible: true },
        { id: 2, nombre: 'Ajiaco santafereño', descripcion: 'Sopa de papa criolla, pollo, guascas y alcaparras con arroz.', categoria_id: 1, precio: 28000, imagen: '🍲', disponible: true },
        { id: 3, nombre: 'Churrasco', descripcion: 'Corte de res a la parrilla con papas y ensalada.', categoria_id: 1, precio: 42000, imagen: '🥩', disponible: true },
        { id: 4, nombre: 'Sancocho de gallina', descripcion: 'Caldo espeso de gallina, yuca, plátano y mazorca.', categoria_id: 1, precio: 26000, imagen: '🍗', disponible: true },
        { id: 5, nombre: 'Empanadas vallecaucanas', descripcion: 'Tres empanadas de pipián con ají.', categoria_id: 2, precio: 9000, imagen: '🥟', disponible: true },
        { id: 6, nombre: 'Patacones con hogao', descripcion: 'Plátano verde aplastado y frito, con hogao de la casa.', categoria_id: 2, precio: 12000, imagen: '🍌', disponible: true },
        { id: 7, nombre: 'Arepa de chócolo', descripcion: 'Arepa dulce de maíz tierno con queso.', categoria_id: 2, precio: 8000, imagen: '🌽', disponible: true },
        { id: 8, nombre: 'Jugo de lulo', descripcion: 'Jugo natural de lulo en agua, vaso de 16 onzas.', categoria_id: 3, precio: 7000, imagen: '🧃', disponible: true },
        { id: 9, nombre: 'Jugo de maracuyá', descripcion: 'Jugo natural de maracuyá en agua, vaso de 16 onzas.', categoria_id: 3, precio: 7000, imagen: '🥤', disponible: true },
        { id: 10, nombre: 'Gaseosa Colombiana', descripcion: 'Botella de 400 ml bien fría.', categoria_id: 3, precio: 4500, imagen: '🥤', disponible: true },
        { id: 11, nombre: 'Limonada de coco', descripcion: 'Limonada de coco recién batida.', categoria_id: 3, precio: 9000, imagen: '🥥', disponible: true },
        { id: 12, nombre: 'Postre de tres leches', descripcion: 'Bizcocho húmedo de tres leches con canela.', categoria_id: 4, precio: 11000, imagen: '🍰', disponible: true },
        { id: 13, nombre: 'Arroz con leche', descripcion: 'Arroz con leche, pasas y canela en rama.', categoria_id: 4, precio: 8000, imagen: '🍮', disponible: true },
        { id: 14, nombre: 'Brownie con helado', descripcion: 'Brownie tibio con una bola de helado de vainilla.', categoria_id: 4, precio: 13000, imagen: '🍫', disponible: false }
      ],
      inventario: [
        { id: 1, producto_id: 1, stock: 18, stock_minimo: 6 },
        { id: 2, producto_id: 2, stock: 15, stock_minimo: 6 },
        { id: 3, producto_id: 3, stock: 10, stock_minimo: 4 },
        { id: 4, producto_id: 4, stock: 12, stock_minimo: 5 },
        { id: 5, producto_id: 5, stock: 30, stock_minimo: 10 },
        { id: 6, producto_id: 6, stock: 14, stock_minimo: 6 },
        { id: 7, producto_id: 7, stock: 2, stock_minimo: 8 },
        { id: 8, producto_id: 8, stock: 22, stock_minimo: 8 },
        { id: 9, producto_id: 9, stock: 16, stock_minimo: 8 },
        { id: 10, producto_id: 10, stock: 4, stock_minimo: 12 },
        { id: 11, producto_id: 11, stock: 20, stock_minimo: 8 },
        { id: 12, producto_id: 12, stock: 9, stock_minimo: 4 },
        { id: 13, producto_id: 13, stock: 11, stock_minimo: 4 },
        { id: 14, producto_id: 14, stock: 7, stock_minimo: 3 }
      ],
      turnos: [
        { id: 1, usuario_id: 1, fecha: hoy, hora_inicio: '08:00', hora_fin: '17:00' },
        { id: 2, usuario_id: 2, fecha: hoy, hora_inicio: '08:00', hora_fin: '16:00' },
        { id: 3, usuario_id: 3, fecha: hoy, hora_inicio: '10:00', hora_fin: '18:00' },
        { id: 4, usuario_id: 4, fecha: hoy, hora_inicio: '14:00', hora_fin: '22:00' },
        { id: 5, usuario_id: 2, fecha: ayer, hora_inicio: '16:00', hora_fin: '22:00' },
        { id: 6, usuario_id: 3, fecha: ayer, hora_inicio: '10:00', hora_fin: '18:00' }
      ],
      pedidos: [
        { id: 1, usuario_id: 2, mesa: 3, fecha: isoEn(0, 12, 15), estado: 'pagado', total: 46000 },
        { id: 2, usuario_id: 2, mesa: 5, fecha: isoEn(0, 13, 5), estado: 'pendiente', total: 74000 },
        { id: 3, usuario_id: 2, mesa: 1, fecha: isoEn(0, 13, 20), estado: 'en preparación', total: 63000 },
        { id: 4, usuario_id: 2, mesa: 8, fecha: isoEn(0, 13, 40), estado: 'servido', total: 40000 },
        { id: 5, usuario_id: 2, mesa: 2, fecha: isoEn(1, 19, 10), estado: 'cancelado', total: 26000 },
        { id: 6, usuario_id: 2, mesa: 4, fecha: isoEn(1, 13, 0), estado: 'pagado', total: 73000 },
        { id: 7, usuario_id: 2, mesa: 6, fecha: isoEn(0, 14, 5), estado: 'servido', total: 30000 }
      ],
      detalle_pedido: [
        { id: 1, pedido_id: 1, producto_id: 1, cantidad: 1, precio_unitario: 32000, subtotal: 32000 },
        { id: 2, pedido_id: 1, producto_id: 8, cantidad: 2, precio_unitario: 7000, subtotal: 14000 },
        { id: 3, pedido_id: 2, producto_id: 2, cantidad: 2, precio_unitario: 28000, subtotal: 56000 },
        { id: 4, pedido_id: 2, producto_id: 11, cantidad: 2, precio_unitario: 9000, subtotal: 18000 },
        { id: 5, pedido_id: 3, producto_id: 3, cantidad: 1, precio_unitario: 42000, subtotal: 42000 },
        { id: 6, pedido_id: 3, producto_id: 6, cantidad: 1, precio_unitario: 12000, subtotal: 12000 },
        { id: 7, pedido_id: 3, producto_id: 10, cantidad: 2, precio_unitario: 4500, subtotal: 9000 },
        { id: 8, pedido_id: 4, producto_id: 5, cantidad: 2, precio_unitario: 9000, subtotal: 18000 },
        { id: 9, pedido_id: 4, producto_id: 7, cantidad: 1, precio_unitario: 8000, subtotal: 8000 },
        { id: 10, pedido_id: 4, producto_id: 9, cantidad: 2, precio_unitario: 7000, subtotal: 14000 },
        { id: 11, pedido_id: 5, producto_id: 4, cantidad: 1, precio_unitario: 26000, subtotal: 26000 },
        { id: 12, pedido_id: 6, producto_id: 1, cantidad: 2, precio_unitario: 32000, subtotal: 64000 },
        { id: 13, pedido_id: 6, producto_id: 10, cantidad: 2, precio_unitario: 4500, subtotal: 9000 },
        { id: 14, pedido_id: 7, producto_id: 12, cantidad: 2, precio_unitario: 11000, subtotal: 22000 },
        { id: 15, pedido_id: 7, producto_id: 13, cantidad: 1, precio_unitario: 8000, subtotal: 8000 }
      ],
      pagos: [
        { id: 1, pedido_id: 1, metodo: 'efectivo', monto: 46000, fecha: isoEn(0, 12, 40) },
        { id: 2, pedido_id: 6, metodo: 'transferencia', monto: 73000, fecha: isoEn(1, 13, 45) }
      ]
    };
  }

  function guardar(datos) {
    Almacen.guardar(CLAVE, JSON.stringify(datos));
  }

  function leer() {
    try {
      const crudo = Almacen.obtener(CLAVE);
      if (!crudo) {
        const datos = semilla();
        guardar(datos);
        return datos;
      }
      const datos = JSON.parse(crudo);
      if (!datos || !Array.isArray(datos.productos) || !Array.isArray(datos.pedidos)) {
        throw new Error('formato');
      }
      return datos;
    } catch (error) {
      const datos = semilla();
      guardar(datos);
      return datos;
    }
  }

  function transaccion(mutador) {
    const datos = leer();
    mutador(datos);
    guardar(datos);
    return datos;
  }

  function siguienteId(lista) {
    return lista.reduce((maximo, item) => Math.max(maximo, Number(item.id) || 0), 0) + 1;
  }

  function porId(lista, id) {
    return lista.find((item) => item.id === Number(id)) || null;
  }

  function esHoy(iso) {
    const fecha = new Date(iso);
    const hoy = new Date();
    return fecha.getFullYear() === hoy.getFullYear()
      && fecha.getMonth() === hoy.getMonth()
      && fecha.getDate() === hoy.getDate();
  }

  return { leer, guardar, transaccion, siguienteId, porId, esHoy };
})();

/**
 * Resumen del día con ventas, pedidos activos y stock bajo que vienen de la API.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const sesion = Auth.exigir('dashboard');
  if (!sesion) return;

  const raiz = UI.montar({
    sesion,
    pagina: 'dashboard',
    titulo: 'Dashboard',
    subtitulo: 'Así va la operación de hoy'
  });
  raiz.innerHTML = '<p class="texto-suave">Cargando el resumen...</p>';

  function esHoy(iso) {
    const fecha = new Date(iso);
    const hoy = new Date();
    return fecha.getFullYear() === hoy.getFullYear()
      && fecha.getMonth() === hoy.getMonth()
      && fecha.getDate() === hoy.getDate();
  }

  try {
    // Los pagos solo los leen admin y cajero. El mesero ve el resumen sin ventas.
    const verVentas = sesion.rol === 'Administrador';
    const [pedidosCrudos, pagosCrudos, inventarioCrudo, productosCrudos] = await Promise.all([
      Api.get('/api/pedidos'),
      verVentas ? Api.get('/api/pagos') : Promise.resolve([]),
      Api.get('/api/inventario'),
      Api.get('/api/productos')
    ]);
    const pedidos = pedidosCrudos.map(Api.mapas.pedido);
    const pagos = pagosCrudos.map(Api.mapas.pago);
    const inventario = inventarioCrudo.map(Api.mapas.inventario);

    const ventas = pagos
      .filter((pago) => esHoy(pago.fecha))
      .reduce((suma, pago) => suma + pago.monto, 0);
    const activos = pedidos.filter((pedido) => pedido.estado === 'pendiente' || pedido.estado === 'en_preparacion').length;
    const stockBajo = inventario.filter((item) => item.stock <= item.stock_minimo).length;
    const recientes = pedidos.slice(0, 6);
    const filas = recientes.map((pedido) => ({
      celdas: [
        `#${pedido.id}`,
        `Mesa ${pedido.mesa}`,
        UI.escapar(pedido.mesero),
        UI.insignia(pedido.estado),
        UI.formatoCOP(pedido.total),
        UI.escapar(UI.formatoFecha(pedido.fecha))
      ]
    }));

    raiz.innerHTML = `
      <section class="rejilla-metricas">
        ${verVentas ? `<article class="tarjeta metrica">
          <div class="metrica-icono">${UI.icono('dinero')}</div>
          <strong>${UI.formatoCOP(ventas)}</strong>
          <span>Ventas del día</span>
        </article>` : ''}
        <article class="tarjeta metrica">
          <div class="metrica-icono">${UI.icono('pedidos')}</div>
          <strong>${activos}</strong>
          <span>Pedidos activos</span>
        </article>
        <article class="tarjeta metrica">
          <div class="metrica-icono">${UI.icono('alerta')}</div>
          <strong>${stockBajo}</strong>
          <span>Productos con stock bajo</span>
        </article>
        <article class="tarjeta metrica">
          <div class="metrica-icono">${UI.icono('productos')}</div>
          <strong>${productosCrudos.length}</strong>
          <span>Total de productos</span>
        </article>
      </section>
      <section class="tarjeta">
        <div class="tarjeta-encabezado">
          <h2>Últimos pedidos</h2>
        </div>
        ${UI.tabla(['Pedido', 'Mesa', 'Mesero', 'Estado', 'Total', 'Fecha'], filas, 'Todavía no hay pedidos.')}
      </section>`;
  } catch (error) {
    raiz.innerHTML = `<div class="vacio">${UI.escapar(error.message)}</div>`;
  }
});

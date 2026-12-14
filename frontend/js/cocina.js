/**
 * Tablero de cocina. Cada pedido avanza un solo paso:
 * pendiente → en_preparacion → servido.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const sesion = Auth.exigir('cocina');
  if (!sesion) return;

  const raiz = UI.montar({
    sesion,
    pagina: 'cocina',
    titulo: 'Cocina',
    subtitulo: 'Avanza el estado de los pedidos'
  });

  const columnas = [
    { estado: 'pendiente', titulo: 'Pendiente', accion: 'Pasar a preparación' },
    { estado: 'en_preparacion', titulo: 'En preparación', accion: 'Marcar servido' },
    { estado: 'servido', titulo: 'Servido', accion: '' }
  ];
  const siguiente = {
    pendiente: 'en_preparacion',
    en_preparacion: 'servido'
  };

  let pedidos = [];

  raiz.addEventListener('click', async (evento) => {
    const boton = evento.target.closest('[data-avanzar]');
    if (!boton || boton.disabled) return;
    const id = Number(boton.dataset.avanzar);
    const pedido = pedidos.find((item) => item.id === id);
    if (!pedido || !siguiente[pedido.estado]) return;
    const nuevoEstado = siguiente[pedido.estado];
    boton.disabled = true;
    try {
      await Api.patch(`/api/pedidos/${id}/estado`, { estado: nuevoEstado });
      UI.toast(`Pedido #${id} pasó a ${nuevoEstado === 'en_preparacion' ? 'en preparación' : nuevoEstado}`, 'exito');
      await cargar();
    } catch (error) {
      UI.toast(error.message, 'error');
      boton.disabled = false;
    }
  });

  raiz.innerHTML = UI.cargando('Cargando la cocina...');
  try {
    await cargar();
  } catch (error) {
    raiz.innerHTML = UI.estadoError(error.message);
  }

  async function cargar() {
    pedidos = (await Api.get('/api/pedidos')).map(Api.mapas.pedido);
    pintar();
  }

  function pintar() {
    raiz.innerHTML = `<div class="kanban">${columnas.map((columna) => tarjetaColumna(columna)).join('')}</div>`;
  }

  function tarjetaColumna(columna) {
    const lista = pedidos
      .filter((pedido) => pedido.estado === columna.estado)
      .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
    const contenido = lista.length
      ? lista.map((pedido) => tarjetaPedido(pedido, columna)).join('')
      : '<p class="columna-vacia">No hay pedidos.</p>';
    return `
      <section class="columna-kanban columna-${columna.estado}" aria-label="${UI.escapar(columna.titulo)}">
        <h2>${UI.escapar(columna.titulo)} <span class="insignia insignia-neutro">${lista.length}</span></h2>
        ${contenido}
      </section>`;
  }

  function tarjetaPedido(pedido, columna) {
    const lineas = pedido.detalle
      .map((detalle) => `<li>${detalle.cantidad} × ${UI.escapar(detalle.nombre)}</li>`)
      .join('');
    const boton = columna.accion
      ? `<button type="button" class="btn btn-primario btn-sm btn-bloque" data-avanzar="${pedido.id}">${UI.escapar(columna.accion)}</button>`
      : '';
    return `
      <article class="tarjeta-pedido">
        <h3>Mesa ${pedido.mesa}</h3>
        <p class="texto-suave">Pedido #${pedido.id} · ${UI.escapar(pedido.mesero)}</p>
        <p class="texto-suave">${UI.escapar(UI.formatoFecha(pedido.fecha))}</p>
        <ul>${lineas}</ul>
        <strong class="precio">${UI.formatoCOP(pedido.total)}</strong>
        ${boton}
      </article>`;
  }
});

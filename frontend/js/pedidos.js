/**
 * Pedidos del salón. El mesero solo recibe los suyos; la API ya los filtra.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const sesion = Auth.exigir('pedidos');
  if (!sesion) return;

  const raiz = UI.montar({
    sesion,
    pagina: 'pedidos',
    titulo: 'Pedidos',
    subtitulo: sesion.rol === 'Mesero' ? 'Estado de tus pedidos' : 'Todos los pedidos del restaurante'
  });

  let texto = '';
  let estado = '';
  let pedidos = [];
  const estados = ['pendiente', 'en_preparacion', 'servido', 'pagado', 'cancelado'];
  const etiquetas = {
    pendiente: 'Pendiente',
    en_preparacion: 'En preparación',
    servido: 'Servido',
    pagado: 'Pagado',
    cancelado: 'Cancelado'
  };

  raiz.innerHTML = `
    <section class="tarjeta">
      <div class="tarjeta-encabezado">
        <div>
          <h2>Listado de pedidos</h2>
          <p class="texto-suave" id="conteo"></p>
        </div>
      </div>
      <div class="barra-herramientas">
        <div class="campo campo-crece">
          <label for="buscar">Buscar mesa</label>
          <input id="buscar" type="search" placeholder="Número de mesa">
        </div>
        <div class="campo">
          <label for="filtro-estado">Estado</label>
          <select id="filtro-estado">
            <option value="">Todos</option>
            ${estados.map((item) => `<option value="${item}">${etiquetas[item]}</option>`).join('')}
          </select>
        </div>
      </div>
      <div id="resultado"><p class="texto-suave">Cargando pedidos...</p></div>
    </section>`;

  document.getElementById('buscar').addEventListener('input', (evento) => {
    texto = evento.target.value;
    pintar();
  });
  document.getElementById('filtro-estado').addEventListener('change', (evento) => {
    estado = evento.target.value;
    pintar();
  });
  raiz.addEventListener('click', (evento) => {
    const ver = evento.target.closest('[data-ver]');
    if (ver) mostrarDetalle(Number(ver.dataset.ver));
  });

  try {
    pedidos = (await Api.get('/api/pedidos')).map(Api.mapas.pedido);
    pintar();
  } catch (error) {
    document.getElementById('resultado').innerHTML = `<div class="vacio">${UI.escapar(error.message)}</div>`;
  }

  function listaPedidos() {
    const consulta = texto.trim();
    return pedidos.filter((pedido) => {
      if (estado && pedido.estado !== estado) return false;
      if (consulta && String(pedido.mesa).indexOf(consulta) === -1) return false;
      return true;
    });
  }

  function pintar() {
    const lista = listaPedidos();
    document.getElementById('conteo').textContent = `${lista.length} pedido(s)`;
    const filas = lista.map((pedido) => ({
      celdas: [
        `#${pedido.id}`,
        `Mesa ${pedido.mesa}`,
        UI.escapar(pedido.mesero),
        UI.insignia(pedido.estado),
        UI.formatoCOP(pedido.total),
        UI.escapar(UI.formatoFecha(pedido.fecha)),
        `<button type="button" class="btn btn-fantasma btn-sm" data-ver="${pedido.id}">Ver detalle</button>`
      ]
    }));
    document.getElementById('resultado').innerHTML = UI.tabla(
      ['Pedido', 'Mesa', 'Mesero', 'Estado', 'Total', 'Fecha', 'Acciones'],
      filas,
      'No hay pedidos que coincidan con el filtro.'
    );
  }

  function mostrarDetalle(id) {
    const pedido = pedidos.find((item) => item.id === id);
    if (!pedido) return;
    const html = pedido.detalle.map((linea) => {
      return `<div class="resumen-linea"><span>${linea.cantidad} × ${UI.escapar(linea.nombre)}</span><strong>${UI.formatoCOP(linea.subtotal)}</strong></div>`;
    }).join('') + `<div class="total-pedido"><span>Total</span><span>${UI.formatoCOP(pedido.total)}</span></div>`;

    UI.modal({
      titulo: `Pedido #${pedido.id} · Mesa ${pedido.mesa}`,
      descripcion: `${pedido.mesero} · ${UI.formatoFecha(pedido.fecha)}`,
      html
    });
  }
});

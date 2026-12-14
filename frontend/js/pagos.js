/**
 * Caja: cobra pedidos servidos. El monto tiene que ser el total del pedido.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const sesion = Auth.exigir('pagos');
  if (!sesion) return;

  const raiz = UI.montar({
    sesion,
    pagina: 'pagos',
    titulo: 'Pagos',
    subtitulo: 'Cobra los pedidos que ya salieron de cocina'
  });

  const metodos = [
    { valor: 'efectivo', texto: 'Efectivo' },
    { valor: 'tarjeta', texto: 'Tarjeta' },
    { valor: 'transferencia', texto: 'Transferencia' }
  ];

  let pedidos = [];
  let pagos = [];

  raiz.addEventListener('change', (evento) => {
    if (evento.target.id !== 'pedido') return;
    const pedido = pedidos.find((item) => item.id === Number(evento.target.value));
    const monto = document.getElementById('monto');
    if (pedido && monto) monto.value = String(pedido.total);
    marcar('pedido', '');
    marcar('monto', '');
  });

  raiz.addEventListener('submit', (evento) => {
    if (evento.target.id !== 'form-pago') return;
    evento.preventDefault();
    registrar();
  });

  raiz.innerHTML = UI.cargando('Cargando la caja...');
  try {
    await cargar();
  } catch (error) {
    raiz.innerHTML = UI.estadoError(error.message);
  }

  async function cargar() {
    const [listaPedidos, listaPagos] = await Promise.all([
      Api.get('/api/pedidos'),
      Api.get('/api/pagos')
    ]);
    pedidos = listaPedidos.map(Api.mapas.pedido);
    pagos = listaPagos.map(Api.mapas.pago);
    pintar();
  }

  function porCobrar() {
    const cobrados = new Set(pagos.map((pago) => pago.pedido_id));
    return pedidos
      .filter((pedido) => pedido.estado === 'servido' && !cobrados.has(pedido.id))
      .sort((a, b) => a.mesa - b.mesa || a.id - b.id);
  }

  function pintar() {
    const pendientes = porCobrar();
    const opciones = pendientes.map((pedido) => {
      return `<option value="${pedido.id}">Mesa ${pedido.mesa} · Pedido #${pedido.id} · ${UI.formatoCOP(pedido.total)}</option>`;
    }).join('');
    const sinPendientes = pendientes.length === 0;
    const filas = pagos.map((pago) => {
      const metodo = metodos.find((item) => item.valor === pago.metodo);
      return {
        celdas: [
          `#${pago.pedido_id}`,
          pago.mesa ? `Mesa ${pago.mesa}` : '—',
          UI.escapar(metodo ? metodo.texto : pago.metodo),
          UI.formatoCOP(pago.monto),
          UI.escapar(UI.formatoFecha(pago.fecha))
        ]
      };
    });

    raiz.innerHTML = `
      <section class="tarjeta">
        <div class="tarjeta-encabezado">
          <div>
            <h2>Registrar pago</h2>
            <p class="texto-suave">${sinPendientes ? 'No hay pedidos servidos por cobrar.' : 'Elige el pedido servido y el medio de pago.'}</p>
          </div>
        </div>
        <form id="form-pago" class="formulario" novalidate>
          <div class="campo">
            <label for="pedido">Pedido servido</label>
            <select id="pedido" ${sinPendientes ? 'disabled' : ''} aria-describedby="error-pedido">
              <option value="">Selecciona un pedido</option>
              ${opciones}
            </select>
            <p class="campo-error" id="error-pedido"></p>
          </div>
          <div class="campo">
            <label for="metodo">Método de pago</label>
            <select id="metodo" ${sinPendientes ? 'disabled' : ''} aria-describedby="error-metodo">
              <option value="">Selecciona un método</option>
              ${metodos.map((item) => `<option value="${item.valor}">${item.texto}</option>`).join('')}
            </select>
            <p class="campo-error" id="error-metodo"></p>
          </div>
          <div class="campo">
            <label for="monto">Monto</label>
            <input id="monto" type="number" min="1" step="1" ${sinPendientes ? 'disabled' : ''} aria-describedby="error-monto">
            <p class="campo-error" id="error-monto"></p>
          </div>
          <button type="submit" class="btn btn-primario" id="btn-pagar" ${sinPendientes ? 'disabled' : ''}>Registrar pago</button>
        </form>
      </section>
      <section class="tarjeta">
        <div class="tarjeta-encabezado">
          <h2>Pagos registrados</h2>
        </div>
        ${UI.tabla(['Pedido', 'Mesa', 'Método', 'Monto', 'Fecha'], filas, 'Todavía no hay pagos registrados.')}
      </section>`;
  }

  function marcar(id, mensaje) {
    const campo = document.getElementById(id);
    const error = document.getElementById(`error-${id}`);
    if (campo) {
      if (mensaje) campo.setAttribute('aria-invalid', 'true');
      else campo.removeAttribute('aria-invalid');
    }
    if (error) error.textContent = mensaje || '';
  }

  async function registrar() {
    ['pedido', 'metodo', 'monto'].forEach((id) => marcar(id, ''));
    const pedidoId = document.getElementById('pedido').value;
    const metodo = document.getElementById('metodo').value;
    const textoMonto = document.getElementById('monto').value.trim();
    let valido = true;

    if (!pedidoId) {
      marcar('pedido', 'Este campo es obligatorio');
      valido = false;
    }
    if (!metodo) {
      marcar('metodo', 'Este campo es obligatorio');
      valido = false;
    }
    if (!textoMonto) {
      marcar('monto', 'Este campo es obligatorio');
      valido = false;
    }

    const monto = Number(textoMonto);
    const pedido = pedidoId ? pedidos.find((item) => item.id === Number(pedidoId)) : null;
    if (textoMonto && (Number.isNaN(monto) || monto <= 0)) {
      marcar('monto', 'El monto debe ser mayor que 0');
      valido = false;
    }
    if (pedidoId && (!pedido || pedido.estado !== 'servido')) {
      marcar('pedido', 'El pedido ya no está disponible para cobrar');
      valido = false;
    }
    if (valido && pedido && monto !== pedido.total) {
      marcar('monto', 'El monto debe ser igual al total del pedido');
      valido = false;
    }
    if (!valido) {
      const primero = document.querySelector('#form-pago [aria-invalid="true"]');
      if (primero) primero.focus();
      return;
    }

    const boton = document.getElementById('btn-pagar');
    boton.disabled = true;
    try {
      await Api.post('/api/pagos', {
        id_pedido: Number(pedidoId),
        metodo,
        monto
      });
      UI.toast(`Pago de la mesa ${pedido.mesa} registrado`, 'exito');
      await cargar();
    } catch (error) {
      const campo = error.data && error.data.campo;
      if (campo === 'monto' || campo === 'pedido') marcar(campo, error.message);
      else UI.toast(error.message, 'error');
      if (boton.isConnected) boton.disabled = false;
    }
  }
});

/**
 * Toma de pedidos. El total que muestra la pantalla es de referencia:
 * la API lo vuelve a calcular con el precio guardado.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const sesion = Auth.exigir('nuevo-pedido');
  if (!sesion) return;

  const raiz = UI.montar({
    sesion,
    pagina: 'nuevo-pedido',
    titulo: 'Nuevo pedido',
    subtitulo: 'Arma la cuenta y envíala a cocina'
  });

  let mesa = '';
  let busqueda = '';
  let lineas = [];
  let productos = [];
  const mesas = Array.from({ length: 12 }, (_, indice) => indice + 1);

  raiz.innerHTML = `
    <div class="rejilla-dos">
      <section class="tarjeta">
        <div class="tarjeta-encabezado">
          <div>
            <h2>Menú disponible</h2>
            <p class="texto-suave">Solo aparecen productos marcados como disponibles.</p>
          </div>
        </div>
        <div class="campo">
          <label for="buscar">Buscar producto</label>
          <input id="buscar" type="search" placeholder="Ej. ajiaco, jugo, arepa">
        </div>
        <div id="catalogo" class="catalogo"><p class="texto-suave">Cargando menú...</p></div>
      </section>
      <section class="tarjeta">
        <h2>Cuenta de la mesa</h2>
        <div class="campo campo-separado">
          <label for="mesa">Mesa</label>
          <select id="mesa" aria-describedby="error-mesa">
            <option value="">Selecciona una mesa</option>
            ${mesas.map((numero) => `<option value="${numero}">Mesa ${numero}</option>`).join('')}
          </select>
          <p class="campo-error" id="error-mesa"></p>
        </div>
        <div id="ticket"></div>
      </section>
    </div>`;

  document.getElementById('buscar').addEventListener('input', (evento) => {
    busqueda = evento.target.value;
    pintarCatalogo();
  });
  document.getElementById('mesa').addEventListener('change', (evento) => {
    mesa = evento.target.value;
    document.getElementById('mesa').removeAttribute('aria-invalid');
    document.getElementById('error-mesa').textContent = '';
    pintarTicket();
  });
  raiz.addEventListener('click', (evento) => {
    const agregar = evento.target.closest('[data-agregar]');
    const quitar = evento.target.closest('[data-quitar]');
    if (agregar) agregarProducto(Number(agregar.dataset.agregar));
    if (quitar) {
      lineas = lineas.filter((linea) => linea.productoId !== Number(quitar.dataset.quitar));
      pintarCatalogo();
      pintarTicket();
    }
    if (evento.target.closest('#btn-enviar')) enviar();
  });
  raiz.addEventListener('change', (evento) => {
    const campo = evento.target.closest('[data-cantidad]');
    if (!campo) return;
    const id = Number(campo.dataset.cantidad);
    const linea = lineas.find((item) => item.productoId === id);
    if (!linea) return;
    const valor = Number(campo.value);
    if (!Number.isInteger(valor) || valor < 1) {
      campo.setAttribute('aria-invalid', 'true');
      UI.toast('La cantidad debe ser mayor que 0', 'error');
      campo.value = String(linea.cantidad);
      return;
    }
    campo.removeAttribute('aria-invalid');
    linea.cantidad = valor;
    pintarTicket();
  });

  try {
    productos = (await Api.get('/api/productos')).map(Api.mapas.producto);
  } catch (error) {
    document.getElementById('catalogo').innerHTML = `<div class="vacio">${UI.escapar(error.message)}</div>`;
  }
  pintarCatalogo();
  pintarTicket();

  function agregarProducto(id) {
    const linea = lineas.find((item) => item.productoId === id);
    if (linea) linea.cantidad += 1;
    else lineas.push({ productoId: id, cantidad: 1 });
    pintarCatalogo();
    pintarTicket();
  }

  function pintarCatalogo() {
    const consulta = busqueda.trim().toLowerCase();
    const lista = productos.filter((producto) => producto.disponible && producto.nombre.toLowerCase().indexOf(consulta) !== -1);
    const nodo = document.getElementById('catalogo');
    if (!nodo) return;
    if (!lista.length) {
      nodo.innerHTML = '<div class="vacio">No hay productos disponibles con ese nombre.</div>';
      return;
    }
    nodo.innerHTML = lista.map((producto) => {
      const linea = lineas.find((item) => item.productoId === producto.id);
      return `
        <article class="item-catalogo">
          <span class="emoji-producto" aria-hidden="true">${producto.imagen}</span>
          <div>
            <strong>${UI.escapar(producto.nombre)}</strong>
            <p class="texto-suave">${UI.formatoCOP(producto.precio)}${linea ? ` · en la cuenta: ${linea.cantidad}` : ''}</p>
          </div>
          <button type="button" class="btn btn-secundario btn-sm" data-agregar="${producto.id}">Agregar</button>
        </article>`;
    }).join('');
  }

  function productoDe(id) {
    return productos.find((item) => item.id === id) || null;
  }

  function totalActual() {
    return lineas.reduce((suma, linea) => {
      const producto = productoDe(linea.productoId);
      if (!producto) return suma;
      return suma + producto.precio * linea.cantidad;
    }, 0);
  }

  function pintarTicket() {
    const nodo = document.getElementById('ticket');
    if (!nodo) return;
    if (!lineas.length) {
      nodo.innerHTML = `
        <div class="vacio">Aún no agregas productos.</div>
        <button type="button" class="btn btn-primario btn-bloque" id="btn-enviar" disabled>Enviar a cocina</button>`;
      return;
    }

    const filas = lineas.map((linea) => {
      const producto = productoDe(linea.productoId);
      if (!producto) return '';
      const subtotal = producto.precio * linea.cantidad;
      return `
        <div class="linea-pedido">
          <input class="input-cantidad" data-cantidad="${linea.productoId}" type="number" min="1" step="1" value="${linea.cantidad}" aria-label="Cantidad de ${UI.escapar(producto.nombre)}">
          <div>
            <strong>${UI.escapar(producto.nombre)}</strong>
            <p class="texto-suave">${UI.formatoCOP(producto.precio)} c/u</p>
          </div>
          <div class="acciones">
            <strong>${UI.formatoCOP(subtotal)}</strong>
            <button type="button" class="btn btn-fantasma btn-sm" data-quitar="${linea.productoId}">Quitar</button>
          </div>
        </div>`;
    }).join('');

    nodo.innerHTML = `
      ${filas}
      <div class="total-pedido"><span>Total</span><span>${UI.formatoCOP(totalActual())}</span></div>
      <button type="button" class="btn btn-primario btn-bloque" id="btn-enviar" ${mesa ? '' : 'disabled'}>Enviar a cocina</button>`;
  }

  async function enviar() {
    const selectMesa = document.getElementById('mesa');
    const errorMesa = document.getElementById('error-mesa');
    if (!mesa) {
      errorMesa.textContent = 'Este campo es obligatorio';
      selectMesa.setAttribute('aria-invalid', 'true');
      selectMesa.focus();
      return;
    }
    if (!lineas.length) {
      UI.toast('Agrega al menos un producto', 'error');
      return;
    }
    const boton = document.getElementById('btn-enviar');
    boton.disabled = true;
    try {
      const respuesta = await Api.post('/api/pedidos', {
        numero_mesa: Number(mesa),
        items: lineas.map((linea) => ({ id_producto: linea.productoId, cantidad: linea.cantidad }))
      });
      UI.toast(`Pedido #${respuesta.id_pedido} enviado a cocina`, 'exito');
      lineas = [];
      pintarCatalogo();
      pintarTicket();
    } catch (error) {
      UI.toast(error.message, 'error');
      if (boton.isConnected) boton.disabled = false;
    }
  }
});

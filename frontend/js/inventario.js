/**
 * Ajuste de stock contra /api/inventario. La fila se resalta en el mínimo.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const sesion = Auth.exigir('inventario');
  if (!sesion) return;

  const raiz = UI.montar({
    sesion,
    pagina: 'inventario',
    titulo: 'Inventario',
    subtitulo: 'Stock actual y mínimo de cada producto'
  });

  let texto = '';
  let nivel = '';
  let inventario = [];

  raiz.innerHTML = `
    <section class="tarjeta">
      <div class="tarjeta-encabezado">
        <div>
          <h2>Existencias</h2>
          <p class="texto-suave" id="conteo"></p>
        </div>
      </div>
      <div class="barra-herramientas">
        <div class="campo campo-crece">
          <label for="buscar">Buscar</label>
          <input id="buscar" type="search" placeholder="Nombre del producto">
        </div>
        <div class="campo">
          <label for="filtro-nivel">Nivel</label>
          <select id="filtro-nivel">
            <option value="">Todos</option>
            <option value="bajo">Stock bajo</option>
            <option value="ok">En nivel normal</option>
          </select>
        </div>
      </div>
      <div id="resultado"><p class="texto-suave">Cargando inventario...</p></div>
    </section>`;

  document.getElementById('buscar').addEventListener('input', (evento) => {
    texto = evento.target.value;
    pintar();
  });
  document.getElementById('filtro-nivel').addEventListener('change', (evento) => {
    nivel = evento.target.value;
    pintar();
  });
  raiz.addEventListener('click', (evento) => {
    const ajustar = evento.target.closest('[data-ajustar]');
    if (ajustar) formulario(Number(ajustar.dataset.ajustar));
  });

  try {
    await cargar();
    pintar();
  } catch (error) {
    document.getElementById('resultado').innerHTML = `<div class="vacio">${UI.escapar(error.message)}</div>`;
  }

  async function cargar() {
    inventario = (await Api.get('/api/inventario')).map(Api.mapas.inventario);
  }

  function filasInventario() {
    return inventario
      .filter((item) => item.nombre.toLowerCase().indexOf(texto.trim().toLowerCase()) !== -1)
      .filter((item) => {
        const bajo = item.stock <= item.stock_minimo;
        if (nivel === 'bajo') return bajo;
        if (nivel === 'ok') return !bajo;
        return true;
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }

  function pintar() {
    const lista = filasInventario();
    const bajos = lista.filter((item) => item.stock <= item.stock_minimo).length;
    document.getElementById('conteo').textContent = `${lista.length} producto(s) · ${bajos} con stock bajo`;
    const filas = lista.map((item) => {
      const bajo = item.stock <= item.stock_minimo;
      return {
        alerta: bajo,
        celdas: [
          `<span class="emoji-producto" aria-hidden="true">${item.imagen}</span> ${UI.escapar(item.nombre)}`,
          String(item.stock),
          String(item.stock_minimo),
          UI.insignia(bajo ? 'Stock bajo' : 'Normal'),
          `<button type="button" class="btn btn-fantasma btn-sm" data-ajustar="${item.id}">Ajustar</button>`
        ]
      };
    });
    document.getElementById('resultado').innerHTML = UI.tabla(
      ['Producto', 'Stock', 'Stock mínimo', 'Estado', 'Acciones'],
      filas,
      'No hay productos que coincidan con la búsqueda.'
    );
  }

  function formulario(id) {
    const item = inventario.find((fila) => fila.id === id);
    if (!item) return;
    UI.modal({
      titulo: 'Ajustar inventario',
      descripcion: item.nombre,
      textoBoton: 'Guardar',
      campos: [
        {
          nombre: 'stock',
          etiqueta: 'Stock',
          tipo: 'number',
          requerido: true,
          min: 0,
          paso: 1,
          entero: true,
          mensajeMin: 'El stock no puede ser negativo',
          valor: item.stock
        },
        {
          nombre: 'stock_minimo',
          etiqueta: 'Stock mínimo',
          tipo: 'number',
          requerido: true,
          min: 0,
          paso: 1,
          entero: true,
          mensajeMin: 'El stock mínimo no puede ser negativo',
          valor: item.stock_minimo
        }
      ],
      async alEnviar(valores) {
        try {
          await Api.put(`/api/inventario/${id}`, {
            stock: valores.stock,
            stock_minimo: valores.stock_minimo
          });
        } catch (error) {
          return Api.errorDeFormulario(error);
        }
        UI.toast('Inventario actualizado', 'exito');
        await cargar();
        pintar();
      }
    });
  }
});

/**
 * CRUD de categorías contra /api/categorias.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const sesion = Auth.exigir('categorias');
  if (!sesion) return;

  const raiz = UI.montar({
    sesion,
    pagina: 'categorias',
    titulo: 'Categorías',
    subtitulo: 'Agrupa los productos del menú'
  });
  raiz.innerHTML = '<p class="texto-suave">Cargando categorías...</p>';

  let texto = '';
  let uso = '';
  let categorias = [];
  let productos = [];

  try {
    await cargar();
  } catch (error) {
    raiz.innerHTML = `<div class="vacio">${UI.escapar(error.message)}</div>`;
    return;
  }

  raiz.innerHTML = `
    <section class="tarjeta">
      <div class="tarjeta-encabezado">
        <div>
          <h2>Listado de categorías</h2>
          <p class="texto-suave" id="conteo"></p>
        </div>
        <button type="button" class="btn btn-primario" id="btn-crear">Nueva categoría</button>
      </div>
      <div class="barra-herramientas">
        <div class="campo campo-crece">
          <label for="buscar">Buscar</label>
          <input id="buscar" type="search" placeholder="Nombre de la categoría">
        </div>
        <div class="campo">
          <label for="filtro-uso">Uso</label>
          <select id="filtro-uso">
            <option value="">Todas</option>
            <option value="con">Con productos</option>
            <option value="sin">Sin productos</option>
          </select>
        </div>
      </div>
      <div id="resultado"></div>
    </section>`;

  document.getElementById('btn-crear').addEventListener('click', () => formulario(null));
  document.getElementById('buscar').addEventListener('input', (evento) => {
    texto = evento.target.value;
    pintar();
  });
  document.getElementById('filtro-uso').addEventListener('change', (evento) => {
    uso = evento.target.value;
    pintar();
  });
  raiz.addEventListener('click', (evento) => {
    const editar = evento.target.closest('[data-editar]');
    const eliminar = evento.target.closest('[data-eliminar]');
    if (editar) formulario(Number(editar.dataset.editar));
    if (eliminar) eliminarCategoria(Number(eliminar.dataset.eliminar));
  });
  pintar();

  async function cargar() {
    const [listaCategorias, listaProductos] = await Promise.all([
      Api.get('/api/categorias'),
      Api.get('/api/productos')
    ]);
    categorias = listaCategorias.map(Api.mapas.categoria);
    productos = listaProductos.map(Api.mapas.producto);
  }

  function tieneProductos(id) {
    return productos.some((producto) => producto.categoria_id === id);
  }

  function pintar() {
    const lista = categorias.filter((item) => {
      const coincide = item.nombre.toLowerCase().indexOf(texto.trim().toLowerCase()) !== -1;
      const usada = tieneProductos(item.id);
      const usoOk = uso === '' || (uso === 'con' && usada) || (uso === 'sin' && !usada);
      return coincide && usoOk;
    });
    document.getElementById('conteo').textContent = `${lista.length} categoría(s)`;
    const filas = lista.map((item) => ({
      celdas: [
        UI.escapar(item.nombre),
        UI.escapar(item.descripcion),
        `<div class="acciones">
          <button type="button" class="btn btn-fantasma btn-sm" data-editar="${item.id}">Editar</button>
          <button type="button" class="btn btn-peligro btn-sm" data-eliminar="${item.id}">Eliminar</button>
        </div>`
      ]
    }));
    document.getElementById('resultado').innerHTML = UI.tabla(
      ['Nombre', 'Descripción', 'Acciones'],
      filas,
      'No hay categorías que coincidan con la búsqueda.'
    );
  }

  function formulario(id) {
    const categoria = id ? categorias.find((item) => item.id === id) : null;
    UI.modal({
      titulo: categoria ? 'Editar categoría' : 'Nueva categoría',
      textoBoton: 'Guardar',
      campos: [
        { nombre: 'nombre', etiqueta: 'Nombre', tipo: 'text', requerido: true, valor: categoria ? categoria.nombre : '' },
        { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textarea', requerido: true, valor: categoria ? categoria.descripcion : '' }
      ],
      async alEnviar(valores) {
        const cuerpo = { nombre: valores.nombre, descripcion: valores.descripcion };
        try {
          if (categoria) await Api.put(`/api/categorias/${categoria.id}`, cuerpo);
          else await Api.post('/api/categorias', cuerpo);
        } catch (error) {
          return Api.errorDeFormulario(error);
        }
        UI.toast(categoria ? 'Categoría actualizada' : 'Categoría creada', 'exito');
        await cargar();
        pintar();
      }
    });
  }

  function eliminarCategoria(id) {
    const categoria = categorias.find((item) => item.id === id);
    if (!categoria) return;
    if (tieneProductos(id)) {
      UI.toast('No se puede eliminar: hay productos en esta categoría', 'error');
      return;
    }
    UI.confirmar({
      titulo: 'Eliminar categoría',
      mensaje: `¿Eliminar "${categoria.nombre}"? Esta acción no se puede deshacer.`,
      async alConfirmar() {
        try {
          await Api.del(`/api/categorias/${id}`);
          UI.toast('Categoría eliminada', 'exito');
          await cargar();
          pintar();
        } catch (error) {
          UI.toast(error.message, 'error');
        }
      }
    });
  }
});

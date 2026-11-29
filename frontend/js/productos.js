/**
 * CRUD de productos contra /api/productos. Al crear uno, la API abre su inventario en 0.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const sesion = Auth.exigir('productos');
  if (!sesion) return;

  const raiz = UI.montar({
    sesion,
    pagina: 'productos',
    titulo: 'Productos',
    subtitulo: 'Menú y precios del restaurante'
  });
  raiz.innerHTML = '<p class="texto-suave">Cargando productos...</p>';

  const iconosBase = ['🍽️', '🍛', '🍲', '🥩', '🍗', '🥟', '🍌', '🌽', '🧃', '🥤', '🥥', '🍰', '🍮', '🍫', '🥗', '☕'];
  let texto = '';
  let categoria = '';
  let disponible = '';
  let productos = [];
  let categorias = [];

  try {
    await cargar();
  } catch (error) {
    raiz.innerHTML = `<div class="vacio">${UI.escapar(error.message)}</div>`;
    return;
  }

  function armar() {
    const opciones = categorias
      .map((item) => `<option value="${item.id}">${UI.escapar(item.nombre)}</option>`)
      .join('');
    raiz.innerHTML = `
      <section class="tarjeta">
        <div class="tarjeta-encabezado">
          <div>
            <h2>Listado de productos</h2>
            <p class="texto-suave" id="conteo"></p>
          </div>
          <button type="button" class="btn btn-primario" id="btn-crear">Nuevo producto</button>
        </div>
        <div class="barra-herramientas">
          <div class="campo campo-crece">
            <label for="buscar">Buscar</label>
            <input id="buscar" type="search" placeholder="Nombre del producto">
          </div>
          <div class="campo">
            <label for="filtro-categoria">Categoría</label>
            <select id="filtro-categoria">
              <option value="">Todas</option>
              ${opciones}
            </select>
          </div>
          <div class="campo">
            <label for="filtro-disponible">Disponibilidad</label>
            <select id="filtro-disponible">
              <option value="">Todas</option>
              <option value="true">Disponibles</option>
              <option value="false">No disponibles</option>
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
    document.getElementById('filtro-categoria').addEventListener('change', (evento) => {
      categoria = evento.target.value;
      pintar();
    });
    document.getElementById('filtro-disponible').addEventListener('change', (evento) => {
      disponible = evento.target.value;
      pintar();
    });
    raiz.addEventListener('click', (evento) => {
      const editar = evento.target.closest('[data-editar]');
      const eliminar = evento.target.closest('[data-eliminar]');
      if (editar) formulario(Number(editar.dataset.editar));
      if (eliminar) eliminarProducto(Number(eliminar.dataset.eliminar));
    });
    pintar();
  }

  async function cargar() {
    const [listaProductos, listaCategorias] = await Promise.all([
      Api.get('/api/productos'),
      Api.get('/api/categorias')
    ]);
    productos = listaProductos.map(Api.mapas.producto);
    categorias = listaCategorias.map(Api.mapas.categoria);
  }

  function visibles() {
    return productos.filter((producto) => {
      const coincide = producto.nombre.toLowerCase().indexOf(texto.trim().toLowerCase()) !== -1;
      const categoriaOk = !categoria || String(producto.categoria_id) === categoria;
      const disponibleOk = disponible === '' || String(producto.disponible) === disponible;
      return coincide && categoriaOk && disponibleOk;
    });
  }

  function pintar() {
    const lista = visibles();
    document.getElementById('conteo').textContent = `${lista.length} producto(s)`;
    const filas = lista.map((producto) => {
      const categoriaItem = categorias.find((item) => item.id === producto.categoria_id);
      return {
        celdas: [
          `<span class="emoji-producto" aria-hidden="true">${producto.imagen}</span>`,
          UI.escapar(producto.nombre),
          UI.escapar(categoriaItem ? categoriaItem.nombre : 'Sin categoría'),
          UI.formatoCOP(producto.precio),
          UI.insignia(producto.disponible ? 'Disponible' : 'No disponible'),
          `<div class="acciones">
            <button type="button" class="btn btn-fantasma btn-sm" data-editar="${producto.id}">Editar</button>
            <button type="button" class="btn btn-peligro btn-sm" data-eliminar="${producto.id}">Eliminar</button>
          </div>`
        ]
      };
    });
    document.getElementById('resultado').innerHTML = UI.tabla(
      ['', 'Nombre', 'Categoría', 'Precio', 'Estado', 'Acciones'],
      filas,
      'No hay productos que coincidan con la búsqueda.'
    );
  }

  function formulario(id) {
    const producto = id ? productos.find((item) => item.id === id) : null;
    const iconos = producto && iconosBase.indexOf(producto.imagen) === -1
      ? [producto.imagen].concat(iconosBase)
      : iconosBase;

    UI.modal({
      titulo: producto ? 'Editar producto' : 'Nuevo producto',
      textoBoton: 'Guardar',
      campos: [
        { nombre: 'nombre', etiqueta: 'Nombre', tipo: 'text', requerido: true, valor: producto ? producto.nombre : '' },
        { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textarea', requerido: true, valor: producto ? producto.descripcion : '' },
        {
          nombre: 'categoria_id',
          etiqueta: 'Categoría',
          tipo: 'select',
          requerido: true,
          valor: producto ? producto.categoria_id : '',
          opciones: categorias.map((item) => ({ valor: item.id, texto: item.nombre }))
        },
        {
          nombre: 'precio',
          etiqueta: 'Precio',
          tipo: 'number',
          requerido: true,
          min: 1,
          paso: 1,
          entero: true,
          mensajeMin: 'El precio debe ser mayor que 0',
          valor: producto ? producto.precio : ''
        },
        {
          nombre: 'imagen',
          etiqueta: 'Icono',
          tipo: 'select',
          requerido: true,
          valor: producto ? producto.imagen : '',
          opciones: iconos.map((icono) => ({ valor: icono, texto: icono }))
        },
        { nombre: 'disponible', etiqueta: 'Disponible en el menú', tipo: 'checkbox', valor: producto ? producto.disponible : true }
      ],
      async alEnviar(valores) {
        if (!categorias.length) return 'Primero crea una categoría';
        const cuerpo = {
          nombre: valores.nombre,
          descripcion: valores.descripcion,
          id_categoria: Number(valores.categoria_id),
          precio: valores.precio,
          imagen: valores.imagen,
          disponible: valores.disponible
        };
        try {
          if (producto) await Api.put(`/api/productos/${producto.id}`, cuerpo);
          else await Api.post('/api/productos', cuerpo);
        } catch (error) {
          return Api.errorDeFormulario(error);
        }
        UI.toast(producto ? 'Producto actualizado' : 'Producto creado. El inventario inicia en 0', 'exito');
        await cargar();
        pintar();
      }
    });
  }

  async function eliminarProducto(id) {
    const producto = productos.find((item) => item.id === id);
    if (!producto) return;
    UI.confirmar({
      titulo: 'Eliminar producto',
      mensaje: `¿Eliminar "${producto.nombre}"? Esta acción no se puede deshacer.`,
      async alConfirmar() {
        try {
          await Api.del(`/api/productos/${id}`);
          UI.toast('Producto eliminado', 'exito');
          await cargar();
          pintar();
        } catch (error) {
          UI.toast(error.message, 'error');
        }
      }
    });
  }

  armar();
});

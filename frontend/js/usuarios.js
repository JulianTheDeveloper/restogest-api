/**
 * CRUD de usuarios. La contraseña inicial la cifra la API.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const sesion = Auth.exigir('usuarios');
  if (!sesion) return;

  const raiz = UI.montar({
    sesion,
    pagina: 'usuarios',
    titulo: 'Usuarios',
    subtitulo: 'Personal, roles y estado de acceso'
  });
  raiz.innerHTML = '<p class="texto-suave">Cargando usuarios...</p>';

  let texto = '';
  let rol = '';
  let usuarios = [];
  let roles = [];

  try {
    await cargar();
  } catch (error) {
    raiz.innerHTML = `<div class="vacio">${UI.escapar(error.message)}</div>`;
    return;
  }

  const opcionesRol = roles
    .map((item) => `<option value="${item.id}">${UI.escapar(item.nombre)}</option>`)
    .join('');

  raiz.innerHTML = `
    <section class="tarjeta">
      <div class="tarjeta-encabezado">
        <div>
          <h2>Listado de usuarios</h2>
          <p class="texto-suave" id="conteo"></p>
        </div>
        <button type="button" class="btn btn-primario" id="btn-crear">Nuevo usuario</button>
      </div>
      <div class="barra-herramientas">
        <div class="campo campo-crece">
          <label for="buscar">Buscar</label>
          <input id="buscar" type="search" placeholder="Nombre o correo">
        </div>
        <div class="campo">
          <label for="filtro-rol">Rol</label>
          <select id="filtro-rol">
            <option value="">Todos</option>
            ${opcionesRol}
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
  document.getElementById('filtro-rol').addEventListener('change', (evento) => {
    rol = evento.target.value;
    pintar();
  });
  raiz.addEventListener('click', (evento) => {
    const editar = evento.target.closest('[data-editar]');
    const eliminar = evento.target.closest('[data-eliminar]');
    if (editar) formulario(Number(editar.dataset.editar));
    if (eliminar) eliminarUsuario(Number(eliminar.dataset.eliminar));
  });
  pintar();

  async function cargar() {
    const [listaUsuarios, listaRoles] = await Promise.all([
      Api.get('/api/usuarios'),
      Api.get('/api/roles')
    ]);
    usuarios = listaUsuarios.map(Api.mapas.usuario);
    roles = listaRoles.map(Api.mapas.rol);
  }

  function formulario(id) {
    const usuario = id ? usuarios.find((item) => item.id === id) : null;
    UI.modal({
      titulo: usuario ? 'Editar usuario' : 'Nuevo usuario',
      descripcion: usuario ? '' : 'Se crea con la contraseña inicial del sistema.',
      textoBoton: 'Guardar',
      campos: [
        { nombre: 'nombre', etiqueta: 'Nombre', tipo: 'text', requerido: true, valor: usuario ? usuario.nombre : '' },
        { nombre: 'correo', etiqueta: 'Correo', tipo: 'email', requerido: true, valor: usuario ? usuario.correo : '' },
        { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', requerido: true, valor: usuario ? usuario.telefono : '' },
        {
          nombre: 'rol_id',
          etiqueta: 'Rol',
          tipo: 'select',
          requerido: true,
          valor: usuario ? usuario.rol_id : '',
          opciones: roles.map((item) => ({ valor: item.id, texto: item.nombre }))
        },
        {
          nombre: 'estado',
          etiqueta: 'Estado',
          tipo: 'select',
          requerido: true,
          valor: usuario ? usuario.estado : 'activo',
          opciones: [
            { valor: 'activo', texto: 'Activo' },
            { valor: 'inactivo', texto: 'Inactivo' }
          ]
        }
      ],
      async alEnviar(valores) {
        const cuerpo = {
          nombre: valores.nombre,
          correo: valores.correo,
          telefono: valores.telefono,
          id_rol: Number(valores.rol_id),
          estado: valores.estado
        };
        try {
          if (usuario) await Api.put(`/api/usuarios/${usuario.id}`, cuerpo);
          else await Api.post('/api/usuarios', cuerpo);
        } catch (error) {
          const fallo = Api.errorDeFormulario(error);
          if (fallo && fallo.id_rol) return { rol_id: fallo.id_rol };
          return fallo;
        }
        UI.toast(usuario ? 'Usuario actualizado' : 'Usuario creado con la contraseña inicial del sistema', 'exito');
        await cargar();
        pintar();
      }
    });
  }

  function eliminarUsuario(id) {
    const usuario = usuarios.find((item) => item.id === id);
    if (!usuario) return;
    if (id === sesion.usuarioId) {
      UI.toast('No puedes eliminar tu propio usuario', 'error');
      return;
    }
    UI.confirmar({
      titulo: 'Eliminar usuario',
      mensaje: `¿Eliminar a "${usuario.nombre}"? Esta acción no se puede deshacer.`,
      async alConfirmar() {
        try {
          await Api.del(`/api/usuarios/${id}`);
          UI.toast('Usuario eliminado', 'exito');
          await cargar();
          pintar();
        } catch (error) {
          UI.toast(error.message, 'error');
        }
      }
    });
  }

  function pintar() {
    const consulta = texto.trim().toLowerCase();
    const lista = usuarios.filter((usuario) => {
      const coincide = usuario.nombre.toLowerCase().indexOf(consulta) !== -1
        || usuario.correo.toLowerCase().indexOf(consulta) !== -1;
      const rolOk = !rol || String(usuario.rol_id) === rol;
      return coincide && rolOk;
    });
    document.getElementById('conteo').textContent = `${lista.length} usuario(s)`;
    const filas = lista.map((usuario) => ({
      celdas: [
        UI.escapar(usuario.nombre),
        UI.escapar(usuario.correo),
        UI.escapar(usuario.telefono),
        UI.escapar(usuario.rol || 'Sin rol'),
        UI.insignia(usuario.estado),
        `<div class="acciones">
          <button type="button" class="btn btn-fantasma btn-sm" data-editar="${usuario.id}">Editar</button>
          <button type="button" class="btn btn-peligro btn-sm" data-eliminar="${usuario.id}">Eliminar</button>
        </div>`
      ]
    }));
    document.getElementById('resultado').innerHTML = UI.tabla(
      ['Nombre', 'Correo', 'Teléfono', 'Rol', 'Estado', 'Acciones'],
      filas,
      'No hay usuarios que coincidan con la búsqueda.'
    );
  }
});

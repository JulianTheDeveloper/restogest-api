/**
 * Turnos del personal. Solo el administrador llega a esta pantalla.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const sesion = Auth.exigir('turnos');
  if (!sesion) return;

  const raiz = UI.montar({
    sesion,
    pagina: 'turnos',
    titulo: 'Turnos',
    subtitulo: 'Horarios del personal'
  });
  raiz.innerHTML = '<p class="texto-suave">Cargando turnos...</p>';

  let texto = '';
  let usuarioFiltro = '';
  let turnos = [];
  let usuarios = [];

  try {
    await cargar();
  } catch (error) {
    raiz.innerHTML = `<div class="vacio">${UI.escapar(error.message)}</div>`;
    return;
  }

  const opcionesUsuario = usuarios
    .map((item) => `<option value="${item.id}">${UI.escapar(item.nombre)}</option>`)
    .join('');

  raiz.innerHTML = `
    <section class="tarjeta">
      <div class="tarjeta-encabezado">
        <div>
          <h2>Listado de turnos</h2>
          <p class="texto-suave" id="conteo"></p>
        </div>
        <button type="button" class="btn btn-primario" id="btn-crear">Nuevo turno</button>
      </div>
      <div class="barra-herramientas">
        <div class="campo campo-crece">
          <label for="buscar">Buscar</label>
          <input id="buscar" type="search" placeholder="Nombre del empleado">
        </div>
        <div class="campo">
          <label for="filtro-usuario">Empleado</label>
          <select id="filtro-usuario">
            <option value="">Todos</option>
            ${opcionesUsuario}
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
  document.getElementById('filtro-usuario').addEventListener('change', (evento) => {
    usuarioFiltro = evento.target.value;
    pintar();
  });
  raiz.addEventListener('click', (evento) => {
    const editar = evento.target.closest('[data-editar]');
    const eliminar = evento.target.closest('[data-eliminar]');
    if (editar) formulario(Number(editar.dataset.editar));
    if (eliminar) eliminarTurno(Number(eliminar.dataset.eliminar));
  });
  pintar();

  async function cargar() {
    const [listaTurnos, listaUsuarios] = await Promise.all([
      Api.get('/api/turnos'),
      Api.get('/api/usuarios')
    ]);
    turnos = listaTurnos.map(Api.mapas.turno);
    usuarios = listaUsuarios.map(Api.mapas.usuario);
  }

  function formulario(id) {
    const turno = id ? turnos.find((item) => item.id === id) : null;
    UI.modal({
      titulo: turno ? 'Editar turno' : 'Nuevo turno',
      textoBoton: 'Guardar',
      campos: [
        {
          nombre: 'usuario_id',
          etiqueta: 'Empleado',
          tipo: 'select',
          requerido: true,
          valor: turno ? turno.usuario_id : '',
          opciones: usuarios.map((item) => ({ valor: item.id, texto: item.nombre }))
        },
        { nombre: 'fecha', etiqueta: 'Fecha', tipo: 'date', requerido: true, valor: turno ? turno.fecha : '' },
        { nombre: 'hora_inicio', etiqueta: 'Hora de inicio', tipo: 'time', requerido: true, valor: turno ? turno.hora_inicio : '' },
        { nombre: 'hora_fin', etiqueta: 'Hora de fin', tipo: 'time', requerido: true, valor: turno ? turno.hora_fin : '' }
      ],
      async alEnviar(valores) {
        if (valores.hora_fin <= valores.hora_inicio) {
          return { hora_fin: 'La hora de fin debe ser posterior a la hora de inicio' };
        }
        const cuerpo = {
          id_usuario: Number(valores.usuario_id),
          fecha: valores.fecha,
          hora_inicio: valores.hora_inicio,
          hora_fin: valores.hora_fin
        };
        try {
          if (turno) await Api.put(`/api/turnos/${turno.id}`, cuerpo);
          else await Api.post('/api/turnos', cuerpo);
        } catch (error) {
          const fallo = Api.errorDeFormulario(error);
          if (fallo && fallo.id_usuario) return { usuario_id: fallo.id_usuario };
          return fallo;
        }
        UI.toast(turno ? 'Turno actualizado' : 'Turno creado', 'exito');
        await cargar();
        pintar();
      }
    });
  }

  function eliminarTurno(id) {
    const turno = turnos.find((item) => item.id === id);
    if (!turno) return;
    UI.confirmar({
      titulo: 'Eliminar turno',
      mensaje: `¿Eliminar el turno de ${turno.empleado || 'este empleado'} del ${UI.formatoDia(turno.fecha)}?`,
      async alConfirmar() {
        try {
          await Api.del(`/api/turnos/${id}`);
          UI.toast('Turno eliminado', 'exito');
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
    const lista = turnos
      .filter((turno) => {
        const coincide = (turno.empleado || '').toLowerCase().indexOf(consulta) !== -1;
        const usuarioOk = !usuarioFiltro || String(turno.usuario_id) === usuarioFiltro;
        return coincide && usuarioOk;
      })
      .sort((a, b) => b.fecha.localeCompare(a.fecha) || a.hora_inicio.localeCompare(b.hora_inicio));

    document.getElementById('conteo').textContent = `${lista.length} turno(s)`;
    const filas = lista.map((turno) => ({
      celdas: [
        UI.escapar(turno.empleado || 'Sin asignar'),
        UI.escapar(UI.formatoDia(turno.fecha)),
        UI.escapar(turno.hora_inicio),
        UI.escapar(turno.hora_fin),
        `<div class="acciones">
          <button type="button" class="btn btn-fantasma btn-sm" data-editar="${turno.id}">Editar</button>
          <button type="button" class="btn btn-peligro btn-sm" data-eliminar="${turno.id}">Eliminar</button>
        </div>`
      ]
    }));
    document.getElementById('resultado').innerHTML = UI.tabla(
      ['Empleado', 'Fecha', 'Inicio', 'Fin', 'Acciones'],
      filas,
      'No hay turnos que coincidan con la búsqueda.'
    );
  }
});

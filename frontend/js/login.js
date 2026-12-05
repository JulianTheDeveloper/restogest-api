/**
 * Pantalla de ingreso. El rol se puede cargar desde la API;
 * si el servidor no responde, quedan los cuatro roles del sistema.
 */
document.addEventListener('DOMContentLoaded', () => {
  if (Auth.redirigirSiHaySesion()) return;

  const selectRol = document.getElementById('rol');
  const rolesLocales = ['Administrador', 'Mesero', 'Cocina', 'Cajero'];

  function llenarRoles(nombres) {
    const elegido = selectRol.value;
    selectRol.innerHTML = '<option value="">Selecciona un rol</option>';
    nombres.forEach((nombre) => {
      const opcion = document.createElement('option');
      opcion.value = nombre;
      opcion.textContent = nombre;
      selectRol.appendChild(opcion);
    });
    if (elegido) selectRol.value = elegido;
  }

  llenarRoles(rolesLocales);
  Api.get('/api/roles')
    .then((roles) => {
      if (Array.isArray(roles) && roles.length) llenarRoles(roles.map((rol) => rol.nombre));
    })
    .catch(() => {
      /* Se quedan los roles locales para que el formulario siga usable. */
    });

  document.querySelectorAll('[data-cuenta]').forEach((boton) => {
    boton.addEventListener('click', () => {
      const partes = boton.dataset.cuenta.split('|');
      document.getElementById('correo').value = partes[0];
      document.getElementById('clave').value = '';
      selectRol.value = partes[1];
      limpiarErrores();
      document.getElementById('clave').focus();
    });
  });

  document.getElementById('form-login').addEventListener('submit', async (evento) => {
    evento.preventDefault();
    limpiarErrores();
    const boton = evento.target.querySelector('[type="submit"]');
    boton.disabled = true;
    const resultado = await Auth.ingresar({
      correo: document.getElementById('correo').value,
      clave: document.getElementById('clave').value,
      rol: selectRol.value
    });
    boton.disabled = false;
    if (!resultado.ok) {
      const campo = document.getElementById(resultado.campo);
      if (campo) {
        campo.setAttribute('aria-invalid', 'true');
        campo.focus();
      }
      const aviso = document.getElementById(`error-${resultado.campo}`);
      if (aviso) aviso.textContent = resultado.mensaje;
      return;
    }
    location.replace(resultado.destino);
  });

  function limpiarErrores() {
    ['correo', 'clave', 'rol'].forEach((id) => {
      document.getElementById(id).removeAttribute('aria-invalid');
      document.getElementById(`error-${id}`).textContent = '';
    });
  }
});

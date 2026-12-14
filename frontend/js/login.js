/**
 * Pantalla de ingreso. El rol lo resuelve el servidor con la cuenta.
 */
document.addEventListener('DOMContentLoaded', () => {
  if (Auth.redirigirSiHaySesion()) return;

  document.querySelectorAll('[data-cuenta]').forEach((boton) => {
    boton.addEventListener('click', () => {
      document.getElementById('correo').value = boton.dataset.cuenta;
      document.getElementById('clave').value = '';
      limpiarErrores();
      document.getElementById('clave').focus();
    });
  });

  document.getElementById('form-login').addEventListener('submit', async (evento) => {
    evento.preventDefault();
    limpiarErrores();
    const boton = evento.target.querySelector('[type="submit"]');
    const texto = boton.textContent;
    boton.disabled = true;
    boton.setAttribute('aria-busy', 'true');
    boton.textContent = 'Entrando...';
    const resultado = await Auth.ingresar({
      correo: document.getElementById('correo').value,
      clave: document.getElementById('clave').value
    });
    boton.disabled = false;
    boton.removeAttribute('aria-busy');
    boton.textContent = texto;
    if (!resultado.ok) {
      const campo = document.getElementById(resultado.campo);
      if (campo) {
        campo.setAttribute('aria-invalid', 'true');
        campo.focus();
      }
      const aviso = document.getElementById(`error-${resultado.campo}`) || document.getElementById('error-clave');
      if (aviso) aviso.textContent = resultado.mensaje;
      return;
    }
    location.replace(resultado.destino);
  });

  function limpiarErrores() {
    ['correo', 'clave'].forEach((id) => {
      const campo = document.getElementById(id);
      if (campo) campo.removeAttribute('aria-invalid');
      const aviso = document.getElementById(`error-${id}`);
      if (aviso) aviso.textContent = '';
    });
  }
});

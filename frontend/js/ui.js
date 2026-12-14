/**
 * Piezas compartidas de la interfaz: menú, modales, confirmaciones,
 * avisos y formato de moneda colombiana.
 */
const UI = (() => {
  const TRAZOS = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    dashboard: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    'nuevo-pedido': '<path d="M12 5v14M5 12h14"/>',
    pedidos: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
    cocina: '<path d="M8 16c1-4 2-6 4-9 2 3 3 5 4 9"/><path d="M7 16h10"/><path d="M9 16c0 3 1.4 5 3 5s3-2 3-5"/>',
    pagos: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
    productos: '<path d="M4 11h16v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7z"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    categorias: '<path d="M20 13l-7 7-9-9V4h7z"/><circle cx="7.5" cy="7.5" r="1" fill="currentColor" stroke="none"/>',
    inventario: '<path d="M3 8l9-4 9 4-9 4-9-4z"/><path d="M3 8v8l9 4 9-4V8"/><path d="M12 12v8"/>',
    usuarios: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19c.8-2.8 2.8-4 5.5-4s4.7 1.2 5.5 4"/><circle cx="17" cy="9" r="2"/><path d="M16 19c.3-1.5 1.2-2.6 2.6-3.2"/>',
    turnos: '<circle cx="12" cy="12" r="8"/><path d="M12 8v5l3 2"/>',
    dinero: '<path d="M12 3v18"/><path d="M16.5 7.5c0-1.6-1.8-2.5-4.5-2.5S7.5 5.9 7.5 7.5 9.3 10 12 10s4.5.9 4.5 2.5S14.7 15 12 15s-4.5-.9-4.5-2.5"/>',
    alerta: '<path d="M12 4l8 14H4z"/><path d="M12 9v4"/><path d="M12 16h.01"/>',
    caja: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/>'
  };

  const CLASES_INSIGNIA = {
    pendiente: 'insignia-alerta',
    en_preparacion: 'insignia-acento',
    'en preparación': 'insignia-acento',
    servido: 'insignia-exito',
    pagado: 'insignia-neutro',
    cancelado: 'insignia-peligro',
    activo: 'insignia-exito',
    inactivo: 'insignia-neutro',
    Disponible: 'insignia-exito',
    'No disponible': 'insignia-peligro',
    'Stock bajo': 'insignia-alerta',
    Normal: 'insignia-exito'
  };

  function icono(nombre) {
    const trazo = TRAZOS[nombre] || TRAZOS.dashboard;
    return `<svg class="icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${trazo}</svg>`;
  }

  function escapar(valor) {
    return String(valor ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatoCOP(valor) {
    const numero = Math.round(Number(valor) || 0);
    const texto = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(numero);
    return `$ ${texto}`;
  }

  function formatoFecha(iso) {
    if (!iso) return '';
    const fecha = new Date(iso);
    if (Number.isNaN(fecha.getTime())) return String(iso);
    return new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' }).format(fecha);
  }

  function formatoDia(texto) {
    if (!texto) return '';
    const partes = String(texto).split('-').map(Number);
    if (partes.length < 3 || partes.some((parte) => Number.isNaN(parte))) return String(texto);
    const fecha = new Date(partes[0], partes[1] - 1, partes[2]);
    return new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium' }).format(fecha);
  }

  const ETIQUETAS = {
    pendiente: 'Pendiente',
    en_preparacion: 'En preparación',
    'en preparación': 'En preparación',
    servido: 'Servido',
    pagado: 'Pagado',
    cancelado: 'Cancelado',
    activo: 'Activo',
    inactivo: 'Inactivo'
  };

  function insignia(texto) {
    const clase = CLASES_INSIGNIA[texto] || 'insignia-neutro';
    const visible = ETIQUETAS[texto] || texto.charAt(0).toUpperCase() + texto.slice(1);
    return `<span class="insignia ${clase}">${escapar(visible)}</span>`;
  }

  const COLUMNAS_NUMERICAS = new Set(['Total', 'Monto', 'Precio', 'Stock', 'Stock mínimo']);

  function cargando(mensaje) {
    return `<div class="estado estado-carga" role="status" aria-live="polite" aria-busy="true"><span class="estado-puntos" aria-hidden="true"></span><p>${escapar(mensaje || 'Cargando...')}</p></div>`;
  }

  function estadoVacio(mensaje) {
    return `<div class="estado estado-vacio"><span class="estado-icono" aria-hidden="true">${icono('caja')}</span><p>${escapar(mensaje || 'No hay registros para mostrar.')}</p></div>`;
  }

  function estadoError(mensaje) {
    return `<div class="estado estado-error" role="alert"><span class="estado-icono" aria-hidden="true">${icono('alerta')}</span><p>${escapar(mensaje || 'No se pudo cargar la información.')}</p></div>`;
  }

  function tabla(columnas, filas, mensajeVacio) {
    if (!filas.length) return estadoVacio(mensajeVacio);
    const encabezado = columnas.map((columna) => {
      const numerica = COLUMNAS_NUMERICAS.has(columna);
      return `<th scope="col"${numerica ? ' class="num"' : ''}>${escapar(columna)}</th>`;
    }).join('');
    const cuerpo = filas.map((fila) => {
      const clase = fila.alerta ? ' class="fila-alerta"' : '';
      const celdas = fila.celdas.map((celda, indice) => {
        const numerica = COLUMNAS_NUMERICAS.has(columnas[indice]);
        return `<td${numerica ? ' class="num"' : ''}>${celda}</td>`;
      }).join('');
      return `<tr${clase}>${celdas}</tr>`;
    }).join('');
    return `<div class="tabla-contenedor"><table><thead><tr>${encabezado}</tr></thead><tbody>${cuerpo}</tbody></table></div>`;
  }

  function asegurarZonas() {
    if (!document.getElementById('zona-toast')) {
      const zona = document.createElement('div');
      zona.id = 'zona-toast';
      zona.className = 'zona-toast';
      zona.setAttribute('aria-live', 'polite');
      document.body.appendChild(zona);
    }
    if (!document.getElementById('zona-modal')) {
      const zona = document.createElement('div');
      zona.id = 'zona-modal';
      document.body.appendChild(zona);
    }
  }

  function toast(mensaje, tipo) {
    asegurarZonas();
    const aviso = document.createElement('div');
    aviso.className = `toast ${tipo === 'error' ? 'toast-error' : 'toast-exito'}`;
    aviso.setAttribute('role', tipo === 'error' ? 'alert' : 'status');
    aviso.textContent = mensaje;
    document.getElementById('zona-toast').appendChild(aviso);
    window.setTimeout(() => aviso.remove(), 3600);
  }

  function cerrarModal() {
    const zona = document.getElementById('zona-modal');
    if (zona) zona.innerHTML = '';
    document.removeEventListener('keydown', alTeclaModal);
  }

  function alTeclaModal(evento) {
    if (evento.key === 'Escape') {
      cerrarModal();
      return;
    }
    if (evento.key !== 'Tab') return;
    const zona = document.getElementById('zona-modal');
    if (!zona) return;
    const focos = [...zona.querySelectorAll('button, [href], input, select, textarea')].filter((elemento) => {
      return !elemento.disabled && elemento.tabIndex !== -1;
    });
    if (!focos.length) return;
    const primero = focos[0];
    const ultimo = focos[focos.length - 1];
    if (evento.shiftKey && document.activeElement === primero) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primero.focus();
    }
  }

  function abrirCapa(html) {
    asegurarZonas();
    const zona = document.getElementById('zona-modal');
    zona.innerHTML = html;
    document.addEventListener('keydown', alTeclaModal);
    const overlay = zona.querySelector('.modal-overlay');
    overlay.addEventListener('click', (evento) => {
      if (evento.target === overlay) cerrarModal();
    });
  }

  function htmlCampo(campo) {
    const id = `campo-${campo.nombre}`;
    if (campo.tipo === 'checkbox') {
      return `
        <label class="checkbox">
          <input type="checkbox" name="${escapar(campo.nombre)}" ${campo.valor ? 'checked' : ''}>
          ${escapar(campo.etiqueta)}
        </label>
        <p class="campo-error" id="error-${escapar(campo.nombre)}" aria-live="polite"></p>`;
    }

    let control = '';
    if (campo.tipo === 'select') {
      const opciones = (campo.opciones || []).map((opcion) => {
        const elegido = String(opcion.valor) === String(campo.valor ?? '');
        return `<option value="${escapar(opcion.valor)}" ${elegido ? 'selected' : ''}>${escapar(opcion.texto)}</option>`;
      }).join('');
      control = `<select id="${id}" name="${escapar(campo.nombre)}" aria-describedby="error-${escapar(campo.nombre)}"><option value="">Selecciona una opción</option>${opciones}</select>`;
    } else if (campo.tipo === 'textarea') {
      control = `<textarea id="${id}" name="${escapar(campo.nombre)}" aria-describedby="error-${escapar(campo.nombre)}">${escapar(campo.valor ?? '')}</textarea>`;
    } else {
      const extra = campo.tipo === 'number' ? `min="${campo.min ?? 0}" step="${campo.paso || 1}"` : '';
      control = `<input id="${id}" name="${escapar(campo.nombre)}" type="${escapar(campo.tipo || 'text')}" value="${escapar(campo.valor ?? '')}" aria-describedby="error-${escapar(campo.nombre)}" ${extra}>`;
    }

    return `
      <div class="campo">
        <label for="${id}">${escapar(campo.etiqueta)}</label>
        ${control}
        <p class="campo-error" id="error-${escapar(campo.nombre)}" aria-live="polite"></p>
      </div>`;
  }

  function leerValores(formulario, campos) {
    const valores = {};
    campos.forEach((campo) => {
      const elemento = formulario.elements[campo.nombre];
      if (campo.tipo === 'checkbox') {
        valores[campo.nombre] = Boolean(elemento.checked);
        return;
      }
      if (campo.tipo === 'number') {
        const texto = elemento.value.trim();
        valores[campo.nombre] = texto === '' ? '' : Number(texto);
        return;
      }
      valores[campo.nombre] = elemento.value.trim();
    });
    return valores;
  }

  function validarCampos(campos, valores) {
    const errores = {};
    campos.forEach((campo) => {
      if (campo.tipo === 'checkbox') return;
      const valor = valores[campo.nombre];
      const vacio = valor === '' || valor === null || valor === undefined;
      if (campo.requerido && vacio) {
        errores[campo.nombre] = 'Este campo es obligatorio';
        return;
      }
      if (vacio) return;
      if (campo.tipo === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
        errores[campo.nombre] = 'Ingresa un correo válido';
      }
      if (campo.tipo === 'tel' && !/^[0-9+\s()-]{7,15}$/.test(valor)) {
        errores[campo.nombre] = 'Ingresa un teléfono válido';
      }
      if (campo.tipo === 'number') {
        if (Number.isNaN(valor)) {
          errores[campo.nombre] = 'Ingresa un número válido';
          return;
        }
        if (campo.entero && !Number.isInteger(valor)) {
          errores[campo.nombre] = 'Ingresa un número entero';
          return;
        }
        if (campo.min !== undefined && valor < campo.min) {
          errores[campo.nombre] = campo.mensajeMin || 'El valor no es válido';
        }
      }
    });
    return errores;
  }

  function mostrarErrores(formulario, errores) {
    Object.entries(errores).forEach(([nombre, mensaje]) => {
      const elemento = formulario.elements[nombre];
      const aviso = document.getElementById(`error-${nombre}`);
      if (elemento) elemento.setAttribute('aria-invalid', 'true');
      if (aviso) aviso.textContent = mensaje;
    });
    const primero = formulario.querySelector('[aria-invalid="true"]');
    if (primero) primero.focus();
  }

  function modal({ titulo, descripcion, campos, html, textoBoton, alEnviar }) {
    if (html) {
      abrirCapa(`
        <div class="modal-overlay">
          <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
            <h2 id="modal-titulo">${escapar(titulo)}</h2>
            ${descripcion ? `<p class="texto-suave">${escapar(descripcion)}</p>` : ''}
            <div class="modal-formulario">${html}</div>
            <div class="modal-acciones">
              <button type="button" class="btn btn-primario" id="modal-cerrar">Cerrar</button>
            </div>
          </div>
        </div>`);
      document.getElementById('modal-cerrar').focus();
      document.getElementById('modal-cerrar').addEventListener('click', cerrarModal);
      return;
    }

    abrirCapa(`
      <div class="modal-overlay">
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
          <h2 id="modal-titulo">${escapar(titulo)}</h2>
          ${descripcion ? `<p class="texto-suave">${escapar(descripcion)}</p>` : ''}
          <form class="modal-formulario" id="form-modal" novalidate>
            ${campos.map(htmlCampo).join('')}
            <div class="modal-acciones">
              <button type="button" class="btn btn-fantasma" id="modal-cancelar">Cancelar</button>
              <button type="submit" class="btn btn-primario">${escapar(textoBoton || 'Guardar')}</button>
            </div>
          </form>
        </div>
      </div>`);

    const formulario = document.getElementById('form-modal');
    document.getElementById('modal-cancelar').addEventListener('click', cerrarModal);
    const primero = formulario.querySelector('input, select, textarea');
    if (primero) primero.focus();

    formulario.addEventListener('submit', async (evento) => {
      evento.preventDefault();
      formulario.querySelectorAll('[aria-invalid]').forEach((elemento) => elemento.removeAttribute('aria-invalid'));
      formulario.querySelectorAll('.campo-error').forEach((elemento) => {
        elemento.textContent = '';
      });
      const valores = leerValores(formulario, campos);
      const errores = validarCampos(campos, valores);
      if (Object.keys(errores).length) {
        mostrarErrores(formulario, errores);
        return;
      }
      const boton = formulario.querySelector('[type="submit"]');
      boton.disabled = true;
      boton.setAttribute('aria-busy', 'true');
      try {
        const resultado = await alEnviar(valores);
        if (!resultado) {
          cerrarModal();
          return;
        }
        if (typeof resultado === 'string') {
          toast(resultado, 'error');
          return;
        }
        mostrarErrores(formulario, resultado);
      } catch (error) {
        toast(error.message || 'No se pudo guardar', 'error');
      } finally {
        if (boton.isConnected) {
          boton.disabled = false;
          boton.removeAttribute('aria-busy');
        }
      }
    });
  }

  function confirmar({ titulo, mensaje, textoConfirmar, alConfirmar }) {
    abrirCapa(`
      <div class="modal-overlay">
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
          <h2 id="modal-titulo">${escapar(titulo)}</h2>
          <p>${escapar(mensaje)}</p>
          <div class="modal-acciones">
            <button type="button" class="btn btn-fantasma" id="modal-cancelar">Cancelar</button>
            <button type="button" class="btn btn-peligro" id="modal-confirmar">${escapar(textoConfirmar || 'Eliminar')}</button>
          </div>
        </div>
      </div>`);
    document.getElementById('modal-cancelar').addEventListener('click', cerrarModal);
    const boton = document.getElementById('modal-confirmar');
    boton.focus();
    boton.addEventListener('click', () => {
      cerrarModal();
      alConfirmar();
    });
  }

  function alternarMenu(abrir) {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    const boton = document.getElementById('btn-menu');
    const abierto = typeof abrir === 'boolean' ? abrir : !sidebar.classList.contains('abierto');
    sidebar.classList.toggle('abierto', abierto);
    overlay.hidden = !abierto;
    boton.setAttribute('aria-expanded', String(abierto));
    boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  }

  function montar({ sesion, pagina, titulo, subtitulo }) {
    const permitidas = Auth.PAGINAS.filter((item) => item.roles.includes(sesion.rol));
    const grupos = [];
    permitidas.forEach((item) => {
      if (!grupos.includes(item.grupo)) grupos.push(item.grupo);
    });

    let menu = '';
    grupos.forEach((grupo) => {
      if (grupos.length > 1) menu += `<p class="menu-grupo">${escapar(grupo)}</p>`;
      permitidas.filter((item) => item.grupo === grupo).forEach((item) => {
        const activo = item.id === pagina;
        menu += `<a class="menu-enlace${activo ? ' activo' : ''}" href="${item.ruta}" ${activo ? 'aria-current="page"' : ''}>${icono(item.id)}<span>${escapar(item.texto)}</span></a>`;
      });
    });

    const app = document.createElement('div');
    app.className = 'app';
    app.innerHTML = `
      <a class="saltar" href="#contenido">Saltar al contenido</a>
      <button type="button" class="overlay" id="overlay" hidden aria-label="Cerrar menú"></button>
      <aside class="sidebar" id="sidebar">
        <a class="marca" href="${Auth.inicioPorRol(sesion.rol)}">
          <img src="/assets/img/logo.svg" alt="">
          <span class="marca-texto">
            <strong>RestoGest</strong>
            <span>Gestión de restaurante</span>
          </span>
        </a>
        <nav class="menu" aria-label="Menú principal">${menu}</nav>
      </aside>
      <div class="principal">
        <header class="header">
          <div class="header-inicio">
            <button type="button" class="btn-icono btn-menu" id="btn-menu" aria-label="Abrir menú" aria-expanded="false" aria-controls="sidebar">${icono('menu')}</button>
            <div class="header-titulos">
              <h1>${escapar(titulo)}</h1>
              ${subtitulo ? `<p>${escapar(subtitulo)}</p>` : ''}
            </div>
          </div>
          <div class="header-acciones">
            <div class="usuario-chip">
              <strong>${escapar(sesion.nombre)}</strong>
              <span class="insignia insignia-neutro">${escapar(sesion.rol)}</span>
            </div>
            <button type="button" class="btn btn-fantasma" id="btn-salir">Cerrar sesión</button>
          </div>
        </header>
        <main class="contenido" id="contenido" tabindex="-1"></main>
      </div>`;

    document.body.prepend(app);
    asegurarZonas();
    document.getElementById('btn-menu').addEventListener('click', () => alternarMenu());
    document.getElementById('overlay').addEventListener('click', () => alternarMenu(false));
    document.getElementById('btn-salir').addEventListener('click', () => {
      Auth.cerrarSesion();
      location.replace('/login');
    });
    return document.getElementById('contenido');
  }

  return {
    icono,
    escapar,
    formatoCOP,
    formatoFecha,
    formatoDia,
    insignia,
    cargando,
    estadoVacio,
    estadoError,
    tabla,
    toast,
    modal,
    confirmar,
    cerrarModal,
    montar
  };
})();

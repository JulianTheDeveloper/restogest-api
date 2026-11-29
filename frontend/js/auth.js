/**
 * Sesión real contra POST /api/auth/login.
 * El token vive en localStorage y el menú sigue dependiendo del rol visible.
 */
const Auth = (() => {
  const CLAVE = 'restogest-sesion';

  const PAGINAS = [
    { id: 'dashboard', archivo: 'dashboard.html', texto: 'Dashboard', grupo: 'Operación', roles: ['Administrador', 'Mesero'] },
    { id: 'nuevo-pedido', archivo: 'nuevo-pedido.html', texto: 'Nuevo pedido', grupo: 'Operación', roles: ['Administrador', 'Mesero'] },
    { id: 'pedidos', archivo: 'pedidos.html', texto: 'Pedidos', grupo: 'Operación', roles: ['Administrador', 'Mesero', 'Cajero'] },
    { id: 'cocina', archivo: 'cocina.html', texto: 'Cocina', grupo: 'Operación', roles: ['Administrador', 'Cocina'] },
    { id: 'pagos', archivo: 'pagos.html', texto: 'Pagos', grupo: 'Operación', roles: ['Administrador', 'Cajero'] },
    { id: 'productos', archivo: 'productos.html', texto: 'Productos', grupo: 'Gestión', roles: ['Administrador'] },
    { id: 'categorias', archivo: 'categorias.html', texto: 'Categorías', grupo: 'Gestión', roles: ['Administrador'] },
    { id: 'inventario', archivo: 'inventario.html', texto: 'Inventario', grupo: 'Gestión', roles: ['Administrador'] },
    { id: 'usuarios', archivo: 'usuarios.html', texto: 'Usuarios', grupo: 'Gestión', roles: ['Administrador'] },
    { id: 'turnos', archivo: 'turnos.html', texto: 'Turnos', grupo: 'Gestión', roles: ['Administrador'] }
  ];

  function enPaginas() {
    return location.pathname.replace(/\\/g, '/').indexOf('/pages/') !== -1;
  }

  function ruta(archivo) {
    if (archivo === 'index.html') return enPaginas() ? '../index.html' : 'index.html';
    return enPaginas() ? archivo : `pages/${archivo}`;
  }

  function inicioPorRol(rol) {
    if (rol === 'Cocina') return 'cocina.html';
    if (rol === 'Cajero') return 'pedidos.html';
    return 'dashboard.html';
  }

  function obtenerSesion() {
    try {
      if (!localStorage.getItem('restogest-token')) return null;
      const crudo = localStorage.getItem(CLAVE);
      if (!crudo) return null;
      const sesion = JSON.parse(crudo);
      if (!sesion || !sesion.rol || !sesion.correo) return null;
      return sesion;
    } catch (error) {
      return null;
    }
  }

  function guardarSesion(sesion) {
    localStorage.setItem(CLAVE, JSON.stringify(sesion));
  }

  function cerrarSesion() {
    try {
      localStorage.removeItem(CLAVE);
      localStorage.removeItem('restogest-token');
    } catch (error) {
      /* sin almacenamiento */
    }
  }

  function exigir(paginaId) {
    const sesion = obtenerSesion();
    if (!sesion) {
      location.replace(ruta('index.html'));
      return null;
    }
    const pagina = PAGINAS.find((item) => item.id === paginaId);
    if (!pagina || pagina.roles.indexOf(sesion.rol) === -1) {
      location.replace(ruta(inicioPorRol(sesion.rol)));
      return null;
    }
    return sesion;
  }

  function redirigirSiHaySesion() {
    const sesion = obtenerSesion();
    if (sesion) location.replace(ruta(inicioPorRol(sesion.rol)));
    return sesion;
  }

  function correoValido(correo) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
  }

  /**
   * Valida el formulario y pide el token a la API.
   * @param {{ correo: string, clave: string, rol: string }} datos
   */
  async function ingresar(datos) {
    const limpio = String(datos.correo || '').trim().toLowerCase();
    const claveLimpia = String(datos.clave || '');
    const rolLimpio = String(datos.rol || '').trim();

    if (!limpio) return { ok: false, campo: 'correo', mensaje: 'Este campo es obligatorio' };
    if (!correoValido(limpio)) return { ok: false, campo: 'correo', mensaje: 'Ingresa un correo válido' };
    if (!claveLimpia) return { ok: false, campo: 'clave', mensaje: 'Este campo es obligatorio' };
    if (!rolLimpio) return { ok: false, campo: 'rol', mensaje: 'Este campo es obligatorio' };

    try {
      const respuesta = await Api.post('/api/auth/login', {
        correo: limpio,
        clave: claveLimpia,
        rol: rolLimpio
      });
      Api.guardarToken(respuesta.token);
      const sesion = {
        nombre: respuesta.usuario.nombre,
        correo: respuesta.usuario.correo,
        rol: respuesta.usuario.rolNombre,
        usuarioId: respuesta.usuario.id_usuario
      };
      guardarSesion(sesion);
      return { ok: true, destino: ruta(inicioPorRol(sesion.rol)) };
    } catch (error) {
      const campo = (error.data && error.data.campo) || 'clave';
      return { ok: false, campo, mensaje: error.message || 'No se pudo iniciar sesión' };
    }
  }

  return {
    PAGINAS,
    obtenerSesion,
    cerrarSesion,
    exigir,
    redirigirSiHaySesion,
    ingresar,
    ruta,
    inicioPorRol
  };
})();

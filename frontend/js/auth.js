/**
 * Sesión real contra POST /api/auth/login.
 * El rol no se elige en el formulario: llega en la respuesta y arma el menú.
 */
const Auth = (() => {
  const CLAVE = 'restogest-sesion';

  const PAGINAS = [
    { id: 'dashboard', ruta: '/dashboard', texto: 'Dashboard', grupo: 'Operación', roles: ['Administrador', 'Mesero'] },
    { id: 'nuevo-pedido', ruta: '/nuevo-pedido', texto: 'Nuevo pedido', grupo: 'Operación', roles: ['Administrador', 'Mesero'] },
    { id: 'pedidos', ruta: '/pedidos', texto: 'Pedidos', grupo: 'Operación', roles: ['Administrador', 'Mesero', 'Cajero'] },
    { id: 'cocina', ruta: '/cocina', texto: 'Cocina', grupo: 'Operación', roles: ['Administrador', 'Cocina'] },
    { id: 'pagos', ruta: '/pagos', texto: 'Pagos', grupo: 'Operación', roles: ['Administrador', 'Cajero'] },
    { id: 'productos', ruta: '/productos', texto: 'Productos', grupo: 'Gestión', roles: ['Administrador'] },
    { id: 'categorias', ruta: '/categorias', texto: 'Categorías', grupo: 'Gestión', roles: ['Administrador'] },
    { id: 'inventario', ruta: '/inventario', texto: 'Inventario', grupo: 'Gestión', roles: ['Administrador'] },
    { id: 'usuarios', ruta: '/usuarios', texto: 'Usuarios', grupo: 'Gestión', roles: ['Administrador'] },
    { id: 'turnos', ruta: '/turnos', texto: 'Turnos', grupo: 'Gestión', roles: ['Administrador'] }
  ];

  function inicioPorRol(rol) {
    if (rol === 'Cocina') return '/cocina';
    if (rol === 'Cajero') return '/pedidos';
    return '/dashboard';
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
      location.replace('/login');
      return null;
    }
    const pagina = PAGINAS.find((item) => item.id === paginaId);
    if (!pagina || pagina.roles.indexOf(sesion.rol) === -1) {
      location.replace(inicioPorRol(sesion.rol));
      return null;
    }
    return sesion;
  }

  function redirigirSiHaySesion() {
    const sesion = obtenerSesion();
    if (sesion) location.replace(inicioPorRol(sesion.rol));
    return sesion;
  }

  function correoValido(correo) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
  }

  /**
   * Valida el formulario y pide el token a la API.
   * El rol lo devuelve la cuenta; el cuerpo solo lleva correo y clave.
   * @param {{ correo: string, clave: string }} datos
   */
  async function ingresar(datos) {
    const limpio = String(datos.correo || '').trim().toLowerCase();
    const claveLimpia = String(datos.clave || '');

    if (!limpio) return { ok: false, campo: 'correo', mensaje: 'Este campo es obligatorio' };
    if (!correoValido(limpio)) return { ok: false, campo: 'correo', mensaje: 'Ingresa un correo válido' };
    if (!claveLimpia) return { ok: false, campo: 'clave', mensaje: 'Este campo es obligatorio' };

    try {
      const respuesta = await Api.post('/api/auth/login', {
        correo: limpio,
        clave: claveLimpia
      });
      Api.guardarToken(respuesta.token);
      const sesion = {
        nombre: respuesta.usuario.nombre,
        correo: respuesta.usuario.correo,
        rol: respuesta.usuario.rolNombre,
        usuarioId: respuesta.usuario.id_usuario
      };
      guardarSesion(sesion);
      return { ok: true, destino: inicioPorRol(sesion.rol) };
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
    inicioPorRol
  };
})();

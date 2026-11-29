/**
 * Cliente HTTP de RestoGest.
 * Las rutas ya empiezan por /api y la base va vacía: la petición es relativa
 * al mismo origen, en local (Express) y en Vercel.
 * Para apuntar a otro servidor, antes de cargar este archivo:
 * window.RESTOGES_API_URL = 'http://localhost:3000';
 */
const Api = (() => {
  const TOKEN = 'restogest-token';

  function urlBase() {
    if (window.RESTOGES_API_URL) return String(window.RESTOGES_API_URL).replace(/\/$/, '');
    if (location.protocol === 'file:') return 'http://localhost:3000';
    return '';
  }

  function token() {
    try {
      return localStorage.getItem(TOKEN);
    } catch (error) {
      return null;
    }
  }

  function guardarToken(valor) {
    localStorage.setItem(TOKEN, valor);
  }

  function borrarToken() {
    try {
      localStorage.removeItem(TOKEN);
    } catch (error) {
      /* El navegador puede bloquear el almacenamiento. */
    }
  }

  /**
   * @param {string} ruta
   * @param {{ method?: string, body?: object }} [opciones]
   */
  async function solicitar(ruta, opciones) {
    const config = opciones || {};
    const headers = { Accept: 'application/json' };
    if (config.body !== undefined) headers['Content-Type'] = 'application/json';
    const actual = token();
    if (actual) headers.Authorization = `Bearer ${actual}`;

    let respuesta;
    try {
      respuesta = await fetch(`${urlBase()}${ruta}`, {
        method: config.method || 'GET',
        headers,
        body: config.body !== undefined ? JSON.stringify(config.body) : undefined
      });
    } catch (error) {
      const fallo = new Error('No se pudo conectar con el servidor');
      fallo.status = 0;
      throw fallo;
    }

    let datos = {};
    const texto = await respuesta.text();
    if (texto) {
      try {
        datos = JSON.parse(texto);
      } catch (error) {
        datos = { error: texto };
      }
    }

    const esLogin = ruta.indexOf('/api/auth/login') !== -1;
    if (respuesta.status === 401 && !esLogin) {
      borrarToken();
      try {
        localStorage.removeItem('restogest-sesion');
      } catch (error) {
        /* sin sesión que borrar */
      }
      const enPaginas = location.pathname.replace(/\\/g, '/').indexOf('/pages/') !== -1;
      location.replace(enPaginas ? '../index.html' : 'index.html');
    }

    if (!respuesta.ok) {
      const fallo = new Error(datos.error || 'No se pudo completar la operación');
      fallo.status = respuesta.status;
      fallo.data = datos;
      throw fallo;
    }
    return datos;
  }

  /**
   * Convierte el error de la API en un texto o en errores por campo del formulario.
   * @param {Error & { data?: { campo?: string, detalles?: object } }} error
   */
  function errorDeFormulario(error) {
    if (error.data && error.data.detalles) return error.data.detalles;
    if (error.data && error.data.campo) return { [error.data.campo]: error.message };
    return error.message || 'No se pudo guardar';
  }

  const mapas = {
    producto(fila) {
      return {
        id: fila.id_producto,
        nombre: fila.nombre,
        descripcion: fila.descripcion || '',
        categoria_id: fila.id_categoria,
        categoria: fila.categoria || '',
        precio: Number(fila.precio),
        imagen: fila.imagen || '🍽️',
        disponible: Boolean(fila.disponible)
      };
    },
    categoria(fila) {
      return {
        id: fila.id_categoria,
        nombre: fila.nombre,
        descripcion: fila.descripcion || ''
      };
    },
    rol(fila) {
      return { id: fila.id_rol, nombre: fila.nombre, codigo: fila.codigo };
    },
    usuario(fila) {
      return {
        id: fila.id_usuario,
        nombre: fila.nombre,
        correo: fila.correo,
        telefono: fila.telefono,
        rol_id: fila.id_rol,
        rol: fila.rol_nombre || '',
        estado: fila.estado
      };
    },
    inventario(fila) {
      return {
        id: fila.id_inventario,
        producto_id: fila.id_producto,
        stock: Number(fila.stock),
        stock_minimo: Number(fila.stock_minimo),
        nombre: fila.nombre,
        imagen: fila.imagen || '🍽️',
        precio: Number(fila.precio)
      };
    },
    turno(fila) {
      return {
        id: fila.id_turno,
        usuario_id: fila.id_usuario,
        fecha: String(fila.fecha).slice(0, 10),
        hora_inicio: fila.hora_inicio,
        hora_fin: fila.hora_fin,
        empleado: fila.empleado || ''
      };
    },
    pedido(fila) {
      return {
        id: fila.id_pedido,
        usuario_id: fila.id_usuario,
        mesa: fila.numero_mesa,
        fecha: fila.fecha,
        estado: fila.estado,
        total: Number(fila.total),
        mesero: fila.mesero_nombre || 'Sin asignar',
        detalle: (fila.detalle || []).map((linea) => ({
          id: linea.id_detalle,
          producto_id: linea.id_producto,
          nombre: linea.nombre,
          cantidad: Number(linea.cantidad),
          precio_unitario: Number(linea.precio_unitario),
          subtotal: Number(linea.subtotal)
        }))
      };
    },
    pago(fila) {
      return {
        id: fila.id_pago,
        pedido_id: fila.id_pedido,
        mesa: fila.numero_mesa,
        metodo: fila.metodo,
        monto: Number(fila.monto),
        fecha: fila.fecha
      };
    }
  };

  return {
    urlBase,
    token,
    guardarToken,
    borrarToken,
    solicitar,
    errorDeFormulario,
    mapas,
    get: (ruta) => solicitar(ruta),
    post: (ruta, body) => solicitar(ruta, { method: 'POST', body }),
    put: (ruta, body) => solicitar(ruta, { method: 'PUT', body }),
    patch: (ruta, body) => solicitar(ruta, { method: 'PATCH', body }),
    del: (ruta) => solicitar(ruta, { method: 'DELETE' })
  };
})();

const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../src/app');

const SECCIONES = [
  'login',
  'dashboard',
  'nuevo-pedido',
  'pedidos',
  'cocina',
  'pagos',
  'productos',
  'categorias',
  'inventario',
  'usuarios',
  'turnos'
];

describe('direcciones limpias de la interfaz', () => {
  test('la raíz abre el ingreso', async () => {
    const respuesta = await request(app).get('/');
    expect(respuesta.status).toBe(302);
    expect(respuesta.headers.location).toBe('/login');
  });

  test.each(['/index', '/index.html'])('%s redirige al ingreso', async (ruta) => {
    const respuesta = await request(app).get(ruta);
    expect(respuesta.status).toBe(302);
    expect(respuesta.headers.location).toBe('/login');
  });

  test.each(SECCIONES)('GET /%s entrega la pantalla', async (seccion) => {
    const respuesta = await request(app).get(`/${seccion}`);
    expect(respuesta.status).toBe(200);
    expect(respuesta.headers['content-type']).toMatch(/html/);
    expect(respuesta.text).toContain('RestoGest');
    expect(respuesta.text).toContain(`/js/`);
    expect(respuesta.text).not.toContain('../js/');
    expect(respuesta.text).not.toContain('/pages/');
  });

  test('el ingreso no pide el rol', async () => {
    const respuesta = await request(app).get('/login');
    expect(respuesta.text).toContain('id="correo"');
    expect(respuesta.text).toContain('id="clave"');
    expect(respuesta.text).not.toContain('id="rol"');
    expect(respuesta.text).not.toContain('Selecciona un rol');
  });

  test.each(['/dashboard.html', '/pedidos.html', '/nuevo-pedido.html'])(
    '%s redirige a la dirección sin extensión',
    async (ruta) => {
      const respuesta = await request(app).get(ruta);
      expect(respuesta.status).toBe(302);
      expect(respuesta.headers.location).toBe(ruta.replace(/\.html$/, ''));
    }
  );

  test.each(['/pages/cocina.html', '/pages/cocina', '/pages/pagos.html'])(
    '%s sale de /pages',
    async (ruta) => {
      const respuesta = await request(app).get(ruta);
      expect(respuesta.status).toBe(302);
      const esperada = ruta.includes('pagos') ? '/pagos' : '/cocina';
      expect(respuesta.headers.location).toBe(esperada);
    }
  );

  test('GET /pages vuelve al ingreso', async () => {
    const respuesta = await request(app).get('/pages');
    expect(respuesta.status).toBe(302);
    expect(respuesta.headers.location).toBe('/login');
  });

  test('el CSS sigue disponible junto a las pantallas', async () => {
    const respuesta = await request(app).get('/css/variables.css');
    expect(respuesta.status).toBe(200);
    expect(respuesta.text).toContain('--color-primario: #9a3412');
  });

  test('una pantalla vieja desconocida vuelve al ingreso', async () => {
    const respuesta = await request(app).get('/pages/no-existe.html');
    expect(respuesta.status).toBe(302);
    expect(respuesta.headers.location).toBe('/login');
  });

  test('la paleta de marca no cambia', () => {
    const css = fs.readFileSync(path.join(__dirname, '..', 'frontend', 'css', 'variables.css'), 'utf8');
    expect(css).toContain('--color-primario: #9a3412');
    expect(css).toContain('--color-secundario: #3f2a1d');
    expect(css).toContain('--color-acento: #d97706');
    expect(css).toContain('--color-fondo: #fbf7f2');
  });
});

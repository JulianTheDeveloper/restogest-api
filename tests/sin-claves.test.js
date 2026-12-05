const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
// Se arma por partes para que esta prueba no sea quien la publique.
const CLAVE_DEMO = ['123', '456'].join('');

function archivos(carpeta, extensiones) {
  return fs.readdirSync(carpeta, { withFileTypes: true }).flatMap((entrada) => {
    const ruta = path.join(carpeta, entrada.name);
    if (entrada.isDirectory()) return archivos(ruta, extensiones);
    return extensiones.includes(path.extname(entrada.name)) ? [ruta] : [];
  });
}

describe('contraseña de demostración (DEF-03)', () => {
  const revisados = [
    ...archivos(path.join(RAIZ, 'frontend'), ['.html', '.js', '.css', '.md']),
    ...archivos(path.join(RAIZ, 'database'), ['.sql']),
    path.join(RAIZ, 'README.md')
  ];

  test('hay archivos que revisar', () => {
    expect(revisados.length).toBeGreaterThan(20);
  });

  test.each(revisados.map((ruta) => [path.relative(RAIZ, ruta), ruta]))(
    '%s no publica la contraseña',
    (nombre, ruta) => {
      expect(fs.readFileSync(ruta, 'utf8')).not.toContain(CLAVE_DEMO);
    }
  );
});

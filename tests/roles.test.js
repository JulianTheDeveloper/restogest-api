const { codigoDeRol, nombreDeRol } = require('../src/constants/roles');

describe('nombres de rol', () => {
  test('acepta el código y el nombre visible', () => {
    expect(codigoDeRol('admin')).toBe('admin');
    expect(codigoDeRol(' Administrador ')).toBe('admin');
    expect(codigoDeRol('Cocina')).toBe('cocina');
    expect(codigoDeRol('cocinero')).toBeNull();
    expect(codigoDeRol('')).toBeNull();
  });

  test('traduce el código al nombre de la interfaz', () => {
    expect(nombreDeRol('cajero')).toBe('Cajero');
    expect(nombreDeRol('mesero')).toBe('Mesero');
    expect(nombreDeRol('otro')).toBe('otro');
  });
});

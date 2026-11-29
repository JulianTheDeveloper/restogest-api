const { calcularTotal, transicionPermitida, montoCoincideConTotal } = require('../src/services/reglas-pedido.service');

describe('calcularTotal', () => {
  test('suma precio por cantidad de cada línea', () => {
    const total = calcularTotal([
      { precio: 32000, cantidad: 1 },
      { precio: 7000, cantidad: 2 }
    ]);
    expect(total).toBe(46000);
  });

  test('un pedido sin líneas totaliza 0', () => {
    expect(calcularTotal([])).toBe(0);
  });

  test('rechaza una cantidad que no sea entera y mayor que 0', () => {
    expect(() => calcularTotal([{ precio: 9000, cantidad: 0 }])).toThrow(
      'La cantidad debe ser un entero mayor que 0'
    );
  });
});

describe('transicionPermitida', () => {
  test('cocina puede pasar de pendiente a en preparación y luego a servido', () => {
    expect(transicionPermitida('pendiente', 'en_preparacion', 'cocina')).toBe(true);
    expect(transicionPermitida('en_preparacion', 'servido', 'cocina')).toBe(true);
  });

  test('el cajero puede marcar pagado un pedido servido', () => {
    expect(transicionPermitida('servido', 'pagado', 'cajero')).toBe(true);
  });

  test('no se puede saltar de pendiente a servido', () => {
    expect(() => transicionPermitida('pendiente', 'servido', 'cocina')).toThrow(
      'Transición de estado no permitida'
    );
  });

  test('un pedido pagado no vuelve a otro estado', () => {
    expect(() => transicionPermitida('pagado', 'cancelado', 'admin')).toThrow(
      'Transición de estado no permitida'
    );
  });

  test('el cajero no puede poner un pedido en preparación', () => {
    expect(() => transicionPermitida('pendiente', 'en_preparacion', 'cajero')).toThrow(
      'Tu rol no puede aplicar este estado'
    );
  });

  test('cocina no puede cobrar', () => {
    expect(() => transicionPermitida('servido', 'pagado', 'cocina')).toThrow(
      'Tu rol no puede aplicar este estado'
    );
  });
});

describe('montoCoincideConTotal', () => {
  test('acepta el mismo valor del pedido', () => {
    expect(montoCoincideConTotal(46000, 46000)).toBe(true);
  });

  test('rechaza un monto distinto', () => {
    expect(() => montoCoincideConTotal(46000, 45000)).toThrow(
      'El monto debe ser igual al total del pedido'
    );
  });
});

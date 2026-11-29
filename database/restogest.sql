-- RestoGest: esquema y datos de ejemplo.
-- Contraseña de todas las cuentas de demostración: 123456 (bcrypt).
-- Motor InnoDB y utf8mb4 para que el mismo script sirva en MySQL local
-- y en un MySQL gestionado (TiDB Cloud Starter, por ejemplo).
--
-- Local:
--   mysql -u root -p --default-character-set=utf8mb4 < database/restogest.sql
--
-- En un servicio gestionado: conéctate a la base `restogest` (créala en el
-- panel si todavía no existe). Si CREATE DATABASE o USE fallan porque el
-- usuario no tiene ese permiso, borra esas dos sentencias y ejecuta el resto
-- ya conectado a `restogest`.

CREATE DATABASE IF NOT EXISTS restogest
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE restogest;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS pagos;
DROP TABLE IF EXISTS detalle_pedido;
DROP TABLE IF EXISTS pedidos;
DROP TABLE IF EXISTS turnos;
DROP TABLE IF EXISTS inventario;
DROP TABLE IF EXISTS productos;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS usuarios;
DROP TABLE IF EXISTS roles;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE roles (
  id_rol INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(30) NOT NULL UNIQUE,
  nombre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categorias (
  id_categoria INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE,
  descripcion VARCHAR(300) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  id_rol INT NOT NULL,
  nombres VARCHAR(80) NOT NULL,
  apellidos VARCHAR(80) NOT NULL DEFAULT '',
  documento VARCHAR(20) NULL UNIQUE,
  correo VARCHAR(120) NOT NULL UNIQUE,
  telefono VARCHAR(20) NOT NULL,
  contrasena VARCHAR(255) NOT NULL,
  estado ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuarios_rol FOREIGN KEY (id_rol) REFERENCES roles (id_rol)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE productos (
  id_producto INT AUTO_INCREMENT PRIMARY KEY,
  id_categoria INT NOT NULL,
  nombre VARCHAR(120) NOT NULL UNIQUE,
  descripcion VARCHAR(500) NULL,
  precio DECIMAL(12, 2) NOT NULL,
  disponible TINYINT(1) NOT NULL DEFAULT 1,
  imagen VARCHAR(32) NOT NULL DEFAULT '🍽️',
  CONSTRAINT fk_productos_categoria FOREIGN KEY (id_categoria) REFERENCES categorias (id_categoria)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE inventario (
  id_inventario INT AUTO_INCREMENT PRIMARY KEY,
  id_producto INT NOT NULL UNIQUE,
  stock INT NOT NULL DEFAULT 0,
  stock_minimo INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_inventario_producto FOREIGN KEY (id_producto) REFERENCES productos (id_producto)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE turnos (
  id_turno INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  fecha DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  CONSTRAINT fk_turnos_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pedidos (
  id_pedido INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  numero_mesa INT NOT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado ENUM('pendiente', 'en_preparacion', 'servido', 'pagado', 'cancelado') NOT NULL DEFAULT 'pendiente',
  total DECIMAL(12, 2) NOT NULL DEFAULT 0,
  CONSTRAINT fk_pedidos_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE detalle_pedido (
  id_detalle INT AUTO_INCREMENT PRIMARY KEY,
  id_pedido INT NOT NULL,
  id_producto INT NOT NULL,
  cantidad INT NOT NULL,
  precio_unitario DECIMAL(12, 2) NOT NULL,
  CONSTRAINT fk_detalle_pedido FOREIGN KEY (id_pedido) REFERENCES pedidos (id_pedido),
  CONSTRAINT fk_detalle_producto FOREIGN KEY (id_producto) REFERENCES productos (id_producto)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pagos (
  id_pago INT AUTO_INCREMENT PRIMARY KEY,
  id_pedido INT NOT NULL UNIQUE,
  metodo ENUM('efectivo', 'tarjeta', 'transferencia') NOT NULL,
  monto DECIMAL(12, 2) NOT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pagos_pedido FOREIGN KEY (id_pedido) REFERENCES pedidos (id_pedido)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO roles (id_rol, codigo, nombre) VALUES
  (1, 'admin', 'Administrador'),
  (2, 'mesero', 'Mesero'),
  (3, 'cocina', 'Cocina'),
  (4, 'cajero', 'Cajero');

-- bcrypt de 123456. El mismo hash sirve para las cinco cuentas de demostración.
INSERT INTO usuarios (id_usuario, id_rol, nombres, apellidos, documento, correo, telefono, contrasena, estado) VALUES
  (1, 1, 'Laura', 'Gómez', '1010101010', 'admin@restogest.com', '3001112233', '$2b$10$kxfiR/RvBdiyv3gVtYCaC.WX/ktU9XdjHeJkqqfmWiXKJ/A0zqe3K', 'activo'),
  (2, 2, 'Camilo', 'Rojas', '2020202020', 'mesero@restogest.com', '3012223344', '$2b$10$kxfiR/RvBdiyv3gVtYCaC.WX/ktU9XdjHeJkqqfmWiXKJ/A0zqe3K', 'activo'),
  (3, 3, 'Andrea', 'Ruiz', '3030303030', 'cocina@restogest.com', '3023334455', '$2b$10$kxfiR/RvBdiyv3gVtYCaC.WX/ktU9XdjHeJkqqfmWiXKJ/A0zqe3K', 'activo'),
  (4, 4, 'Julián', 'Pérez', '4040404040', 'cajero@restogest.com', '3034445566', '$2b$10$kxfiR/RvBdiyv3gVtYCaC.WX/ktU9XdjHeJkqqfmWiXKJ/A0zqe3K', 'activo'),
  (5, 2, 'Valentina', 'Díaz', '5050505050', 'valentina@restogest.com', '3045556677', '$2b$10$kxfiR/RvBdiyv3gVtYCaC.WX/ktU9XdjHeJkqqfmWiXKJ/A0zqe3K', 'inactivo');

INSERT INTO categorias (id_categoria, nombre, descripcion) VALUES
  (1, 'Platos fuertes', 'Platos principales de la carta colombiana.'),
  (2, 'Entradas', 'Porciones para picar y acompañar.'),
  (3, 'Bebidas', 'Jugos naturales, gaseosas y limonadas.'),
  (4, 'Postres', 'Dulces de la casa.');

INSERT INTO productos (id_producto, id_categoria, nombre, descripcion, precio, disponible, imagen) VALUES
  (1, 1, 'Bandeja paisa', 'Frijoles, arroz, carne molida, chicharrón, huevo, aguacate y arepa.', 32000, 1, '🍛'),
  (2, 1, 'Ajiaco santafereño', 'Sopa de papa criolla, pollo, guascas y alcaparras con arroz.', 28000, 1, '🍲'),
  (3, 1, 'Churrasco', 'Corte de res a la parrilla con papas y ensalada.', 42000, 1, '🥩'),
  (4, 1, 'Sancocho de gallina', 'Caldo espeso de gallina, yuca, plátano y mazorca.', 26000, 1, '🍗'),
  (5, 2, 'Empanadas vallecaucanas', 'Tres empanadas de pipián con ají.', 9000, 1, '🥟'),
  (6, 2, 'Patacones con hogao', 'Plátano verde aplastado y frito, con hogao de la casa.', 12000, 1, '🍌'),
  (7, 2, 'Arepa de chócolo', 'Arepa dulce de maíz tierno con queso.', 8000, 1, '🌽'),
  (8, 3, 'Jugo de lulo', 'Jugo natural de lulo en agua, vaso de 16 onzas.', 7000, 1, '🧃'),
  (9, 3, 'Jugo de maracuyá', 'Jugo natural de maracuyá en agua, vaso de 16 onzas.', 7000, 1, '🥤'),
  (10, 3, 'Gaseosa Colombiana', 'Botella de 400 ml bien fría.', 4500, 1, '🥤'),
  (11, 3, 'Limonada de coco', 'Limonada de coco recién batida.', 9000, 1, '🥥'),
  (12, 4, 'Postre de tres leches', 'Bizcocho húmedo de tres leches con canela.', 11000, 1, '🍰'),
  (13, 4, 'Arroz con leche', 'Arroz con leche, pasas y canela en rama.', 8000, 1, '🍮'),
  (14, 4, 'Brownie con helado', 'Brownie tibio con una bola de helado de vainilla.', 13000, 0, '🍫');

INSERT INTO inventario (id_producto, stock, stock_minimo) VALUES
  (1, 18, 6),
  (2, 15, 6),
  (3, 10, 4),
  (4, 12, 5),
  (5, 30, 10),
  (6, 14, 6),
  (7, 2, 8),
  (8, 22, 8),
  (9, 16, 8),
  (10, 4, 12),
  (11, 20, 8),
  (12, 9, 4),
  (13, 11, 4),
  (14, 7, 3);

INSERT INTO turnos (id_usuario, fecha, hora_inicio, hora_fin) VALUES
  (1, CURDATE(), '08:00:00', '17:00:00'),
  (2, CURDATE(), '08:00:00', '16:00:00'),
  (3, CURDATE(), '10:00:00', '18:00:00'),
  (4, CURDATE(), '14:00:00', '22:00:00'),
  (2, DATE_SUB(CURDATE(), INTERVAL 1 DAY), '16:00:00', '22:00:00'),
  (3, DATE_SUB(CURDATE(), INTERVAL 1 DAY), '10:00:00', '18:00:00');

INSERT INTO pedidos (id_pedido, id_usuario, numero_mesa, fecha, estado, total) VALUES
  (1, 2, 3, NOW(), 'pagado', 46000),
  (2, 2, 5, DATE_ADD(NOW(), INTERVAL 20 MINUTE), 'pendiente', 74000),
  (3, 2, 1, DATE_ADD(NOW(), INTERVAL 35 MINUTE), 'en_preparacion', 63000),
  (4, 2, 8, DATE_ADD(NOW(), INTERVAL 50 MINUTE), 'servido', 40000),
  (5, 2, 2, DATE_SUB(NOW(), INTERVAL 1 DAY), 'cancelado', 26000),
  (6, 2, 4, DATE_SUB(NOW(), INTERVAL 1 DAY), 'pagado', 73000),
  (7, 2, 6, DATE_ADD(NOW(), INTERVAL 70 MINUTE), 'servido', 30000);

INSERT INTO detalle_pedido (id_pedido, id_producto, cantidad, precio_unitario) VALUES
  (1, 1, 1, 32000),
  (1, 8, 2, 7000),
  (2, 2, 2, 28000),
  (2, 11, 2, 9000),
  (3, 3, 1, 42000),
  (3, 6, 1, 12000),
  (3, 10, 2, 4500),
  (4, 5, 2, 9000),
  (4, 7, 1, 8000),
  (4, 9, 2, 7000),
  (5, 4, 1, 26000),
  (6, 1, 2, 32000),
  (6, 10, 2, 4500),
  (7, 12, 2, 11000),
  (7, 13, 1, 8000);

INSERT INTO pagos (id_pedido, metodo, monto, fecha) VALUES
  (1, 'efectivo', 46000, NOW()),
  (6, 'transferencia', 73000, DATE_SUB(NOW(), INTERVAL 1 DAY));

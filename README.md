# RestoGest

Sistema web para operar un restaurante pequeño o mediano: carta, pedidos, cocina, caja, inventario, usuarios y turnos. El mismo proceso de Node entrega la API y la interfaz.

La evidencia cubre la integración de los módulos con capas, seguridad, pruebas y Git.

## Arquitectura

Cada petición cruza las mismas capas. El controlador no arma SQL y el repositorio no decide reglas de negocio.

```
Navegador (frontend/)
        |
        v
src/app.js          Express: helmet, cors, JSON y archivos estáticos
        |
        v
src/routes          URL y método
        |
        v
src/middlewares     JWT, rol, validación y errores en JSON
        |
        v
src/controllers     Traduce HTTP a una llamada de servicio
        |
        v
src/services        Reglas: total del pedido, estados, cobro exacto
        |
        v
src/repositories    SQL con parámetros ?
        |
        v
MySQL restogest     Pool único en src/config/db.js
```

El pool es un singleton: `getPool()` crea la conexión la primera vez y el resto de la aplicación reutiliza esa instancia. `server.js` solo escucha el puerto; las pruebas importan `src/app.js` sin abrir el puerto.

## Tecnologías por capa

| Capa | Tecnología |
| --- | --- |
| Cliente | HTML, CSS y JavaScript. `frontend/js/api.js` usa `fetch`, guarda el token en `localStorage` y, ante un 401, vuelve al ingreso. |
| HTTP | Express 5, Helmet y CORS |
| Seguridad | bcryptjs (algoritmo bcrypt) y JSON Web Token |
| Validación y errores | Middlewares propios. Las fallas salen como `{ "error": "..." }` con 400, 401, 403, 404 o 409. |
| Negocio | Servicios en JavaScript. El total y las transiciones de estado no dependen de MySQL. |
| Datos | mysql2 con consultas parametrizadas (`?`) |
| Pruebas | Jest y Supertest. Los repositorios se simulan; no hace falta MySQL. |
| Estilo | ESLint y Prettier |

## Estructura

```
restogest-api/
├── server.js
├── src/
│   ├── app.js
│   ├── config/db.js
│   ├── constants/
│   ├── controllers/
│   ├── middlewares/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   └── utils/
├── database/restogest.sql
├── frontend/                 Interfaz (login, páginas por rol, css y js)
├── tests/
├── .env.example
└── package.json
```

La interfaz también puede vivir aparte, en la carpeta `restogest-interfaz`. La copia que sirve Express, y la que va en este repositorio, es `frontend/`.

## Instalación

Requiere Node.js 18 o superior y MySQL 8.

```bash
cd restogest-api
npm install
copy .env.example .env
```

En PowerShell el equivalente de `copy` es `Copy-Item .env.example .env`.

## Variables de entorno

| Variable | Uso |
| --- | --- |
| `PORT` | Puerto HTTP. Por defecto 3000. |
| `DB_HOST` | Servidor MySQL. |
| `DB_USER` | Usuario de la base. |
| `DB_PASSWORD` | Contraseña. No se sube al repositorio. |
| `DB_NAME` | Nombre de la base: `restogest`. |
| `JWT_SECRET` | Clave para firmar los tokens. |
| `JWT_EXPIRES` | Vigencia del token. Por defecto `8h`. |

## Crear la base de datos

El script crea las tablas, los cuatro roles y datos de ejemplo. La contraseña de las cuentas es `123456`, guardada con bcrypt.

```bash
mysql -u root -p --default-character-set=utf8mb4 < database/restogest.sql
```

En PowerShell:

```powershell
Get-Content database\restogest.sql -Raw | & "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p --default-character-set=utf8mb4
```

Volver a ejecutarlo borra y vuelve a crear las tablas de `restogest`.

## Correr la aplicación

```bash
npm start
```

Durante el desarrollo, con recarga al guardar:

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). El ingreso y las pantallas salen del mismo servidor que la API.

### Cuentas de demostración

| Correo | Rol | Contraseña |
| --- | --- | --- |
| admin@restogest.com | Administrador | 123456 |
| mesero@restogest.com | Mesero | 123456 |
| cocina@restogest.com | Cocina | 123456 |
| cajero@restogest.com | Cajero | 123456 |

`valentina@restogest.com` es una mesera inactiva: el ingreso debe rechazarse.

## Pruebas

```bash
npm test
```

Jest ejecuta `tests/` con cobertura. No usa MySQL: el login y el listado de productos reciben repositorios simulados. Las reglas del pedido (total y cambios de estado) y los middlewares de token y rol se prueban aparte.

## Endpoints

El código de rol viaja dentro del JWT: `admin`, `mesero`, `cocina` o `cajero`.

| Método | Ruta | Rol | Qué hace |
| --- | --- | --- | --- |
| GET | `/api/salud` | Público | Comprueba que el proceso responde |
| GET | `/api/roles` | Público | Lista los roles del ingreso |
| POST | `/api/auth/login` | Público | Correo, contraseña y rol. Devuelve el token |
| GET | `/api/auth/perfil` | Autenticado | Datos del token |
| GET | `/api/productos` | Autenticado | Lista la carta |
| GET | `/api/productos/:id` | Autenticado | Un producto |
| POST | `/api/productos` | admin | Crea el producto y su inventario en 0 |
| PUT | `/api/productos/:id` | admin | Actualiza el producto |
| DELETE | `/api/productos/:id` | admin | Lo elimina si no está en pedidos |
| GET | `/api/categorias` | Autenticado | Lista categorías |
| POST | `/api/categorias` | admin | Crea una categoría |
| PUT | `/api/categorias/:id` | admin | La actualiza |
| DELETE | `/api/categorias/:id` | admin | La elimina si no tiene productos |
| GET | `/api/inventario` | Autenticado | Stock y mínimo |
| PUT | `/api/inventario/:id` | admin | Ajusta stock y stock mínimo |
| GET | `/api/usuarios` | admin | Personal, sin la contraseña |
| POST | `/api/usuarios` | admin | Crea un usuario. Clave inicial 123456 |
| PUT | `/api/usuarios/:id` | admin | Actualiza datos y estado |
| DELETE | `/api/usuarios/:id` | admin | Lo elimina si no tiene pedidos ni turnos |
| GET | `/api/turnos` | admin | Horarios |
| POST | `/api/turnos` | admin | Crea un turno |
| PUT | `/api/turnos/:id` | admin | Lo actualiza |
| DELETE | `/api/turnos/:id` | admin | Lo elimina |
| GET | `/api/pedidos` | Autenticado | El mesero solo ve los suyos |
| GET | `/api/pedidos/:id` | Autenticado | Detalle. El mesero solo el propio |
| POST | `/api/pedidos` | admin, mesero | Crea el pedido y calcula el total |
| PATCH | `/api/pedidos/:id/estado` | Según el paso | Cambia el estado si la transición es válida |
| DELETE | `/api/pedidos/:id` | admin | Lo elimina si no tiene pago |
| GET | `/api/pagos` | Autenticado | Pagos registrados |
| POST | `/api/pagos` | admin, cajero | Cobra un pedido servido por el total exacto |

Estados de un pedido: `pendiente`, `en_preparacion`, `servido`, `pagado`, `cancelado`.

Transiciones permitidas:

- `pendiente` → `en_preparacion` (cocina o admin) o `cancelado` (mesero o admin)
- `en_preparacion` → `servido` (cocina o admin) o `cancelado` (mesero o admin)
- `servido` → `pagado` solo al registrar el pago (cajero o admin)
- `pagado` y `cancelado` no cambian

El mesero solo cancela pedidos que él creó. El precio de cada línea se toma de la base en el momento de crear el pedido, no del valor que envíe el navegador.

## Ambientes

| Ambiente | Cómo se usa | Base de datos |
| --- | --- | --- |
| Desarrollo | `npm run dev` con el `.env` local | MySQL `restogest` |
| Pruebas | `npm test` | Simulada con Jest. `JWT_SECRET` lo fija `tests/setup-env.js` |
| Ejecución | `npm start` | La misma MySQL del `.env` |

No hay un ambiente de producción separado en este entregable. Para llevarlo a un servidor basta con cambiar `.env` (secreto del JWT, usuario de MySQL y puerto) y no publicar ese archivo.

## Flujo de un pedido

1. El mesero entra, arma la cuenta en Nuevo pedido y la envía. Queda en `pendiente`.
2. Cocina la pasa a `en_preparacion` y después a `servido`.
3. El cajero registra el pago por el mismo total. El pedido queda en `pagado`.

## Control de versiones

No se versionan `node_modules/`, `.env` ni `coverage/`. Los mensajes de commit usan el prefijo `feat:`, `fix:`, `test:` o `docs:`.

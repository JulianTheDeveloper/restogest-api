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

El pool es un singleton: `getPool()` crea la conexión la primera vez y el resto de la aplicación reutiliza esa instancia. En Vercel el mismo módulo sigue vivo entre invocaciones, con un máximo de 5 conexiones. `server.js` solo escucha el puerto cuando se ejecuta en local (`require.main === module`). Las pruebas y `api/index.js` importan la app sin abrir el puerto.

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
├── api/index.js              Vercel: exporta Express, sin listen
├── server.js                 Local: escucha el puerto
├── vercel.json               /api hacia la función; el front sale de frontend/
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
| `PORT` | Puerto HTTP local. Por defecto 3000. En Vercel no hace falta. |
| `DB_HOST` | Servidor MySQL. |
| `DB_PORT` | Puerto MySQL. Por defecto 3306. En TiDB Cloud Starter es 4000. |
| `DB_USER` | Usuario de la base. En TiDB incluye el prefijo del clúster. |
| `DB_PASSWORD` | Contraseña. No se sube al repositorio. |
| `DB_NAME` | Nombre de la base: `restogest`. |
| `DB_SSL` | `true` activa TLS (obligatorio en TiDB). En local déjalo en `false`. |
| `JWT_SECRET` | Clave para firmar los tokens. |
| `CLAVE_INICIAL` | Contraseña con la que la API crea los usuarios nuevos. Si no se define, usa la que traía el sistema. Conviene definirla en producción. |
| `JWT_EXPIRES` | Vigencia del token. Por defecto `8h`. |

## Crear la base de datos

El script crea las tablas, los cuatro roles y datos de ejemplo. Las contraseñas de las cuentas de demostración van guardadas con bcrypt y no se publican aquí. Quien administra el entorno la define y se la entrega a quien deba entrar.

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

| Correo | Rol |
| --- | --- |
| admin@restogest.com | Administrador |
| mesero@restogest.com | Mesero |
| cocina@restogest.com | Cocina |
| cajero@restogest.com | Cajero |

La contraseña no está en el repositorio ni en la pantalla de ingreso. Los botones de la pantalla solo cargan el correo. El rol lo toma la cuenta al entrar.

`valentina@restogest.com` es una mesera inactiva: el ingreso debe rechazarse.

## Pruebas

```bash
npm test
```

Jest ejecuta `tests/` con cobertura. No usa MySQL: el login y el listado de productos reciben repositorios simulados. Las reglas del pedido (total y cambios de estado), los middlewares de token y rol, el listado de pagos por rol y el calentamiento del pool se prueban aparte. Otra prueba revisa que ningún archivo público traiga la contraseña de demostración.

La integración continua (`.github/workflows/ci.yml`) corre `npm ci`, el lint y `npm test` en cada push y en cada pull request. `master` solo recibe cambios con esa marca en verde.

### Pruebas contra la URL pública

La colección de Newman está en `tests/postman/`. Solo hace login y lecturas, y no guarda la contraseña: se pasa al ejecutarla.

```bash
npx newman run tests/postman/restogest.postman_collection.json --env-var clave=<contraseña>
```

## Proceso de trabajo

La secuencia (diseño, revisión, código, revisión, pruebas, integración continua, despliegue y verificación) está en `docs/PROCESO.md`. La lista que se pasa antes de cada commit está en `docs/LISTA_REVISION.md` y los tiempos en `docs/REGISTRO_TIEMPOS.md`.

## Endpoints

El código de rol viaja dentro del JWT: `admin`, `mesero`, `cocina` o `cajero`.

| Método | Ruta | Rol | Qué hace |
| --- | --- | --- | --- |
| GET | `/api/salud` | Público | Comprueba que el proceso responde |
| GET | `/api/salud/base` | Público | Abre o reutiliza el pool y responde cuánto tardó `SELECT 1` |
| GET | `/api/roles` | Público | Lista los roles para el formulario de usuarios |
| POST | `/api/auth/login` | Público | Correo y contraseña. El rol sale de la cuenta. Si el cuerpo trae `rol`, se ignora. Devuelve el token |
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
| POST | `/api/usuarios` | admin | Crea un usuario con la clave inicial del sistema |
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
| GET | `/api/pagos` | admin, cajero | Pagos registrados |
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
| Ejecución local | `npm start` | La misma MySQL del `.env` |
| Producción | Vercel, una sola URL pública | MySQL gestionado. Ver la sección siguiente. |

El `.env` local no se publica. En Vercel las mismas variables se cargan en el panel del proyecto.

## Flujo de un pedido

1. El mesero entra, arma la cuenta en Nuevo pedido y la envía. Queda en `pendiente`.
2. Cocina la pasa a `en_preparacion` y después a `servido`.
3. El cajero registra el pago por el mismo total. El pedido queda en `pagado`.

## Despliegue en Vercel

La API y el front quedan en la misma URL. `/` y `/login` abren el ingreso. Cada sección tiene su dirección, sin `.html` y sin `/pages/`: `/dashboard`, `/nuevo-pedido`, `/pedidos`, `/cocina`, `/pagos`, `/productos`, `/categorias`, `/inventario`, `/usuarios` y `/turnos`. Una dirección vieja como `/pages/pedidos.html` redirige a `/pedidos`. `/api/...` entra a Express. `frontend/js/api.js` pide rutas relativas que empiezan por `/api`, así que no hay que cambiar la URL entre local y producción.

`vercel.json` deja el proyecto sin framework y sin comando de build. Publica la carpeta `frontend/` en la raíz del sitio, activa `cleanUrls` para quitar `.html` y reescribe `/api/(.*)` a la función `api/index.js` (en Vercel esa función se publica en la ruta `/api`). En local, `src/app.js` sirve las mismas direcciones y `express.static` entrega el CSS, el JavaScript y el logo. En Vercel los estáticos los entrega la CDN.

Vercel no incluye MySQL. La opción gratuita más simple, de las tres habituales, es **TiDB Cloud Starter** (antes Serverless):

- Aiven ya no deja crear MySQL en el plan gratis (cerrado a servicios nuevos el 6 de noviembre de 2026; los que quedan se apagan el 21 de diciembre de 2026).
- Railway tiene plan de $0, pero la base se duerme a los pocos minutos y el crédito mensual es de 1 dólar. El primer request después de dormir suele fallar por tiempo de espera.
- TiDB Starter no pide tarjeta, trae editor SQL en el navegador y exige TLS. El esquema de RestoGest cabe de sobra en la cuota gratuita.

### 1. Crear la base en TiDB Cloud Starter

1. Entra a [tidbcloud.com](https://tidbcloud.com) y crea una cuenta. Puede ser con GitHub. No pide tarjeta para el plan Starter.
2. Crea una instancia **Starter** con compatibilidad **MySQL**. Si deja elegir región, una de AWS en el este de Estados Unidos basta.
3. Cuando pase a disponible, ábrela y pulsa **Connect**.
4. Deja el tipo de conexión en **Public**.
5. Pulsa **Generate Password** y guarda la contraseña. No se vuelve a mostrar. Si la pierdes, usa **Reset Password**.
6. Anota estos datos del cuadro de conexión. El usuario no es `root` a secas: lleva un prefijo.

| Dato | Dónde está | Ejemplo | Variable en Vercel |
| --- | --- | --- | --- |
| Host | Hostname del connection string | `gateway01.us-east-1.prod.aws.tidbcloud.com` | `DB_HOST` |
| Puerto | Siempre 4000 en Starter | `4000` | `DB_PORT` |
| Usuario | Incluye el prefijo del clúster | `3A1bCdEf.root` | `DB_USER` |
| Contraseña | La que generaste | (no la pegues en el repo) | `DB_PASSWORD` |
| Base | La crea el script | `restogest` | `DB_NAME` |
| SSL | El endpoint público solo acepta TLS | no hace falta bajar un certificado | `DB_SSL=true` |

El certificado lo firma Let's Encrypt. Node lo acepta con `DB_SSL=true`; no hay que subir un archivo `.pem`.

7. En el mismo flujo de conexión abre la lista de IP permitidas (IP Access List o Firewall) y agrega `0.0.0.0/0`. Vercel no tiene una IP fija. Si solo dejas la IP de tu casa, el sitio desplegado no podrá conectar. Con `0.0.0.0/0` también puedes importar el SQL desde tu PC.

### 2. Importar `database/restogest.sql`

El script usa InnoDB y `utf8mb4`. Trae `CREATE DATABASE` y `USE restogest`. Si el editor los rechaza, crea la base `restogest` en el panel, selecciónala, borra esas dos sentencias y ejecuta el resto.

**Desde el SQL Editor de TiDB** (lo más directo): abre **SQL Editor**, pega el contenido de `database/restogest.sql` y ejecútalo. El archivo está en UTF-8; no lo pases por un editor que lo convierta a ANSI, porque los nombres de platos llevan tildes y emojis.

**Desde MySQL Workbench**, si lo prefieres:

1. MySQL Connections → el signo `+`.
2. Hostname, puerto `4000` y el usuario completo. Guarda la contraseña.
3. En la pestaña SSL, elige **Require**.
4. Prueba la conexión. Si falla, revisa que `0.0.0.0/0` ya esté en la lista de IP.
5. File → Open SQL Script → `database/restogest.sql` → el rayo para ejecutarlo.

Para comprobar: `USE restogest;` y `SELECT correo FROM usuarios;`. Deben salir las cinco cuentas.

### 3. Importar el repositorio en Vercel

1. Entra a [vercel.com](https://vercel.com) con la misma cuenta de GitHub del repositorio.
2. Add New → Project → Import `restogest-api`.
3. Framework Preset: **Other**.
4. Build Command: vacío. Si el formulario trae uno, activa el override y bórralo.
5. Output Directory: `frontend`.
6. Root Directory: la raíz del repo. No hace falta cambiarla.
7. Environment Variables, sin comillas:

| Nombre | Valor |
| --- | --- |
| `DB_HOST` | el host de TiDB |
| `DB_PORT` | `4000` |
| `DB_USER` | el usuario con prefijo |
| `DB_PASSWORD` | la contraseña generada |
| `DB_NAME` | `restogest` |
| `DB_SSL` | `true` |
| `JWT_SECRET` | una frase larga que inventes, distinta a la del `.env.example` |
| `JWT_EXPIRES` | `8h` |

8. Deploy. Al terminar, Vercel muestra la URL, por ejemplo `https://restogest-api.vercel.app`. En Settings → General puedes renombrar el proyecto si quieres otro subdominio y el nombre está libre.

`PORT` no se configura en Vercel. El `.env` de tu máquina no se sube: `.gitignore` lo excluye.

### 4. Probar la URL pública

1. Abre la URL en el navegador. Debe salir el ingreso de RestoGest.
2. Entra con `admin@restogest.com` y su contraseña. No hay que elegir rol: la cuenta es de administrador y abre `/dashboard`.
3. Abre `https://TU-PROYECTO.vercel.app/pedidos` ya con la sesión, o entra de nuevo y navega hasta Pedidos. Recargar esa dirección no debe dar 404.
4. En Postman, `POST https://TU-PROYECTO.vercel.app/api/auth/login` con cabecera `Content-Type: application/json` y este cuerpo:

```json
{
  "correo": "admin@restogest.com",
  "clave": "<contraseña>"
}
```

La respuesta correcta es `200` con `token` y `usuario`. Un `GET` a `/api/salud` responde `{ "ok": true, "servicio": "restogest" }` sin usar la base.

Si el login responde 500, abre el deployment en Vercel → Logs. Lo más común es `DB_SSL` distinto de `true`, el usuario sin el prefijo, la base sin importar, o la lista de IP sin `0.0.0.0/0`. El primer intento a veces tarda porque la instancia Starter despierta: espera unos segundos y repite.

En local no cambia nada: `DB_SSL` se queda en `false`, el puerto en `3306` y `npm start` sigue abriendo [http://localhost:3000](http://localhost:3000). Si tu `.env` no tiene `DB_PORT` ni `DB_SSL`, el código usa esos valores por defecto.

## Control de versiones

No se versionan `node_modules/`, `.env` ni `coverage/`. Los mensajes de commit usan el prefijo `feat:`, `fix:`, `test:` o `docs:`.

## Arranque en frío

En Vercel la primera petición después de un rato sin uso tiene que arrancar la función y abrir la conexión TLS a TiDB, y puede tardar más de 3 s. Lo que se hizo:

- `api/index.js` abre la conexión a la base mientras la función arranca (`precalentar()` en `src/config/db.js`).
- El pool mantiene la conexión viva y tiene un tope de espera de 10 s.
- `.github/workflows/mantener-caliente.yml` pide `/api/salud/base` cada 10 minutos para que la función no se enfríe.

Qué no resuelve: GitHub no garantiza la hora de las ejecuciones programadas, Vercel puede reciclar la instancia cuando quiera y un despliegue nuevo siempre empieza en frío. Reduce los arranques lentos, no los elimina.

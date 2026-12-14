# Interfaz de RestoGest

Esta carpeta es el cliente web. Express la sirve en [http://localhost:3000](http://localhost:3000) junto con la API. La misma copia puede estar en `restogest-interfaz`; la que entra al repositorio y la que abre el servidor es esta. La documentación de instalación, base de datos, capas y endpoints está en el `README.md` de la raíz del repositorio.

`js/api.js` llama a la API con `fetch`. El token queda en `localStorage`. Un 401 devuelve a `/login`. El ingreso pide correo y contraseña; el rol lo devuelve la cuenta. Las pantallas se abren por su nombre (`/dashboard`, `/pedidos`, `/cocina` y el resto), sin `.html` y sin la carpeta `pages`. `js/data.js` ya no se carga: queda solo como respaldo de la interfaz sin servidor.

Las cuentas de demostración usan la contraseña que fijó quien administra el entorno. No se publica en el repositorio.

| Correo | Rol |
| --- | --- |
| admin@restogest.com | Administrador |
| mesero@restogest.com | Mesero |
| cocina@restogest.com | Cocina |
| cajero@restogest.com | Cajero |

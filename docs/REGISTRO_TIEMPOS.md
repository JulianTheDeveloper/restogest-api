# Registro de tiempos y defectos (PSP)

Los minutos salen del reloj de la sesión. Las horas son las del equipo de trabajo.

## Sesión 8: ajustes al proceso (2026)

| # | Fase PSP | Actividad | Inicio | Fin | Minutos | Defectos hallados |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Planificación | Leer la guía, revisar la base de código y el despliegue de Vercel | 23:17 | 23:19 | 2 | 0 |
| 2 | Pruebas (línea base) | Medir la API publicada antes de cambiar nada: login en frío, roles en `/api/pagos`, Jest | 23:19 | 23:20 | 1 | 2 (mesero y cocina leen los pagos; contraseña visible) |
| 3 | Diseño | Definir la nueva secuencia, la lista de revisión y la plantilla del pull request | 23:20 | 23:21 | 1 | 0 |
| 4 | Código | Integración continua y protección de `master` | 23:21 | 23:22 | 1 | 0 |
| 5 | Código y pruebas | DEF-04: rol en `GET /api/pagos`, dashboard del mesero y 5 pruebas nuevas | 23:22 | 23:22 | 1 | 1 (el dashboard del mesero habría roto con el 403) |
| 6 | Código y pruebas | DEF-03: quitar la contraseña del cliente, el README y el SQL, y vigilarlo con una prueba | 23:22 | 23:23 | 1 | 0 |
| 7 | Código y pruebas | DEF-05: calentar el pool, `/api/salud/base`, mantenimiento en caliente | 23:23 | 23:24 | 1 | 0 |
| 8 | Código y pruebas | Colección de Newman en el repositorio con el control de roles | 23:24 | 23:24 | 1 | 0 |
| 9 | Integración continua | Pull request 1: pruebas en verde y mezcla en `master` | 23:24 | 23:25 | 1 | 0 |
| 10 | Despliegue y verificación | Vercel publica; Newman, roles en `/api/pagos`, pantalla de ingreso y ráfaga de logins | 23:25 | 23:27 | 2 | 0 |

## Defectos de la sesión

| Código | Fase en que se halló | Fase en que se corrigió | Estado |
| --- | --- | --- | --- |
| DEF-03 | Pruebas | Código | Cerrado: sin contraseña en la pantalla, el cliente, el README ni el SQL |
| DEF-04 | Pruebas | Código | Cerrado: 403 para mesero y cocina, verificado en la dirección pública |
| DEF-05 | Pruebas | Código y operación | Mitigado: reduce los arranques lentos, no los elimina |

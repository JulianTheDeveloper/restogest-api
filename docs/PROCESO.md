# Proceso de desarrollo de RestoGest

Trabajo solo, así que el proceso tiene que reemplazar a un equipo que me revise. Parte del Proceso Personal de Software (PSP) y de las prácticas de calidad de ISO/IEC 25010. Esta es la secuencia que sigo desde ahora en cada cambio:

1. **Diseño.** Escribo qué voy a cambiar y qué defecto o requisito lo motiva.
2. **Revisión del diseño.** Lo repaso con la lista de `docs/LISTA_REVISION.md` antes de tocar código.
3. **Código.** Un cambio pequeño por commit, con el mensaje en español.
4. **Revisión del código.** Releo el diff completo con la misma lista.
5. **Pruebas.** `npm test` en local. Si el cambio toca un rol o una ruta, agrego su prueba.
6. **Integración continua.** Abro un pull request. GitHub Actions corre `npm ci`, el lint y `npm test`. Sin la marca verde no se mezcla.
7. **Despliegue.** Al mezclar en `master`, Vercel publica.
8. **Verificación.** Compruebo en la dirección publicada lo que cambió y lo registro.

Antes, la secuencia era diseño, código, pruebas y publicación, con la revisión en el mejor de los casos al final y sin registro de tiempos.

## Registro de tiempos y defectos

Cada sesión se anota en `docs/REGISTRO_TIEMPOS.md`: fase, minutos y defectos hallados. Los minutos se toman con el reloj, no se estiman después.

## Qué cubre cada práctica

| Práctica | Dónde queda |
| --- | --- |
| Registro de tiempo y defectos (PSP) | `docs/REGISTRO_TIEMPOS.md` |
| Revisión de diseño y de código (PSP) | `docs/LISTA_REVISION.md` y la plantilla del pull request |
| Pruebas antes de publicar | `npm test` y el flujo de `.github/workflows/ci.yml` |
| Seguridad de la información (ISO/IEC 25010) | Roles en las rutas, sin claves en el cliente ni en la documentación |
| Eficiencia del desempeño (ISO/IEC 25010) | Pool de conexiones reutilizado y calentamiento de la función |

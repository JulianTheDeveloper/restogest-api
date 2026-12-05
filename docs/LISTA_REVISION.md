# Lista de revisión antes de cada commit

Se marca antes de hacer commit y se vuelve a marcar en el pull request.

## Diseño
- [ ] Sé qué defecto o requisito resuelve este cambio.
- [ ] Sé qué roles pueden usar la ruta o la pantalla que toco.
- [ ] El cambio es lo bastante pequeño para describirlo en una línea.

## Código
- [ ] Las rutas protegidas usan `autenticar` y `permitirRoles`.
- [ ] No hay contraseñas, tokens ni claves en el código, el README o los comentarios.
- [ ] Las consultas a la base van parametrizadas.
- [ ] Los nombres y los mensajes están en español y se entienden.
- [ ] `npx eslint .` no muestra errores.

## Pruebas
- [ ] `npm test` pasa completo.
- [ ] El cambio tiene al menos una prueba que falla sin él.
- [ ] Si cambia un rol, probé un rol permitido y uno denegado.

## Publicación
- [ ] La integración continua está en verde.
- [ ] Después de publicar, comprobé el cambio en la dirección pública.
- [ ] Anoté el tiempo y los defectos en `docs/REGISTRO_TIEMPOS.md`.

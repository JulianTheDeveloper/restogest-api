/**
 * Punto de arranque. Solo abre el puerto: Express vive en src/app.js
 * para que las pruebas puedan usar la app sin escuchar.
 */
require('dotenv').config();
const app = require('./src/app');

const puerto = Number(process.env.PORT) || 3000;

app.listen(puerto, () => {
  console.log(`RestoGest en http://localhost:${puerto}`);
});

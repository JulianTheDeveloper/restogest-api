/**
 * Punto de arranque local. Express vive en src/app.js para que las
 * pruebas y Vercel (api/index.js) usen la app sin escuchar un puerto.
 */
require('dotenv').config();
const app = require('./src/app');

if (require.main === module) {
  const puerto = Number(process.env.PORT) || 3000;
  app.listen(puerto, () => {
    console.log(`RestoGest en http://localhost:${puerto}`);
  });
}

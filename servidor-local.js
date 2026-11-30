// Servidor local en Node.js puro (sin dependencias).
// Sirve /public y expone la misma API que las funciones de Vercel (/api).
const http = require('http');
const fs = require('fs');
const path = require('path');
const { leer, cambiar, esValido, usaRedis } = require('./lib/almacen.js');

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, 'public');
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function json(res, status, cuerpo) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(cuerpo));
}

function leerCuerpo(req) {
  return new Promise((resolve, reject) => {
    let datos = '';
    req.on('data', (parte) => {
      datos += parte;
      if (datos.length > 1024) { reject(new Error('Cuerpo muy grande')); req.destroy(); }
    });
    req.on('end', () => resolve(datos));
    req.on('error', reject);
  });
}

async function manejarCheck(req, res) {
  let id, done;
  try { ({ id, done } = JSON.parse(await leerCuerpo(req))); } catch { return json(res, 400, { error: 'Solicitud inválida' }); }
  if (!esValido(id, done)) return json(res, 400, { error: 'Datos inválidos' });
  try { json(res, 200, await cambiar(id, done)); } catch (e) { console.error(e); json(res, 500, { error: 'No se pudo guardar' }); }
}

function servirArchivo(pathname, res) {
  let ruta;
  try { ruta = decodeURIComponent(pathname); } catch { res.writeHead(400); return res.end(); }
  if (ruta === '/') ruta = '/index.html';
  const archivo = path.normalize(path.join(PUBLIC, ruta));
  if (!archivo.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(archivo, (err, contenido) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('No encontrado'); }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream' });
    res.end(contenido);
  });
}

http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (pathname === '/api/estado' && req.method === 'GET') {
    try { return json(res, 200, await leer()); } catch (e) { console.error(e); return json(res, 500, { error: 'No se pudo leer' }); }
  }
  if (pathname === '/api/check' && req.method === 'POST') return manejarCheck(req, res);
  if (req.method === 'GET') return servirArchivo(pathname, res);
  res.writeHead(405); res.end();
}).listen(PORT, () => {
  console.log(`Cronograma Akampar en http://localhost:${PORT} (${usaRedis ? 'Redis' : 'archivo local'})`);
});

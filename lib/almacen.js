// Almacenamiento de checks e historial.
// - En Vercel usa Upstash Redis (variables KV_REST_API_URL / KV_REST_API_TOKEN
//   o UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN).
// - En local, sin esas variables, usa el archivo data/estado.json.
const fs = require('fs');
const path = require('path');
const { CRONOGRAMA } = require('../public/cronograma.js');

const MAX_HISTORIAL = 1000;
const IDS = new Set(CRONOGRAMA.flatMap((s) => s.filas.map((f) => f.id)));

const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const K_CHECKS = 'akampar:checks';
const K_HISTORIAL = 'akampar:historial';

const esValido = (id, done) => IDS.has(id) && typeof done === 'boolean';

// ---------- Redis (Upstash REST) ----------
async function redis(comandos) {
  const r = await fetch(`${REDIS_URL}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(comandos),
  });
  if (!r.ok) throw new Error(`Redis respondió ${r.status}`);
  const resultados = await r.json();
  return resultados.map((x) => {
    if (x.error) throw new Error(x.error);
    return x.result;
  });
}

const redisStore = {
  async leer() {
    const [plano, lista] = await redis([['HGETALL', K_CHECKS], ['LRANGE', K_HISTORIAL, '0', '-1']]);
    const checks = {};
    for (let i = 0; i < (plano || []).length; i += 2) checks[plano[i]] = { at: plano[i + 1] };
    const historial = (lista || []).map((s) => JSON.parse(s));
    return { checks, historial };
  },
  async cambiar(id, done) {
    const at = new Date().toISOString();
    // HSETNX / HDEL devuelven 1 solo si de verdad cambió algo: así no se duplica el historial.
    const [cambio] = await redis([done ? ['HSETNX', K_CHECKS, id, at] : ['HDEL', K_CHECKS, id]]);
    if (cambio === 1) {
      await redis([
        ['RPUSH', K_HISTORIAL, JSON.stringify({ id, done, at })],
        ['LTRIM', K_HISTORIAL, String(-MAX_HISTORIAL), '-1'],
      ]);
    }
    return this.leer();
  },
};

// ---------- Archivo local ----------
const DATA_FILE = path.join(__dirname, '..', 'data', 'estado.json');
let cache = null;

function leerArchivo() {
  if (cache) return cache;
  try {
    const datos = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    cache = { checks: datos.checks || {}, historial: datos.historial || [] };
  } catch {
    cache = { checks: {}, historial: [] };
  }
  return cache;
}

const archivoStore = {
  async leer() { return leerArchivo(); },
  async cambiar(id, done) {
    const estado = leerArchivo();
    if (done !== Boolean(estado.checks[id])) {
      const at = new Date().toISOString();
      if (done) estado.checks[id] = { at };
      else delete estado.checks[id];
      estado.historial.push({ id, done, at });
      if (estado.historial.length > MAX_HISTORIAL) estado.historial.splice(0, estado.historial.length - MAX_HISTORIAL);
      fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
      const tmp = DATA_FILE + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(estado, null, 2));
      fs.renameSync(tmp, DATA_FILE);
    }
    return estado;
  },
};

const store = REDIS_URL && REDIS_TOKEN ? redisStore : archivoStore;

module.exports = { leer: () => store.leer(), cambiar: (id, done) => store.cambiar(id, done), esValido, usaRedis: store === redisStore };

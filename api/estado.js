// GET /api/estado — función de Vercel.
const { leer } = require('../lib/almacen.js');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método no permitido' });
  try {
    res.status(200).json(await leer());
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'No se pudo leer el estado' });
  }
};

// GET /api/estado — función de Vercel.
const { leer, errorRespuesta } = require('../lib/almacen.js');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método no permitido' });
  try {
    res.status(200).json(await leer());
  } catch (e) {
    console.error(e);
    const { codigo, cuerpo } = errorRespuesta(e);
    res.status(codigo).json(cuerpo);
  }
};

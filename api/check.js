// POST /api/check { id, done } — función de Vercel.
const { cambiar, esValido, errorRespuesta } = require('../lib/almacen.js');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  let cuerpo = req.body;
  if (typeof cuerpo === 'string') {
    try { cuerpo = JSON.parse(cuerpo); } catch { cuerpo = null; }
  }
  const { id, done } = cuerpo || {};
  if (!esValido(id, done)) return res.status(400).json({ error: 'Datos inválidos' });
  try {
    res.status(200).json(await cambiar(id, done));
  } catch (e) {
    console.error(e);
    const { codigo, cuerpo: error } = errorRespuesta(e);
    res.status(codigo).json(error);
  }
};

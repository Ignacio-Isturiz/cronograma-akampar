# Cronograma Akampar

Cronograma de 16 semanas con checklist, porcentaje de avance e historial de cambios. HTML, CSS y JavaScript puro, sin frameworks ni dependencias. El avance es compartido: todas las personas ven los mismos checks.

## Uso en local

```
npm start
```

Abre http://localhost:3000. Los checks se guardan en `data/estado.json`.

## Despliegue en Vercel

1. Importa el repositorio en Vercel (sin framework; `vercel.json` ya publica la carpeta `public`).
2. En el proyecto de Vercel: **Storage → Create → Upstash (Redis)** y conéctalo al proyecto. Eso crea las variables `KV_REST_API_URL` y `KV_REST_API_TOKEN`.
3. Vuelve a desplegar. Las funciones de `/api` guardan los checks y el historial en Redis.

## Cómo se calcula el porcentaje

- Cada semana vale 100 / 16 = 6,25 %.
- Dentro de una semana el valor se reparte por días: Lun–Mar = 2 de 5 días.
- Así, 3,2 semanas = 20 %, 8 = 50 %, 12,8 = 80 % y 16 = 100 %, que son los hitos de pago de la propuesta.
- "Semanas completadas" cuenta las semanas con todas sus filas marcadas.

## Archivos

- `public/`: la página (`index.html`, `styles.css`, `app.js`) y los datos del cronograma (`cronograma.js`).
- `api/`: funciones de Vercel (`GET /api/estado`, `POST /api/check`).
- `lib/almacen.js`: guarda en Upstash Redis si hay variables de entorno; si no, en `data/estado.json`.
- `servidor-local.js`: servidor local (Vercel no lo usa) con la misma API.

// Lógica del cronograma: checklist compartido, filtros y porcentaje por semanas.
(function () {
  const TOTAL_SEMANAS = CRONOGRAMA.length;
  const DIAS_POR_SEMANA = 5;
  const TOTAL_DIAS = TOTAL_SEMANAS * DIAS_POR_SEMANA;
  const INTERVALO_SYNC = 15000;

  let checks = {};
  let historial = [];
  let ultimaSync = null;

  // id de fila -> { semana, rango, objetivo }
  const FILAS = {};
  for (const s of CRONOGRAMA) for (const f of s.filas) FILAS[f.id] = { semana: s.semana, ...f };
  let conectado = true;
  let errorServidor = '';
  const filtros = { estado: 'todas', texto: '', desde: 1, hasta: TOTAL_SEMANAS };

  const $ = (id) => document.getElementById(id);
  const cuerpo = $('cuerpo');

  // ---------- Utilidades ----------
  const escapar = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normalizar = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const fmt = (n, dec = 1) => n.toLocaleString('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: dec });
  const hecha = (id) => Boolean(checks[id]);
  const fechaCorta = (iso) => new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
  const hora = (iso) => new Date(iso).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
  const mayuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const fechaLarga = (iso) => mayuscula(new Date(iso).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
  const claveDia = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
  const recortar = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);

  function etiquetaDia(iso) {
    const hoy = new Date();
    const ayer = new Date(); ayer.setDate(hoy.getDate() - 1);
    if (claveDia(iso) === claveDia(hoy.toISOString())) return 'Hoy · ' + fechaLarga(iso);
    if (claveDia(iso) === claveDia(ayer.toISOString())) return 'Ayer · ' + fechaLarga(iso);
    return fechaLarga(iso);
  }

  // ---------- Cálculo de avance ----------
  // Cada semana vale 100/16 = 6,25 %. Dentro de la semana se reparte por días
  // (Lun–Mar = 2 de 5 días), así 3,2 semanas = 20 %, igual que la forma de pago.
  function calcularAvance() {
    let diasHechos = 0;
    let semanasCompletas = 0;
    for (const s of CRONOGRAMA) {
      const completas = s.filas.every((f) => hecha(f.id));
      if (completas) semanasCompletas++;
      for (const f of s.filas) if (hecha(f.id)) diasHechos += f.dias;
    }
    const semanasEquiv = diasHechos / DIAS_POR_SEMANA;
    return { pct: (diasHechos / TOTAL_DIAS) * 100, semanasEquiv, semanasCompletas };
  }

  // ---------- Render ----------
  function filaVisible(semana, fila) {
    if (semana < filtros.desde || semana > filtros.hasta) return false;
    if (filtros.estado === 'pendientes' && hecha(fila.id)) return false;
    if (filtros.estado === 'completadas' && !hecha(fila.id)) return false;
    if (filtros.texto) {
      const q = normalizar(filtros.texto);
      if (!normalizar(fila.objetivo + ' ' + fila.rango).includes(q)) return false;
    }
    return true;
  }

  function renderTabla() {
    let html = '';
    for (const s of CRONOGRAMA) {
      const visibles = s.filas.filter((f) => filaVisible(s.semana, f));
      if (!visibles.length) continue;
      const semOk = s.filas.every((f) => hecha(f.id));
      visibles.forEach((f, i) => {
        const marcada = hecha(f.id);
        html += `<tr class="${i === 0 ? 'semana-inicio' : ''} ${marcada ? 'hecha' : ''}">`;
        if (i === 0) {
          html += `<td class="sem ${semOk ? 'ok' : ''}" rowspan="${visibles.length}">${s.semana}${semOk ? '<span class="ok-txt">Lista</span>' : ''}</td>`;
        }
        html += `<td class="dias">${escapar(f.rango)}</td>`;
        const fecha = marcada ? `<small class="fecha-fila">Completado el ${fechaCorta(checks[f.id].at)}</small>` : '';
        html += `<td class="obj"><span>${escapar(f.objetivo)}</span>${fecha}</td>`;
        html += `<td class="check"><input type="checkbox" class="chk" data-id="${f.id}" ${marcada ? 'checked' : ''} aria-label="Semana ${s.semana}, ${escapar(f.rango)}"></td>`;
        html += '</tr>';
      });
    }
    cuerpo.innerHTML = html;
    $('vacio').hidden = html !== '';
  }

  function renderProgreso() {
    const { pct, semanasEquiv, semanasCompletas } = calcularAvance();
    const redondeado = Math.round(pct * 10) / 10;
    $('relleno').style.width = pct + '%';
    $('barra').setAttribute('aria-valuenow', redondeado);
    $('pct').textContent = fmt(redondeado) + '%';
    $('equiv').textContent = `Equivale a ${fmt(semanasEquiv)} de ${TOTAL_SEMANAS} semanas de trabajo`;
    $('semanas').textContent = `${semanasCompletas}/${TOTAL_SEMANAS}`;

    let siguienteMarcado = false;
    $('hitos').innerHTML = HITOS.map((h) => {
      const logrado = semanasEquiv + 1e-9 >= h.semanas;
      let clase = logrado ? 'logrado' : '';
      if (!logrado && !siguienteMarcado) { clase = 'siguiente'; siguienteMarcado = true; }
      return `<li class="${clase}"><span class="icono" aria-hidden="true"></span>
        <span><strong>${h.pct}% · ${escapar(h.nombre)}</strong></span>
        <span class="meta">${fmt(h.semanas)} sem${logrado ? ' ✓' : ''}</span></li>`;
    }).join('');
  }

  function descripcion(ev) {
    const f = FILAS[ev.id];
    return f ? `Semana ${f.semana} · ${f.rango}` : ev.id;
  }

  function renderHistorial() {
    const eventos = historial.filter((ev) => FILAS[ev.id]).slice().reverse();
    if (!eventos.length) {
      $('ultima').innerHTML = '<span class="que">Todavía no hay cambios.</span>';
      $('historial').innerHTML = '<p class="sin-cambios">Aquí aparecerá cada check que se marque o desmarque, agrupado por día.</p>';
      return;
    }

    const u = eventos[0];
    $('ultima').innerHTML = `<span class="cuando">${escapar(fechaLarga(u.at))}, ${hora(u.at)}</span>
      <span class="que">${u.done ? 'Se marcó' : 'Se desmarcó'} ${escapar(descripcion(u))}</span>`;

    // Agrupar por día (más reciente primero).
    const dias = [];
    for (const ev of eventos) {
      const clave = claveDia(ev.at);
      if (!dias.length || dias[dias.length - 1].clave !== clave) dias.push({ clave, at: ev.at, eventos: [] });
      dias[dias.length - 1].eventos.push(ev);
    }

    $('historial').innerHTML = dias.map((d) => `
      <section class="dia">
        <h4>${escapar(etiquetaDia(d.at))}</h4>
        <ul>${d.eventos.map((ev) => `
          <li class="${ev.done ? 'marco' : 'desmarco'}">
            <span class="punto" aria-hidden="true">${ev.done ? '✓' : '–'}</span>
            <span><strong>${ev.done ? 'Marcó' : 'Desmarcó'} ${escapar(descripcion(ev))}</strong>
              <span class="hora">· ${hora(ev.at)}</span>
              <span class="obj-corto">${escapar(recortar(FILAS[ev.id].objetivo, 70))}</span></span>
          </li>`).join('')}
        </ul>
      </section>`).join('');
  }

  function renderSync() {
    const el = $('sync');
    if (!conectado) {
      el.textContent = errorServidor || 'Sin conexión con el servidor. Los cambios no se están guardando.';
      el.classList.add('error');
    } else if (ultimaSync) {
      el.textContent = 'Sincronizado ' + ultimaSync.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
      el.classList.remove('error');
    }
  }

  function renderBadge() {
    let n = 0;
    if (filtros.estado !== 'todas') n++;
    if (filtros.texto) n++;
    if (filtros.desde !== 1 || filtros.hasta !== TOTAL_SEMANAS) n++;
    $('badge').hidden = n === 0;
    $('badge').textContent = n;
  }

  function render() {
    renderTabla();
    renderProgreso();
    renderHistorial();
    renderSync();
    renderBadge();
  }

  // ---------- Servidor ----------
  async function mensajeError(r) {
    try { return (await r.json()).mensaje || ''; } catch { return ''; }
  }

  function aplicarEstado(datos) {
    checks = datos.checks || {};
    historial = datos.historial || [];
  }

  async function cargar() {
    try {
      const r = await fetch('/api/estado', { cache: 'no-store' });
      if (!r.ok) throw new Error(await mensajeError(r));
      aplicarEstado(await r.json());
      conectado = true;
      errorServidor = '';
      ultimaSync = new Date();
    } catch (e) {
      conectado = false;
      errorServidor = e.message;
    }
    render();
  }

  async function marcar(id, done) {
    const anterior = { ...checks };
    if (done) checks[id] = { at: new Date().toISOString() };
    else delete checks[id];
    render();
    try {
      const r = await fetch('/api/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, done }),
      });
      if (!r.ok) throw new Error(await mensajeError(r));
      aplicarEstado(await r.json());
      conectado = true;
      errorServidor = '';
      ultimaSync = new Date();
    } catch (e) {
      checks = anterior;
      conectado = false;
      errorServidor = e.message;
      aviso('No se pudo guardar el cambio. ' + (e.message || 'Revisa la conexión e inténtalo de nuevo.'));
    }
    render();
  }

  let temporizadorAviso;
  function aviso(texto) {
    const t = $('toast');
    t.textContent = texto;
    t.hidden = false;
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => { t.hidden = true; }, 4000);
  }

  // ---------- Eventos ----------
  cuerpo.addEventListener('change', (e) => {
    if (e.target.matches('.chk')) marcar(e.target.dataset.id, e.target.checked);
  });

  const btnFiltros = $('btnFiltros');
  btnFiltros.addEventListener('click', () => {
    const abierto = btnFiltros.getAttribute('aria-expanded') === 'true';
    btnFiltros.setAttribute('aria-expanded', String(!abierto));
    $('panelFiltros').hidden = abierto;
  });

  const opciones = CRONOGRAMA.map((s) => `<option value="${s.semana}">${s.semana}</option>`).join('');
  $('fDesde').innerHTML = opciones;
  $('fHasta').innerHTML = opciones;
  $('fHasta').value = TOTAL_SEMANAS;

  $('fTexto').addEventListener('input', (e) => { filtros.texto = e.target.value.trim(); render(); });
  document.querySelectorAll('input[name="estado"]').forEach((r) =>
    r.addEventListener('change', (e) => { filtros.estado = e.target.value; render(); }));
  $('fDesde').addEventListener('change', (e) => {
    filtros.desde = Number(e.target.value);
    if (filtros.desde > filtros.hasta) { filtros.hasta = filtros.desde; $('fHasta').value = filtros.hasta; }
    render();
  });
  $('fHasta').addEventListener('change', (e) => {
    filtros.hasta = Number(e.target.value);
    if (filtros.hasta < filtros.desde) { filtros.desde = filtros.hasta; $('fDesde').value = filtros.desde; }
    render();
  });
  $('btnLimpiar').addEventListener('click', () => {
    Object.assign(filtros, { estado: 'todas', texto: '', desde: 1, hasta: TOTAL_SEMANAS });
    $('fTexto').value = '';
    document.querySelector('input[name="estado"][value="todas"]').checked = true;
    $('fDesde').value = 1;
    $('fHasta').value = TOTAL_SEMANAS;
    render();
  });

  // Marcas de los hitos de pago sobre la barra (20 %, 50 %, 80 %).
  $('marcas').innerHTML = HITOS.filter((h) => h.pct < 100)
    .map((h) => `<span class="marca-hito" style="left:${h.pct}%" title="${h.pct}% · ${escapar(h.nombre)}"></span>`).join('');

  // Traer cambios de otras personas cada 15 s y al volver a la pestaña.
  setInterval(() => { if (!document.hidden) cargar(); }, INTERVALO_SYNC);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) cargar(); });

  render();
  cargar();
})();

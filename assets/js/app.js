/* Powerlifting Cantabria — lógica de la web.
   Los datos se leen de los archivos CSV de la carpeta /data.
   Para añadir resultados, atletas o noticias NO hace falta tocar este archivo. */
(function () {
  'use strict';

  /* ---------- Menú, cabecera y pie (comunes a todas las páginas) ---------- */
  const PAGINAS = [
    ['index.html', 'Inicio'], ['equipo.html', 'El equipo'], ['atletas.html', 'Atletas'],
    ['palmares.html', 'Palmarés'], ['resultados.html', 'Resultados'], ['galeria.html', 'Galería'],
    ['noticias.html', 'Noticias'], ['contacto.html', 'Contacto'], ['empieza.html', '¿Qué es el powerlifting?']
  ];
  const pagina = document.body.dataset.pagina || '';
  const actual = (location.pathname.split('/').pop() || 'index.html');

  function cabecera() {
    const h = document.createElement('header');
    h.className = 'cabecera';
    h.innerHTML = `<div class="envoltura">
      <a class="marca" href="index.html" aria-label="Powerlifting Cantabria, inicio">
        <img src="assets/img/logo-160.webp" alt="" width="46" height="46">
        <span>Powerlifting<small>Cantabria</small></span></a>
      <button class="boton-menu" aria-expanded="false" aria-controls="menu">Menú</button>
      <nav class="menu" id="menu" aria-label="Principal"><ul>
        ${PAGINAS.map(([u, t]) => `<li${u === 'empieza.html' ? ' class="menu-destacado"' : ''}><a href="${u}"${(u === actual || (u === 'atletas.html' && actual === 'atleta.html')) ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}
      </ul></nav></div>`;
    document.body.prepend(h);
    const salto = document.createElement('a');
    salto.className = 'saltar'; salto.href = '#contenido'; salto.textContent = 'Saltar al contenido';
    document.body.prepend(salto);
    const b = h.querySelector('.boton-menu'), m = h.querySelector('.menu');
    b.addEventListener('click', () => {
      const ab = m.classList.toggle('abierto');
      b.setAttribute('aria-expanded', ab); b.textContent = ab ? 'Cerrar' : 'Menú';
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && m.classList.contains('abierto')) { b.click(); b.focus(); } });
  }
  function pie(club) {
    const f = document.createElement('footer');
    f.className = 'pie';
    f.innerHTML = `<div class="envoltura">
      <div><img class="escudo-pie" src="assets/img/logo-160.webp" alt="Escudo de Powerlifting Cantabria" width="88" height="88" loading="lazy"><h2>${esc(club.nombre || 'Powerlifting Cantabria')}</h2>
        <p>${esc(club.lema || '')}</p>
        <p>Club afiliado a la <a href="https://powerliftingspain.es/">Asociación Española de Powerlifting</a>.</p></div>
      <div><h2>Secciones</h2><ul>${PAGINAS.map(([u, t]) => `<li><a href="${u}">${t}</a></li>`).join('')}<li><a href="fuentes.html">Fuentes y método</a></li></ul></div>
      <div><h2>Contacto</h2><ul>
        ${club.email ? `<li><a href="mailto:${esc(club.email)}">${esc(club.email)}</a></li>` : ''}
        ${club.instagram ? `<li><a href="https://www.instagram.com/${esc(club.instagram)}/">Instagram @${esc(club.instagram)}</a></li>` : ''}
        <li>${esc(club.ubicacion || 'Cantabria')}</li></ul></div>
      <p class="legal">Resultados obtenidos de las actas oficiales publicadas por la AEP. Si detectas un error, <a href="contacto.html">escríbenos</a>.</p>
    </div>`;
    document.body.append(f);
  }

  /* ---------- Utilidades ---------- */
  function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function parseCSV(txt) {
    const filas = []; let fila = [], campo = '', comillas = false;
    txt = txt.replace(/^﻿/, '');
    for (let i = 0; i < txt.length; i++) {
      const c = txt[i];
      if (comillas) {
        if (c === '"') { if (txt[i + 1] === '"') { campo += '"'; i++; } else comillas = false; }
        else campo += c;
      } else if (c === '"') comillas = true;
      else if (c === ',') { fila.push(campo); campo = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; fila.push(campo); campo = ''; if (fila.some(x => x !== '')) filas.push(fila); fila = []; }
      else campo += c;
    }
    fila.push(campo); if (fila.some(x => x !== '')) filas.push(fila);
    const cab = (filas.shift() || []).map(s => s.trim());
    return filas.map(f => Object.fromEntries(cab.map((k, i) => [k, (f[i] ?? '').trim()])));
  }
  const cache = {};
  function csv(nombre) { return cache[nombre] || (cache[nombre] = fetch('data/' + nombre, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(nombre); return r.text(); }).then(parseCSV)); }
  async function datos() {
    const [clubF, atletas, comps, res, logros, noticias, galeria] = await Promise.all(
      ['club.csv', 'atletas.csv', 'competiciones.csv', 'resultados.csv', 'logros.csv', 'noticias.csv', 'galeria.csv'].map(n => csv(n).catch(() => [])));
    const club = Object.fromEntries(clubF.map(r => [r.clave, r.valor]));
    const A = Object.fromEntries(atletas.filter(a => a.visible !== 'no').map(a => [a.id, a]));
    const C = Object.fromEntries(comps.map(c => [c.id, c]));
    const R = res.filter(r => A[r.atleta_id] && C[r.competicion_id]).map(r => ({
      ...r, A: A[r.atleta_id], C: C[r.competicion_id],
      S: num(r.sentadilla), B: num(r.press_banca), D: num(r.peso_muerto), T: num(r.total), GL: num(r.puntos_gl),
      pos: /^\d+$/.test(r.posicion) ? +r.posicion : null
    }));
    return { club, A, C, R, logros, noticias, galeria, atletas: Object.values(A), comps };
  }
  function num(v) { if (v === '' || v == null) return null; const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; }
  function kg(n) { return n == null ? '' : (Math.round(n * 10) / 10).toLocaleString('es-ES', { maximumFractionDigits: 1 }); }
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];
  const MESES_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function fecha(f, largo) {
    if (!f) return ''; const [y, m, d] = f.split('-');
    if (!m) return y;
    return largo ? `${+d} de ${MESES_L[m - 1]} de ${y}` : `${+d} ${MESES[m - 1]} ${y}`;
  }

  /* Medallas por movimiento (logros tipo «medalla»), agrupadas por atleta y competición */
  const MOV = [['sentadilla', 'SQ', 'Sentadilla'], ['press banca', 'BP', 'Press banca'], ['peso muerto', 'DL', 'Peso muerto']];
  const METAL = { Oro: 1, Plata: 2, Bronce: 3 };
  function gruposMovimiento(d, filtro) {
    const g = {};
    d.logros.filter(l => l.tipo === 'medalla' && l.verificado === 'si' && (!filtro || filtro(l))).forEach(l => {
      const m = /^(Oro|Plata|Bronce) en (sentadilla|press banca|peso muerto)/.exec(l.titulo);
      if (!m) return;
      const k = l.atleta_id + '|' + l.competicion_id;
      (g[k] = g[k] || { f: l.fecha, a: d.A[l.atleta_id], c: d.C[l.competicion_id], cat: (/Categoría ([^.]+)\./.exec(l.detalle) || [])[1] || '', fuente: l.fuente, m: {} }).m[m[2]] = METAL[m[1]];
    });
    return Object.values(g).map(x => {
      const porMetal = [1, 2, 3].map(p => MOV.filter(([n]) => x.m[n] === p).map(([n]) => n)).map((ls, i) => ls.length ? `${['Oro', 'Plata', 'Bronce'][i]} en ${ls.length === 3 ? 'los tres movimientos' : ls.join(' y ')}` : '').filter(Boolean);
      x.texto = porMetal.map((t, i) => i ? t.charAt(0).toLowerCase() + t.slice(1) : t).join('; ');
      x.chips = `<span class="chips chips-mov">${MOV.filter(([n]) => x.m[n]).map(([n, l, t]) => `<span class="medalla m${x.m[n]}" title="${['', 'Oro', 'Plata', 'Bronce'][x.m[n]]} en ${n}" aria-label="${['', 'Oro', 'Plata', 'Bronce'][x.m[n]]} en ${n}">${l}</span>`).join('')}</span>`;
      x.comp = x.c ? x.c.nombre.replace(/^(XIII|XV|44º) /, '') : '';
      return x;
    }).sort((a, b) => b.f.localeCompare(a.f));
  }
  function medalla(r) {
    if (r.pos == null) return `<span class="medalla" title="${esc(r.posicion === 'DQ' ? 'Sin total válido' : r.posicion)}">${esc(r.posicion === 'DQ' ? '—' : r.posicion)}</span>`;
    const cl = r.pos <= 3 ? ` m${r.pos}` : '';
    return `<span class="medalla${cl}" aria-label="Puesto ${r.pos}">${r.pos}</span>`;
  }
  function nivel(c) { return `<span class="nivel n-${esc(c.nivel)}" title="${esc(c.ambito)}">${esc(c.nivel)}</span>`; }
  function iniciales(a) {
    if (a.foto) return `<img src="${esc(a.foto)}" alt="" loading="lazy" width="104" height="104">`;
    const p = a.nombre.split(' '); return esc((p[0][0] || '') + (p[1] ? p[1][0] : ''));
  }
  const esPodio = r => r.pos != null && r.pos <= 3;
  const genero = (a, m, f) => a.sexo === 'F' ? f : m;
  function tituloCampeon(r) {
    const c = r.C, f = r.A.sexo === 'F';
    if (c.nivel === 'AEP-1') {
      if (/^Copa/i.test(c.nombre)) return `${f ? 'Ganadora' : 'Ganador'} de la ${c.nombre}`;
      const d = r.division === 'Open' ? (f ? 'absoluta' : 'absoluto') : r.division.toLowerCase().replace('master 1', 'máster');
      return `${f ? 'Campeona' : 'Campeón'} de España ${d}`;
    }
    return null;
  }
  function mejor(rs, k) { let m = null; rs.forEach(r => { if (r[k] != null && r[k] > 0 && (!m || r[k] > m[k])) m = r; }); return m; }
  function ultimo(rs) { return rs.slice().sort((a, b) => b.fecha.localeCompare(a.fecha))[0]; }
  function grupoPeso(w) { return w; }
  function ordenPeso(w) { const n = parseFloat(String(w).replace(/[^\d.]/g, '')); return (String(w).includes('+') ? 1000 : 0) + n; }
  function q(s, el = document) { return el.querySelector(s); }
  function error(el, e) { el.innerHTML = `<p class="aviso">No se han podido cargar los datos. Si estás viendo la web en tu ordenador abriendo el archivo directamente, usa un servidor local o la versión publicada (consulta la guía de mantenimiento).</p>`; console.error(e); }
  function opciones(sel, valores, todo) {
    sel.innerHTML = `<option value="">${todo}</option>` + valores.map(v => Array.isArray(v) ? `<option value="${esc(v[0])}">${esc(v[1])}</option>` : `<option>${esc(v)}</option>`).join('');
  }
  function leerURL() { return Object.fromEntries(new URLSearchParams(location.search)); }
  function escribirURL(obj) {
    const p = new URLSearchParams(Object.entries(obj).filter(([, v]) => v));
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
  }
  const normal = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  /* ---------- Tabla de resultados (compartida) ---------- */
  function filaResultado(r, opc = {}) {
    const c = r.C;
    const mov = (k, et) => r[k] == null ? `<td class="num mov vacia"></td>` : `<td class="num mov m-${k.toLowerCase()}" data-et="${et}">${kg(r[k])}</td>`;
    return `<tr>
      <td class="pos">${medalla(r)}</td>
      ${opc.sinAtleta ? '' : `<td class="atl"><a href="atleta.html?id=${esc(r.atleta_id)}">${esc(r.A.nombre)}</a></td>`}
      <td class="comp"><a href="${esc(c.enlace_acta || c.enlace_aep)}" title="Ver el acta oficial">${esc(c.nombre)}</a>
        <span class="sub">${fecha(r.fecha)}, ${esc(c.lugar)} ${nivel(c)}</span>${r.nota ? `<span class="nota">${esc(r.nota)}</span>` : ''}</td>
      <td class="cat">${esc(r.categoria_peso)} kg, ${esc(r.division)}</td>
      ${mov('S', 'SQ')}${mov('B', 'BP')}${mov('D', 'DL')}
      <td class="num total">${r.T != null ? kg(r.T) : '—'}</td>
    </tr>`;
  }
  function tablaResultados(rs, opc = {}) {
    return `<div class="tabla-envoltura"><table class="resultados">
      ${opc.caption ? `<caption class="oculto">${esc(opc.caption)}</caption>` : ''}
      <thead><tr><th scope="col">Puesto</th>${opc.sinAtleta ? '' : '<th scope="col">Atleta</th>'}<th scope="col">Competición</th><th scope="col">Categoría</th>
      <th scope="col" class="num">Sentadilla</th><th scope="col" class="num">Banca</th><th scope="col" class="num">Peso muerto</th><th scope="col" class="num">Total</th></tr></thead>
      <tbody>${rs.map(r => filaResultado(r, opc)).join('')}</tbody></table></div>`;
  }

  /* ---------- Páginas ---------- */
  const PAG = {};

  PAG.inicio = async d => {
    const { club, R, noticias, logros } = d;
    const pres = q('#presentacion'); if (pres && club.presentacion) pres.textContent = club.presentacion;
    // Logros destacados: títulos nacionales, podios internacionales y récords
    const items = [];
    R.filter(r => r.C.nivel === 'AEP-1' && r.pos === 1).sort((a, b) => b.fecha.localeCompare(a.fecha))
      .forEach(r => items.push([r.A.nombre, `${tituloCampeon(r)}, ${r.categoria_peso} kg, ${r.temporada}`]));
    R.filter(r => r.C.nivel === 'EPF' && esPodio(r)).forEach(r => items.unshift([r.A.nombre, `${['', 'Oro', 'Plata', 'Bronce'][r.pos]} en el ${r.C.nombre.replace(' (EPF)', '')}, ${r.temporada}`]));
    const rec = logros.filter(l => l.tipo === 'record' && l.verificado === 'si');
    if (rec.length) items.push([`${rec.length} récords de España`, 'Vigentes en el registro oficial de la AEP']);
    q('#destacados').innerHTML = items.slice(0, 6).map(([a, b]) => `<li><strong>${esc(a)}</strong><span>${esc(b)}</span></li>`).join('');
    // Noticias
    q('#ultimas-noticias').innerHTML = noticias.sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 3).map(noticiaHTML).join('');
    // Última competición
    const ult = ultimo(R); const rs = R.filter(r => r.competicion_id === ult.competicion_id).sort((a, b) => (a.A.sexo + ordenPeso(a.categoria_peso)).localeCompare(b.A.sexo + ordenPeso(b.categoria_peso)));
    q('#ultima-titulo').textContent = ult.C.nombre;
    q('#ultima-sub').textContent = `${fecha(ult.C.fecha_fin || ult.fecha, true)}, ${ult.C.lugar}`;
    q('#ultima-tabla').innerHTML = tablaResultados(rs, { caption: 'Resultados de la última competición' });
  };
  function noticiaHTML(n) {
    return `<li class="noticia"><time datetime="${esc(n.fecha)}">${fecha(n.fecha)}</time><div>
      <h3>${n.enlace ? `<a href="${esc(n.enlace)}">${esc(n.titulo)}</a>` : esc(n.titulo)}</h3><p>${esc(n.resumen)}</p></div></li>`;
  }

  PAG.equipo = async d => {
    const { R, C } = d;
    const temps = [...new Set(R.map(r => r.temporada))].sort();
    q('#crecimiento').innerHTML = tablaTemporadas(d, temps);
    const enCant = Object.values(C).filter(c => /Cantabria/.test(c.lugar)).sort((a, b) => a.fecha_inicio.localeCompare(b.fecha_inicio));
    q('#en-cantabria').innerHTML = enCant.map(c => `<li><a href="${esc(c.enlace_aep)}">${esc(c.nombre)}</a> <span class="secundario">${esc(c.lugar)}, ${fecha(c.fecha_inicio, true)}, ${esc(c.nivel)}</span></li>`).join('');
    const primera = R.slice().sort((a, b) => a.fecha.localeCompare(b.fecha))[0];
    const n1 = R.filter(r => r.competicion_id === primera.competicion_id).length;
    q('#primera').textContent = `${primera.C.nombre}, el ${fecha(primera.fecha, true)} en ${primera.C.lugar}, con ${n1} atletas del club en tarima`;
  };
  function tablaTemporadas(d, temps) {
    const fil = temps.map(t => {
      const rs = d.R.filter(r => r.temporada === t);
      return `<tr><th scope="row">${t}</th><td class="num">${new Set(rs.map(r => r.atleta_id)).size}</td><td class="num">${new Set(rs.map(r => r.competicion_id)).size}</td><td class="num">${rs.length}</td><td class="num">${rs.filter(esPodio).length}</td></tr>`;
    }).join('');
    return `<div class="tabla-envoltura"><table class="resultados resumen"><caption class="oculto">Actividad por temporada</caption>
      <thead><tr><th scope="col">Temporada</th><th scope="col" class="num">Atletas</th><th scope="col" class="num"><span class="largo">Competiciones</span><span class="corto" aria-hidden="true">Comp.</span></th><th scope="col" class="num"><span class="largo">Participaciones</span><span class="corto" aria-hidden="true">Part.</span></th><th scope="col" class="num">Podios</th></tr></thead><tbody>${fil}</tbody></table></div>`;
  }

  PAG.atletas = async d => {
    const { atletas, R } = d;
    const ficha = atletas.map(a => {
      const rs = R.filter(r => r.atleta_id === a.id);
      const u = ultimo(rs) || {};
      const mt = mejor(rs, 'T');
      const temps = [...new Set(rs.map(r => r.temporada))];
      return { a, rs, peso: u.categoria_peso || '', edad: (rs.filter(r => r.temporada === u.temporada)[0] || {}).categoria_edad || '', temps,
        mt, oros: rs.filter(r => r.pos === 1).length, podios: rs.filter(esPodio).length,
        campeon: rs.some(r => r.C.nivel === 'AEP-1' && r.pos === 1), nacional: rs.some(r => r.C.nivel === 'AEP-1' && esPodio(r)),
        inter: rs.some(r => r.C.nivel === 'EPF'), record: d.logros.some(l => l.tipo === 'record' && l.atleta_id === a.id) };
    }).filter(f => f.rs.length);
    const f = { q: q('#f-nombre'), sexo: q('#f-sexo'), peso: q('#f-peso'), edad: q('#f-edad'), temp: q('#f-temp'), logro: q('#f-logro'), orden: q('#f-orden') };
    const pesos = ['F', 'M'].flatMap(s => [...new Set(ficha.filter(x => x.a.sexo === s).map(x => x.peso))].sort((a, b) => ordenPeso(a) - ordenPeso(b)).map(p => [s + p, `${p} kg ${s === 'F' ? 'femenino' : 'masculino'}`]));
    opciones(f.peso, pesos, 'Todas');
    opciones(f.edad, ['Sub-junior', 'Junior', 'Open', 'Master 1'], 'Todas');
    opciones(f.temp, [...new Set(R.map(r => r.temporada))].sort().reverse(), 'Todas');
    const url = leerURL(); Object.entries(f).forEach(([k, el]) => { if (url[k]) el.value = url[k]; });
    function pinta() {
      const v = Object.fromEntries(Object.entries(f).map(([k, el]) => [k, el.value]));
      escribirURL(v);
      let l = ficha.filter(x =>
        (!v.q || normal(x.a.nombre).includes(normal(v.q))) && (!v.sexo || x.a.sexo === v.sexo) &&
        (!v.peso || x.a.sexo + x.peso === v.peso) && (!v.edad || x.edad === v.edad) && (!v.temp || x.temps.includes(v.temp)) &&
        (!v.logro || (v.logro === 'podio' && x.podios) || (v.logro === 'campeon' && x.campeon) || (v.logro === 'nacional' && x.nacional) || (v.logro === 'internacional' && x.inter) || (v.logro === 'record' && x.record)));
      const ord = { nombre: (a, b) => a.a.nombre.localeCompare(b.a.nombre, 'es'), total: (a, b) => ((b.mt || {}).GL || 0) - ((a.mt || {}).GL || 0), podios: (a, b) => b.podios - a.podios || b.oros - a.oros, reciente: (a, b) => ultimo(b.rs).fecha.localeCompare(ultimo(a.rs).fecha) };
      l.sort(ord[v.orden] || ord.nombre);
      q('#recuento').textContent = `${l.length} ${l.length === 1 ? 'atleta' : 'atletas'}`;
      q('#lista-atletas').innerHTML = l.length ? l.map(x => `<li class="ficha-mini"><a href="atleta.html?id=${esc(x.a.id)}">
        <span class="iniciales" aria-hidden="true">${iniciales(x.a)}</span>
        <h3>${esc(x.a.nombre)}</h3>
        <p class="datos">${esc(x.peso)} kg, ${esc(x.edad || 'categoría sin datos')}<br>${x.rs.length} ${x.rs.length === 1 ? 'competición' : 'competiciones'} (${x.temps.sort().join(', ')})</p>
        ${x.podios ? `<div class="chips" aria-label="Podios">${x.rs.filter(esPodio).sort((a, b) => a.pos - b.pos).slice(0, 12).map(medalla).join('')}</div>` : ''}
        <p class="total">${x.mt ? `Mejor total <b>${kg(x.mt.T)}</b> kg` : 'Sin total válido'}</p></a></li>`).join('')
        : `<li class="vacio" style="grid-column:1/-1"><p>Ningún atleta coincide con estos filtros.</p><button class="limpiar" type="button" id="vaciar">Quitar filtros</button></li>`;
      const v2 = q('#vaciar'); if (v2) v2.onclick = limpiar;
    }
    function limpiar() { Object.values(f).forEach(el => { el.value = el.id === 'f-orden' ? 'nombre' : ''; }); pinta(); }
    Object.values(f).forEach(el => el.addEventListener('input', pinta));
    q('#f-limpiar').addEventListener('click', limpiar);
    pinta();
  };

  PAG.atleta = async d => {
    const id = leerURL().id; const a = d.A[id]; const cont = q('#ficha');
    if (!a) { cont.innerHTML = `<div class="envoltura bloque"><h1>Atleta no encontrado</h1><p>El enlace no corresponde a ningún atleta. <a href="atletas.html">Ver todos los atletas</a>.</p></div>`; return; }
    const rs = d.R.filter(r => r.atleta_id === id).sort((x, y) => y.fecha.localeCompare(x.fecha));
    const u = rs[0];
    document.title = `${a.nombre} — Powerlifting Cantabria`;
    const md = q('meta[name="description"]'); if (md) md.content = `Ficha deportiva de ${a.nombre}: resultados, mejores marcas y medallas con Powerlifting Cantabria.`;
    const best = { S: mejor(rs, 'S'), B: mejor(rs, 'B'), D: mejor(rs, 'D'), T: mejor(rs, 'T') };
    const celda = (k, et) => `<div><dt>${et}</dt><dd>${best[k] ? kg(best[k][k]) + '<small>kg</small>' : '—'}${best[k] ? `<span class="donde">${esc(best[k].C.nombre)}, ${best[k].temporada}</span>` : ''}</dd></div>`;
    const temps = [...new Set(rs.map(r => r.temporada))].sort();
    const comps = [...new Set(rs.map(r => r.competicion_id))];
    const podios = rs.filter(esPodio);
    const hitos = [
      ...rs.filter(r => tituloCampeon(r) && r.pos === 1).map(r => [r.fecha, 'Título', `${tituloCampeon(r)}, ${r.categoria_peso} kg`, r.temporada]),
      ...rs.filter(r => r.C.nivel === 'EPF').map(r => [r.fecha, 'Internacional', `${r.pos ? r.pos + '.º' : ''} en el ${r.C.nombre}`, r.temporada]),
      ...d.logros.filter(l => l.atleta_id === id && l.tipo === 'record').map(l => [l.fecha, 'Récord', l.titulo, l.fecha.slice(0, 4)]),
      ...gruposMovimiento(d, l => l.atleta_id === id).map(x => [x.f, 'Por movimiento', `${x.texto}. ${x.comp}`, `${x.chips} ${x.cat}, ${x.f.slice(0, 4)}${x.fuente ? `, <a href="${esc(x.fuente)}">fuente</a>` : ''}`])
    ].sort((x, y) => y[0].localeCompare(x[0]));
    cont.innerHTML = `
      <header class="cabeza-pagina"><div class="envoltura">
        <p class="peque"><a href="atletas.html">Atletas</a></p>
        <div class="ficha-cabeza"><span class="iniciales" aria-hidden="true">${iniciales(a)}</span>
        <div><h1>${esc(a.nombre)}</h1>
        <p class="entradilla">${genero(a, 'Atleta', 'Atleta')} de Powerlifting Cantabria. Categoría actual: ${esc(u.categoria_peso)} kg${u.categoria_edad ? ', ' + esc(u.categoria_edad) : ''}. Compite desde ${temps[0]}.</p></div></div>
        ${a.presentacion ? `<p>${esc(a.presentacion)}</p>` : ''}
      </div></header>
      <section class="bloque" aria-labelledby="t-mejores"><div class="envoltura">
        <h2 id="t-mejores">Mejores marcas en competición</h2>
        <dl class="mejores">${celda('S', 'Sentadilla')}${celda('B', 'Press banca')}${celda('D', 'Peso muerto')}${celda('T', 'Total')}</dl>
        <div class="dos-col">
          <div><h3>Resumen</h3><ul class="hitos">
            <li><span class="marca-tipo">Temporadas</span><span>${temps.join(', ')}</span></li>
            <li><span class="marca-tipo">Competiciones</span><span>${comps.length}</span></li>
            <li><span class="marca-tipo">Medallas</span><span>${podios.length ? `<span class="chips">${podios.sort((x, y) => x.pos - y.pos).map(medalla).join('')}</span>` : 'Sin podios todavía'}</span></li>
            ${a.instagram ? `<li><span class="marca-tipo">Instagram</span><a href="https://www.instagram.com/${esc(a.instagram)}/">@${esc(a.instagram)}</a></li>` : ''}
          </ul></div>
          <div><h3>Logros destacados</h3>${hitos.length ? `<ul class="hitos">${hitos.map(h => `<li><span class="marca-tipo ${h[1] === 'Récord' ? 't-record' : h[1] === 'Internacional' ? 't-internacional' : h[1] === 'Por movimiento' ? 't-movimiento' : ''}">${h[1]}</span><span class="que">${esc(h[2])}<span class="donde">${h[3]}</span></span></li>`).join('')}</ul>` : '<p class="secundario">Sus resultados completos están en la tabla de abajo.</p>'}</div>
        </div>
        ${rs.filter(r => r.T).length > 1 ? `<h3 style="margin-top:2.5rem">Evolución del total</h3><div class="evolucion">${grafica(rs.filter(r => r.T).reverse())}</div>` : ''}
      </div></section>
      <section class="bloque" aria-labelledby="t-hist"><div class="envoltura">
        <div class="encabezado-bloque"><h2 id="t-hist">Historial de competición</h2>
        ${a.enlace_openpowerlifting ? `<a class="boton boton-linea" href="${esc(a.enlace_openpowerlifting)}">Perfil en OpenPowerlifting</a>` : ''}</div>
        ${tablaResultados(rs, { sinAtleta: true, caption: 'Historial de ' + a.nombre })}
        <p class="peque secundario" style="margin-top:1rem">Cada competición enlaza con su acta oficial. Las marcas parciales marcadas en las notas proceden de OpenPowerlifting.</p>
      </div></section>`;
  };
  function grafica(rs) {
    const W = 760, H = 220, p = { l: 44, r: 16, t: 18, b: 34 };
    const xs = rs.map(r => new Date(r.fecha).getTime()), ys = rs.map(r => r.T);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.floor(Math.min(...ys) * 0.95 / 10) * 10, y1 = Math.ceil(Math.max(...ys) * 1.03 / 10) * 10;
    const X = t => p.l + (x1 === x0 ? 0.5 : (t - x0) / (x1 - x0)) * (W - p.l - p.r), Y = v => H - p.b - (v - y0) / (y1 - y0) * (H - p.t - p.b);
    const pts = rs.map((r, i) => [X(xs[i]), Y(r.T)]);
    const marcas = [y0, (y0 + y1) / 2, y1].map(v => Math.round(v));
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución del total en competición: de ${kg(rs[0].T)} a ${kg(rs[rs.length - 1].T)} kilos">
      ${marcas.map(v => `<line x1="${p.l}" x2="${W - p.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#303338"/><text x="${p.l - 8}" y="${Y(v) + 4}" fill="#A3A7AC" font-size="15" text-anchor="end">${v}</text>`).join('')}
      <polyline fill="none" stroke="#F2F2F0" stroke-width="2.5" points="${pts.map(q => q.join(',')).join(' ')}"/>
      ${pts.map((q, i) => `<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="${esPodio(rs[i]) ? ['', '#D8B45C', '#BCC5CA', '#C08453'][rs[i].pos] : '#111214'}" stroke="#F2F2F0" stroke-width="2"><title>${esc(rs[i].C.nombre)}: ${kg(rs[i].T)} kg</title></circle>`).join('')}
      ${[...new Set(rs.map(r => r.temporada))].map(t => { const tt = new Date(t + '-01-01').getTime(); return tt >= x0 && tt <= x1 ? `<text x="${X(tt)}" y="${H - 10}" fill="#A3A7AC" font-size="15" text-anchor="middle">${t}</text>` : ''; }).join('')}
    </svg>`;
  }

  PAG.palmares = async d => {
    const { R, logros } = d;
    const temps = [...new Set(R.map(r => r.temporada))].sort();
    const niveles = ['AEP-1', 'AEP-2', 'AEP-3', 'EPF'];
    const nomNivel = { 'AEP-1': 'Nacional (AEP-1)', 'AEP-2': 'Regional (AEP-2)', 'AEP-3': 'Iniciación (AEP-3)', 'EPF': 'Internacional (EPF)' };
    q('#leyenda').innerHTML = niveles.map(n => `<span><i class="c-${n}"></i>${nomNivel[n]}</span>`).join('');
    const maxP = Math.max(...temps.map(t => R.filter(r => r.temporada === t && esPodio(r)).length));
    q('#temporadas').innerHTML = temps.map(t => {
      const p = R.filter(r => r.temporada === t && esPodio(r));
      const oros = p.filter(r => r.pos === 1).length, platas = p.filter(r => r.pos === 2).length, bronces = p.filter(r => r.pos === 3).length;
      return `<div class="temporada"><h3>${t}</h3>
        <p><strong>${p.length} podios individuales</strong><br><span class="secundario">${oros} oros, ${platas} platas, ${bronces} bronces</span></p>
        <div class="barra" style="width:${Math.max(8, p.length / maxP * 100)}%" role="img" aria-label="${niveles.map(n => `${p.filter(r => r.C.nivel === n).length} en ${nomNivel[n]}`).join(', ')}">
        ${niveles.map(n => { const k = p.filter(r => r.C.nivel === n).length; return k ? `<span class="c-${n}" style="flex:${k}"></span>` : ''; }).join('')}</div>
        <p class="peque secundario">${niveles.map(n => { const k = p.filter(r => r.C.nivel === n).length; return k ? `${k} ${n}` : ''; }).filter(Boolean).join(', ')}</p></div>`;
    }).join('');
    // Logros individuales: títulos y podios nacionales, internacionales, récords
    const ind = [
      ...R.filter(r => (r.C.nivel === 'AEP-1' || r.C.nivel === 'EPF') && esPodio(r)).map(r => ({ f: r.fecha, t: r.C.nivel === 'EPF' ? 'internacional' : 'nacional', txt: r.pos === 1 && tituloCampeon(r) ? tituloCampeon(r) : `${r.pos}.º en el ${r.C.nombre}`, a: r.A, extra: `${r.categoria_peso} kg, ${kg(r.T)} kg de total` , r })),
      ...logros.filter(l => l.tipo === 'record' && l.verificado === 'si').map(l => ({ f: l.fecha, t: 'record', txt: l.titulo, a: d.A[l.atleta_id], extra: l.detalle, fuente: l.fuente })),
      ...gruposMovimiento(d).map(x => ({ f: x.f, t: 'movimiento', txt: `${x.texto}, ${x.comp}`, a: x.a, extra: x.cat, chips: x.chips })),
      ...R.filter(r => (r.C.nivel === 'AEP-2' || r.C.nivel === 'AEP-3') && r.pos === 1).map(r => ({ f: r.fecha, t: r.C.nivel === 'AEP-2' ? 'regional' : 'iniciacion', txt: `1.º en ${r.categoria_peso} kg, ${r.C.nombre}`, a: r.A, extra: `${kg(r.T)} kg de total`, r }))
    ];
    const etiqueta = { movimiento: 'Por movimiento', nacional: 'Nacional', internacional: 'Internacional', record: 'Récord', regional: 'Regional', iniciacion: 'Iniciación', equipo: 'Por clubes' };
    const col = logros.filter(l => l.tipo === 'equipo' && l.verificado === 'si');
    q('#cronologia').innerHTML = temps.slice().reverse().map(t => {
      const it = ind.filter(x => x.f.startsWith(t)).sort((a, b) => ['record', 'internacional', 'nacional', 'movimiento', 'regional', 'iniciacion'].indexOf(a.t) - ['record', 'internacional', 'nacional', 'movimiento', 'regional', 'iniciacion'].indexOf(b.t) || b.f.localeCompare(a.f));
      const co = col.filter(l => l.fecha.startsWith(t));
      return `<li><h3>${t}</h3>
        <h4 class="secundario" style="margin:.4rem 0">Individuales</h4>
        <ul class="hitos">${it.map(x => `<li><span class="marca-tipo t-${x.t}">${etiqueta[x.t]}</span><span class="que">${x.a ? `<a href="atleta.html?id=${esc(x.a.id)}">${esc(x.a.nombre)}</a>: ` : ''}${esc(x.txt)}<span class="donde">${x.chips || ''}${esc(x.extra)}${x.r ? `, ${fecha(x.f)}` : ''}</span></span></li>`).join('')}</ul>
        ${co.length ? `<h4 class="secundario" style="margin:1.2rem 0 .4rem">Colectivos</h4><ul class="hitos">${co.map(l => `<li><span class="marca-tipo">Por clubes</span><span class="que">${esc(l.titulo)}<span class="donde">${esc(l.detalle)} ${fecha(l.fecha)}${l.fuente ? `, <a href="${esc(l.fuente)}">acta</a>` : ''}</span></span></li>`).join('')}</ul>` : ''}
      </li>`;
    }).join('');
    const pend = logros.filter(l => l.verificado !== 'si');
    q('#pendientes').innerHTML = pend.length ? `<div class="pendiente"><h3>Pendiente de verificar</h3><p class="secundario">Logros comunicados por el club que todavía no hemos podido comprobar en una fuente oficial. Se mostrarán como confirmados cuando se enlace el documento.</p><ul class="hitos">${pend.map(l => `<li><span class="marca-tipo">${l.fecha.slice(0, 4)}</span><span class="que">${l.atleta_id && d.A[l.atleta_id] ? esc(d.A[l.atleta_id].nombre) + ': ' : ''}${esc(l.titulo)}<span class="donde">${esc(l.detalle)}</span></span></li>`).join('')}</ul></div>` : '';
  };

  PAG.resultados = async d => {
    const { R, C } = d;
    const f = { anio: q('#r-anio'), comp: q('#r-comp'), nivel: q('#r-nivel'), atleta: q('#r-atleta'), sexo: q('#r-sexo'), peso: q('#r-peso'), div: q('#r-div'), podio: q('#r-podio') };
    opciones(f.anio, [...new Set(R.map(r => r.temporada))].sort().reverse(), 'Todos');
    opciones(f.nivel, [['AEP-1', 'Nacional (AEP-1)'], ['AEP-2', 'Regional (AEP-2)'], ['AEP-3', 'Iniciación (AEP-3)'], ['EPF', 'Internacional (EPF)']], 'Todos');
    opciones(f.div, [...new Set(R.map(r => r.division))].sort(), 'Todas');
    const pesos = ['F', 'M'].flatMap(s => [...new Set(R.filter(r => r.sexo === s).map(r => r.categoria_peso))].sort((a, b) => ordenPeso(a) - ordenPeso(b)).map(p => [s + p, `${p} kg ${s === 'F' ? 'femenino' : 'masculino'}`]));
    opciones(f.peso, pesos, 'Todas');
    function compsDe(anio) { return Object.values(C).filter(c => (!anio || c.fecha_inicio.startsWith(anio)) && R.some(r => r.competicion_id === c.id)).sort((a, b) => b.fecha_inicio.localeCompare(a.fecha_inicio)).map(c => [c.id, `${c.fecha_inicio.slice(0, 4)}, ${c.nombre}`]); }
    opciones(f.comp, compsDe(''), 'Todas');
    const url = leerURL(); Object.entries(f).forEach(([k, el]) => { if (url[k]) { if (el.type === 'checkbox') el.checked = url[k] === '1'; else el.value = url[k]; } });
    let orden = { k: 'fecha', dir: -1 }, limite = 60;
    function valores() { return Object.fromEntries(Object.entries(f).map(([k, el]) => [k, el.type === 'checkbox' ? (el.checked ? '1' : '') : el.value])); }
    function pinta() {
      const v = valores(); escribirURL(v);
      let l = R.filter(r => (!v.anio || r.temporada === v.anio) && (!v.comp || r.competicion_id === v.comp) && (!v.nivel || r.C.nivel === v.nivel) &&
        (!v.atleta || normal(r.A.nombre).includes(normal(v.atleta))) && (!v.sexo || r.sexo === v.sexo) && (!v.peso || r.sexo + r.categoria_peso === v.peso) &&
        (!v.div || r.division === v.div) && (!v.podio || esPodio(r)));
      const cmp = { fecha: (a, b) => a.fecha.localeCompare(b.fecha) || (b.pos || 99) - (a.pos || 99), total: (a, b) => (a.T || 0) - (b.T || 0), pos: (a, b) => (a.pos || 99) - (b.pos || 99), gl: (a, b) => (a.GL || 0) - (b.GL || 0) };
      l.sort((a, b) => cmp[orden.k](a, b) * orden.dir);
      q('#r-recuento').textContent = `${l.length} ${l.length === 1 ? 'resultado' : 'resultados'}${l.length ? `, ${l.filter(esPodio).length} en el podio` : ''}`;
      q('#r-tabla').innerHTML = l.length ? tablaResultados(l.slice(0, limite), { caption: 'Archivo de resultados' }) : `<div class="vacio"><p>No hay resultados con estos filtros.</p><button type="button" class="limpiar" id="r-vaciar">Quitar filtros</button></div>`;
      q('#r-mas').innerHTML = l.length > limite ? `<button type="button" class="boton boton-linea" id="r-vermas">Mostrar ${Math.min(60, l.length - limite)} más</button>` : '';
      const m = q('#r-vermas'); if (m) m.onclick = () => { limite += 60; pinta(); };
      const vv = q('#r-vaciar'); if (vv) vv.onclick = limpiar;
    }
    function limpiar() { Object.values(f).forEach(el => { if (el.type === 'checkbox') el.checked = false; else el.value = ''; }); opciones(f.comp, compsDe(''), 'Todas'); limite = 60; pinta(); }
    f.anio.addEventListener('input', () => { const c = f.comp.value; opciones(f.comp, compsDe(f.anio.value), 'Todas'); if ([...f.comp.options].some(o => o.value === c)) f.comp.value = c; });
    Object.values(f).forEach(el => el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => { limite = 60; pinta(); }));
    q('#r-limpiar').addEventListener('click', limpiar);
    q('#r-orden').addEventListener('input', e => { const [k, dir] = e.target.value.split(':'); orden = { k, dir: +dir }; pinta(); });
    pinta();
  };

  /* Galería: muestra las fotos de data/galeria.csv y, además, todas las que se suban
     a la carpeta assets/img/galeria del repositorio de GitHub (se leen solas). */
  async function fotosCarpeta(club) {
    let repo = club.repositorio_github || '';
    const host = location.hostname;
    if (!repo && host.endsWith('.github.io')) repo = host.split('.')[0] + '/' + host;
    if (!repo) repo = 'powerliftingcantabria/powerliftingcantabria.github.io';
    try {
      const r = await fetch(`https://api.github.com/repos/${repo}/contents/assets/img/galeria`);
      if (!r.ok) return [];
      return (await r.json()).filter(f => f.type === 'file' && /\.(jpe?g|png|webp)$/i.test(f.name)).map(f => f.name);
    } catch (e) { return []; }
  }
  function datosDeNombre(nombre) {
    const base = nombre.replace(/\.[^.]+$/, '');
    const m = base.match(/^(\d{4}-\d{2}-\d{2}|\d{4})[_ -]*(.*)$/);
    const fecha = m ? m[1] : '';
    let titulo = (m ? m[2] : base).replace(/[_-]+/g, ' ').trim();
    titulo = titulo ? titulo[0].toUpperCase() + titulo.slice(1) : 'Powerlifting Cantabria';
    return { archivo: nombre, titulo, fecha, autor: '', autorizada: 'si' };
  }
  PAG.galeria = async d => {
    const el = q('#galeria');
    const delCSV = d.galeria.filter(g => g.archivo && g.autorizada === 'si');
    const ocultas = new Set(d.galeria.filter(g => g.autorizada === 'no').map(g => g.archivo));
    const yaEstan = new Set(d.galeria.map(g => g.archivo));
    const auto = (await fotosCarpeta(d.club)).filter(n => !yaEstan.has(n) && !ocultas.has(n)).map(datosDeNombre);
    const fotos = [...delCSV, ...auto];
    if (!fotos.length) { el.innerHTML = `<div class="vacio"><p>Todavía no hay fotografías publicadas. Muy pronto añadiremos imágenes de competiciones, podios y entrenamientos del equipo.</p></div>`; return; }
    const grupos = [...new Set(fotos.map(f => (f.fecha || '').slice(0, 4) || 'Otras'))].sort().reverse();
    el.innerHTML = grupos.map(t => `<h2>${esc(t)}</h2><ul class="galeria">${fotos.filter(f => ((f.fecha || '').slice(0, 4) || 'Otras') === t).sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '')).map(f => `<li><figure style="margin:0"><button type="button" data-src="assets/img/galeria/${esc(f.archivo)}" data-alt="${esc(f.titulo)}"><img src="assets/img/galeria/${esc(f.archivo)}" alt="${esc(f.titulo)}" loading="lazy"></button><figcaption>${esc(f.titulo)}${f.autor ? `. Foto: ${esc(f.autor)}` : ''}</figcaption></figure></li>`).join('')}</ul>`).join('');
    const visor = document.createElement('div'); visor.className = 'visor'; visor.setAttribute('role', 'dialog'); visor.setAttribute('aria-modal', 'true'); visor.setAttribute('aria-label', 'Foto ampliada');
    visor.innerHTML = '<button type="button" class="boton boton-lleno">Cerrar</button><img alt="">'; document.body.append(visor);
    let origen = null;
    const cerrar = () => { visor.classList.remove('abierto'); if (origen) origen.focus(); };
    el.addEventListener('click', e => { const b = e.target.closest('button[data-src]'); if (!b) return; origen = b; q('img', visor).src = b.dataset.src; q('img', visor).alt = b.dataset.alt; visor.classList.add('abierto'); q('button', visor).focus(); });
    visor.addEventListener('click', e => { if (e.target === visor || e.target.tagName === 'BUTTON') cerrar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && visor.classList.contains('abierto')) cerrar(); });
  };

  PAG.noticias = async d => {
    q('#todas-noticias').innerHTML = d.noticias.sort((a, b) => b.fecha.localeCompare(a.fecha)).map(noticiaHTML).join('') || '<li class="vacio"><p>No hay noticias publicadas.</p></li>';
    const prox = d.comps.filter(c => c.fecha_inicio > new Date().toISOString().slice(0, 10));
    q('#proximas').innerHTML = prox.length ? `<ul class="hitos">${prox.map(c => `<li><span class="marca-tipo">${fecha(c.fecha_inicio)}</span><span class="que"><a href="${esc(c.enlace_aep)}">${esc(c.nombre)}</a><span class="donde">${esc(c.lugar)}</span></span></li>`).join('')}</ul>`
      : `<p class="secundario">No hay convocatorias anunciadas ahora mismo. El calendario completo está en la <a href="https://powerliftingspain.es/calendario/">web de la AEP</a>.</p>`;
  };

  PAG.contacto = async d => {
    const { club } = d;
    q('#datos-contacto').innerHTML = `
      ${club.email ? `<li><span class="et">Correo</span><a href="mailto:${esc(club.email)}">${esc(club.email)}</a></li>` : ''}
      ${club.instagram ? `<li><span class="et">Instagram</span><a href="https://www.instagram.com/${esc(club.instagram)}/">@${esc(club.instagram)}</a></li>` : ''}
      ${club.colaborador ? `<li><span class="et">Entidad colaboradora</span>${club.colaborador_instagram ? `<a href="https://www.instagram.com/${esc(club.colaborador_instagram)}/">${esc(club.colaborador)}</a>` : esc(club.colaborador)}</li>` : ''}
      <li><span class="et">Dónde estamos</span>${esc(club.ubicacion || 'Cantabria')}</li>`;
    const form = q('#formulario'), estado = q('#estado');
    if (club.formulario_destino) form.action = club.formulario_destino;
    form.addEventListener('submit', e => {
      const nombre = form.nombre.value.trim(), correo = form.correo.value.trim(), msj = form.mensaje.value.trim();
      if (!nombre || !correo || !msj || !form.correo.checkValidity()) { e.preventDefault(); estado.textContent = 'Revisa los campos: nombre, un correo válido y el mensaje son obligatorios.'; return; }
      if (!club.formulario_destino) {
        e.preventDefault();
        location.href = `mailto:${club.email}?subject=${encodeURIComponent('Mensaje desde la web: ' + (form.asunto.value || 'consulta'))}&body=${encodeURIComponent(msj + '\n\n' + nombre + ' (' + correo + ')')}`;
        estado.textContent = 'Se ha abierto tu programa de correo con el mensaje preparado. Solo tienes que enviarlo.';
      }
    });
  };

  PAG.fuentes = async d => {
    const el = q('#lista-fuentes');
    el.innerHTML = d.comps.slice().sort((a, b) => b.fecha_inicio.localeCompare(a.fecha_inicio)).map(c => `<li><strong>${esc(c.nombre)}</strong> <span class="secundario">${fecha(c.fecha_inicio)}, ${esc(c.lugar)}, ${esc(c.nivel)}</span><br><a href="${esc(c.enlace_aep)}">Página del campeonato</a>${c.enlace_acta ? `, <a href="${esc(c.enlace_acta)}">acta de resultados</a>` : ''}</li>`).join('');
  };


  /* Empieza aquí: marcas mínimas (Guía AEP 2026) y calculadora de puntos IPF GL */
  const MM = {
    F: { pesos: ['-43', '-47', '-52', '-57', '-63', '-69', '-76', '-84', '+84'], filas: [
      ['Regional (MMR)', [null, 230, 250, 270, 285, 300, 315, 325, 330]],
      ['Open (MMO)', [null, 250, 290, 315, 335, 350, 365, 375, 380]],
      ['Nacional sub-junior (MMN)', [180, 200, 225, 245, 260, 285, 300, 310, 320]],
      ['Nacional junior (MMN)', [220, 260, 300, 335, 370, 385, 390, 390, 390]],
      ['Nacional máster 1 (MMN)', [null, 160, 180, 195, 210, 220, 240, 250, 260]]] },
    M: { pesos: ['-53', '-59', '-66', '-74', '-83', '-93', '-105', '-120', '+120'], filas: [
      ['Regional (MMR)', [null, 380, 435, 480, 520, 540, 550, 555, 560]],
      ['Open (MMO)', [null, 420, 480, 545, 590, 630, 650, 660, 670]],
      ['Nacional sub-junior (MMN)', [355, 400, 445, 485, 510, 535, 550, 560, 565]],
      ['Nacional junior (MMN)', [410, 470, 530, 580, 630, 660, 680, 685, 690]],
      ['Nacional máster 1 (MMN)', [null, 375, 415, 450, 485, 515, 540, 565, 585]]] }
  };
  const GL = {
    M: { classic: { pl: [1199.72839, 1025.18162, 0.00921], bp: [320.98041, 281.40258, 0.01008] },
         equipado: { pl: [1236.25115, 1449.21864, 0.01644], bp: [381.22073, 733.79378, 0.02398] } },
    F: { classic: { pl: [610.32796, 1045.59282, 0.03048], bp: [142.40398, 442.52671, 0.04724] },
         equipado: { pl: [758.63878, 949.31382, 0.02435], bp: [221.82209, 357.00377, 0.02937] } }
  };
  function puntosGL(sexo, mod, prueba, peso, total) {
    const [A, B, C] = GL[sexo][mod][prueba];
    const den = A - B * Math.exp(-C * peso);
    return den > 0 ? total * 100 / den : NaN;
  }
  PAG.empieza = async () => {
    const caja = q('#tabla-mm');
    const pintaMM = sx => {
      const t = MM[sx];
      caja.innerHTML = `<table class="tabla-mm"><thead><tr><th scope="col">Marca</th>${t.pesos.map(p => `<th scope="col">${p} kg</th>`).join('')}</tr></thead><tbody>${t.filas.map(([n, v]) => `<tr><th scope="row">${n}</th>${v.map(x => x == null ? '<td class="vacio" aria-label="No aplica">—</td>' : `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      document.querySelectorAll('.conmutador button').forEach(b => b.setAttribute('aria-pressed', b.dataset.sexo === sx));
    };
    document.querySelectorAll('.conmutador button').forEach(b => b.addEventListener('click', () => pintaMM(b.dataset.sexo)));
    pintaMM('F');

    const c = id => q('#c-' + id);
    const num = el => { const v = parseFloat(String(el.value).replace(',', '.')); return isFinite(v) && v > 0 ? v : 0; };
    const fmt = (n, d) => n.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });
    function calcula() {
      const bench = c('prueba').value === 'bp';
      document.querySelectorAll('.mov-campo').forEach(el => { el.hidden = bench && !el.contains(c('bp')); });
      const peso = num(c('peso'));
      const total = bench ? num(c('bp')) : num(c('sq')) + num(c('bp')) + num(c('dl'));
      q('#r-total').textContent = total ? fmt(total, total % 1 ? 1 : 0) : '—';
      const nota = q('#r-nota'), pts = q('#r-puntos');
      if (!peso || peso < 30 || !total) { pts.textContent = '—'; nota.textContent = 'Introduce tu peso corporal y tus marcas.'; return; }
      const p = puntosGL(c('sexo').value, c('mod').value, c('prueba').value, peso, total);
      pts.textContent = fmt(p, 2);
      nota.textContent = (!bench && c('mod').value === 'classic')
        ? (p < 85 ? 'Por debajo de 85 puntos: en un AEP-3 optarías a premio.' : 'Desde 85 puntos ya no se opta a premio en un AEP-3.')
        : '';
    }
    q('#calc').addEventListener('input', calcula);
    q('#calc').addEventListener('submit', e => e.preventDefault());
    calcula();
  };

  /* ---------- Arranque ---------- */
  cabecera();
  const principal = q('main');
  datos().then(d => { pie(d.club); return PAG[pagina] && PAG[pagina](d); }).catch(e => { pie({}); error(principal, e); });
})();

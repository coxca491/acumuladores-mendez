{
const WHATSAPP = '525551815372';
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wa = texto => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
const plano = t => String(t).toUpperCase().replace(/[^A-Z0-9.]/g, '');
const {lista: PROD, accesorios} = window.PRODUCTOS;

/* Nombres para mostrar */
const SIGLAS = new Set('LTH AGM CALE BMW GMC BYD JAC JMC GAC FAW MG SRT RAM VAM VPG KTM TVS SYM PGO BSA CCM BRP MV MZ MBK DRR AKT BAIC MUZ KIA MINI SEAT'.split(' '));
const bonito = t => t.split(/([ \-/()]+)/).map(p => SIGLAS.has(p) ? p : p[0] ? p[0] + p.slice(1).toLowerCase() : p).join('')
  .replace(/^Kia$/i,'Kia').replace('America','América').replace('Citroen','Citroën').replace('Mclaren','McLaren').replace('Can-am','Can-Am');
const nombreMarca = m => bonito(m);
const VER = {'3478':'34/78','4891':'48/91','7586':'75/86'};
const verTipo = t => VER[t] || t;

/* Enlaces de WhatsApp */
const enlazar = raiz => raiz.querySelectorAll('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

/* Ficha de producto */
const garantia = g => g.texto ? 'Garantía: ' + g.texto.toLowerCase()
  : `Garantía ${g.total_meses} meses` + (g.sin_costo_meses && g.sin_costo_meses < g.total_meses ? `, ${g.sin_costo_meses} sin costo` : '');
const ficha = (p, para = '') => {
  const nom = `${nombreMarca(p.marca)} ${p.nombre}`;
  const msj = `Hola, me interesa la batería ${nom}` + (para ? ` para ${para}` : '') + '. ¿La tienen disponible?';
  return `<article class="ficha"><figure>${p.foto ? `<img src="${esc(p.foto)}" loading="lazy" alt="Batería ${esc(nom)}">` : '<span class="prox">Próximamente</span>'}</figure>
  <div><h4>${esc(nom)}</h4></div>
  <ul>${p.uso ? `<li>${esc(p.uso)}</li>` : ''}${p.linea === 'especial' ? '' : '<li>A cambio de tu batería usada</li>'}<li>${esc(garantia(p.garantia))}</li>${p.linea === 'moto' ? `<li>${p.cambio ? 'Cambio si el modelo no es el correcto, sin usar y con ticket' : 'Sin cambio por modelo incorrecto una vez activada'}</li>` : ''}<li>Sujeto a disponibilidad</li></ul>
  <a class="btn verde" data-wa="${esc(msj)}">Cotizar por WhatsApp</a></article>`;
};
const rejilla = (ps, para) => `<div class="rejilla">${ps.map(p => ficha(p, para)).join('')}</div>`;
const CAMBIO = '<p class="nota" style="margin-top:22px">Los acumuladores son a cambio: entregas tu batería usada del mismo tamaño. Si no dejas el casco, se cobra un importe adicional, que confirmamos por WhatsApp.</p>';
const cotizar = (tipo, para) => `<p class="intro">La medida ${esc(verTipo(tipo))} se maneja por cotización.</p><a class="btn verde" data-wa="${esc(`Hola, quiero cotizar una batería ${verTipo(tipo)}${para ? ' para ' + para : ''}.`)}">Cotizar por WhatsApp</a>`;

const pintar = html => { const r = $('resultados'); r.innerHTML = html; r.hidden = false; enlazar(r); r.focus({preventScroll: true}); r.scrollIntoView(); };
const error = t => { $('error').textContent = t || ''; $('error').hidden = !t; };

/* Carga de los catálogos solo cuando se necesitan */
const cargas = {};
const cargar = n => cargas[n] ||= new Promise((ok, mal) => { const s = document.createElement('script'); s.src = `js/datos/${n}.js`; s.onload = ok; s.onerror = () => { delete cargas[n]; mal(); }; document.head.append(s); });

const opciones = (sel, primera, vals, fmt = x => x) => { sel.innerHTML = `<option value="">${primera}</option>` + vals.map(v => `<option value="${esc(v)}">${esc(fmt(v))}</option>`).join(''); sel.disabled = !vals.length; };
const conComunes = (sel, todas, comunes) => { const o = v => `<option value="${esc(v)}">${esc(nombreMarca(v))}</option>`; sel.innerHTML = `<option value="">Elige la marca</option><optgroup label="Comunes">${comunes.filter(c => todas.includes(c)).map(o).join('')}</optgroup><optgroup label="Todas">${todas.map(o).join('')}</optgroup>`; };
const orden = new Intl.Collator('es', {numeric: true}).compare;
const anios = filas => { const s = new Set(); filas.forEach(f => { for (let y = f[1]; y && y <= f[2]; y++) s.add(y); }); return [...s].sort((a, b) => b - a); };
const vale = (f, y) => !f[1] || (f[1] <= y && y <= f[2]);

/* ---------- Auto ---------- */
const filasA = () => window.AUTOS?.marcas[$('a-marca').value]?.[$('a-modelo').value] || [];
const listoAuto = cargar('autos').then(() => conComunes($('a-marca'), Object.keys(AUTOS.marcas), ['NISSAN','CHEVROLET','VOLKSWAGEN','FORD','TOYOTA','HONDA','MAZDA','KIA','HYUNDAI','RENAULT','DODGE','JEEP','SEAT'])).catch(() => error('No se pudo cargar el buscador. Recarga la página o escríbenos por WhatsApp.'));
$('a-marca').onchange = e => { opciones($('a-modelo'), 'Elige el modelo', Object.keys(AUTOS.marcas[e.target.value] || {}).sort(orden)); opciones($('a-anio'), 'Año', []); opciones($('a-motor'), 'Todos', []); };
$('a-modelo').onchange = () => { opciones($('a-anio'), 'Año', anios(filasA())); opciones($('a-motor'), 'Todos', []); };
$('a-anio').onchange = e => opciones($('a-motor'), 'Todos', [...new Set(filasA().filter(f => vale(f, +e.target.value)).map(f => f[0]))].sort(orden));
$('p-auto').onsubmit = e => {
  e.preventDefault();
  const [ma, mo, y, mt] = ['a-marca','a-modelo','a-anio','a-motor'].map(i => $(i).value);
  if (!ma || !mo || !y) return error('Elige marca, modelo y año.');
  error();
  const filas = filasA().filter(f => vale(f, +y) && (!mt || f[0] === mt));
  const para = `${nombreMarca(ma)} ${mo} ${y}${mt ? ' ' + mt : ''}`;
  const de = (l, k) => [...new Set(filas.filter(f => l.includes(f[3]) && f[k]).map(f => f[k]))];
  const prin = de([0], 4), alt = de([0], 5).filter(t => !prin.includes(t));
  const agm = [...new Set([...de([1], 4), ...de([1], 5)])], aux = [...new Set([...de([2, 3], 4), ...de([2, 3], 5)])];
  const normales = t => PROD.filter(p => p.tipo === t && p.marca !== 'LTH AGM' && p.linea !== 'moto');
  const deAGM = t => PROD.filter(p => p.tipo === t && p.marca === 'LTH AGM');
  const bloque = (tit, tipos, saca) => tipos.map(t => { const ps = saca(t); return `<h3>${tit} ${esc(verTipo(t))}</h3>` + (ps.length ? rejilla(ps, para) : cotizar(t, para)); }).join('');
  const notas = [...new Set(filas.flatMap(f => f[6] || []))].map(n => AUTOS.notas[n]);
  const varias = prin.length > 1 || (!prin.length && agm.length > 1);
  let h = `<h2>${esc(para)}</h2><p class="intro">${varias ? 'Puede llevar más de una medida, según el motor o la versión. Compárala con la batería que trae.' : 'Confirma la medida con la batería que trae tu auto.'}${notas.length ? ' El catálogo distingue versiones: ' + esc(notas.join(', ').toLowerCase()) + '.' : ''}</p>
  <a class="btn contorno" data-wa="${esc(`Hola, tengo un ${para}. Les mando foto de mi batería para confirmar la medida.`)}">Mandar foto para confirmar</a>` + CAMBIO;
  h += bloque('Medida', prin, normales) + bloque('Alternativa: medida', alt, normales);
  const agmV = agm.filter(t => deAGM(t).length);
  if (agm.length) {
    h += prin.length || alt.length ? '' : '<p class="nota" style="margin-top:22px">Para este auto el catálogo solo indica batería AGM. No la cambies por una convencional sin confirmarlo con nosotros.</p>';
    h += agmV.length ? bloque('AGM, para autos con Start/Stop: medida', agmV, deAGM) : prin.length ? '' : bloque('AGM: medida', agm, deAGM);
  }
  if (aux.length) h += bloque('Batería auxiliar: medida', aux, t => PROD.filter(p => p.tipo === t && p.linea !== 'moto' && (p.linea === 'especial' || filas.some(f => (f[4] === t || f[5] === t) && f[3] === (p.marca === 'LTH AGM' ? 3 : 2)))));
  pintar(h);
};

/* ---------- Moto ---------- */
const filasM = () => window.MOTOS?.marcas[$('m-marca').value]?.[$('m-modelo').value] || [];
$('m-marca').onchange = e => { opciones($('m-modelo'), 'Elige el modelo', Object.keys(MOTOS.marcas[e.target.value] || {}).sort(orden)); opciones($('m-anio'), 'Año', []); };
$('m-modelo').onchange = () => { const a = anios(filasM()); opciones($('m-anio'), 'Año', a.length ? a : ['Todos']); };
$('p-moto').onsubmit = e => {
  e.preventDefault();
  const [ma, mo, y] = ['m-marca','m-modelo','m-anio'].map(i => $(i).value);
  if (!ma || !mo || !y) return error('Elige marca, modelo y año.');
  error();
  const filas = filasM().filter(f => y === 'Todos' || vale(f, +y));
  const para = `${nombreMarca(ma)} ${mo}${y === 'Todos' ? '' : ' ' + y}`;
  const tipos = [...new Set([0, 1, 2, 3].flatMap(i => filas.map(f => f[3][i]).filter(Boolean)))];
  const ps = tipos.flatMap(t => PROD.filter(p => p.linea === 'moto' && p.tipo === t));
  pintar(`<h2>${esc(para)}</h2><p class="nota" style="margin-top:14px">Lleva o manda foto de tu batería antes de comprar. Una vez activada no hay cambios por modelo incorrecto.</p>
  <a class="btn contorno" data-wa="${esc(`Hola, tengo una moto ${para}. Les mando foto de mi batería para verificar.`)}">Mandar foto para confirmar</a>${CAMBIO}
  <h3>Medidas del catálogo: ${esc(tipos.join(', '))}</h3>${rejilla(ps, para)}`);
};

/* ---------- Por medida ---------- */
$('medidas').innerHTML = [...new Set(PROD.map(p => p.linea === 'moto' ? p.tipo : p.nombre))].sort(orden).map(t => `<option value="${esc(t)}">`).join('');
$('p-tipo').onsubmit = e => {
  e.preventDefault();
  const v = $('q-tipo').value.trim(), q = plano(v);
  if (!q) return error('Escribe la medida de tu batería.');
  error();
  const claves = p => [p.tipo, p.nombre, p.marca + p.nombre].map(plano);
  let ps = PROD.filter(p => claves(p).includes(q)), exacta = ps.length;
  if (!exacta && q.length > 1) ps = PROD.filter(p => claves(p).some(k => k.startsWith(q)));
  
  pintar(ps.length ? `<h2>${exacta ? 'Medida' : 'Medidas que empiezan con'} ${esc(v.toUpperCase())}</h2><p class="intro">${exacta ? 'Confirma también el lado del poste positivo.' : 'No hay una medida exacta con ese nombre. Estas son las más parecidas.'}</p>${ps.some(p => p.linea === 'moto') ? '<p class="nota">En moto, manda foto de tu batería antes de comprar. Una vez activada no hay cambios por modelo incorrecto.</p>' : ''}${CAMBIO}${rejilla(ps)}`
    : `<h2>Medida ${esc(v.toUpperCase())}</h2><p class="intro">No la tenemos en el catálogo. Mándanos foto de tu batería y te decimos qué opción hay.</p><a class="btn verde" data-wa="${esc(`Hola, busco una batería medida ${v}. Les mando foto.`)}">Cotizar por WhatsApp</a>`);
};

/* Pestañas */
const TABS = ['auto', 'moto', 'tipo'];
const abrir = (t, foco) => { TABS.forEach(x => { const s = x === t; $('t-' + x).setAttribute('aria-selected', s); $('t-' + x).tabIndex = s ? 0 : -1; $('p-' + x).hidden = !s; }); error();
  $('foto-texto').textContent = t === 'moto' ? '¿No sabes cuál lleva tu moto?' : '¿No sabes cuál lleva tu auto?';
  if (foco) $('t-' + t).focus();
  if (t === 'moto' && !window.MOTOS) cargar('motos').then(() => conComunes($('m-marca'), Object.keys(MOTOS.marcas), ['ITALIKA','HONDA','YAMAHA','SUZUKI','BAJAJ','VENTO','KAWASAKI','KTM'])).catch(() => error('No se pudo cargar el buscador de motos. Escríbenos por WhatsApp.')); };
TABS.forEach((t, i) => { $('t-' + t).onclick = () => abrir(t); $('t-' + t).onkeydown = e => { const d = {ArrowRight: 1, ArrowLeft: 2}[e.key]; if (d) abrir(TABS[(i + d) % 3], true); }; });

/* ---------- Catálogo ---------- */
const LINEAS = [['auto','Auto'],['camion','Camión'],['moto','Moto'],['especial','Auxiliares y podadora']];
let linea = 'auto', marca = '', cuantas = 12;
const verCatalogo = () => {
  const base = PROD.filter(p => p.linea === linea), ps = base.filter(p => !marca || p.marca === marca);
  $('f-linea').innerHTML = LINEAS.map(([k, n]) => `<button aria-pressed="${k === linea}" data-l="${k}">${n}</button>`).join('');
  $('f-marca').innerHTML = '<option value="">Todas las marcas</option>' + [...new Set(base.map(p => p.marca))].map(m => `<option value="${esc(m)}"${m === marca ? ' selected' : ''}>${esc(nombreMarca(m))}</option>`).join('');
  $('nota-moto').hidden = linea !== 'moto';
  $('lista').innerHTML = ps.slice(0, cuantas).map(p => ficha(p)).join(''); enlazar($('lista'));
  $('mas').hidden = ps.length <= cuantas; $('mas').textContent = `Ver más baterías (${ps.length - cuantas})`;
};
$('f-linea').onclick = e => { const l = e.target.dataset.l; if (!l) return; linea = l; marca = ''; cuantas = 12; verCatalogo(); $('f-linea').querySelector('[aria-pressed=true]').focus(); };
$('f-marca').onchange = e => { marca = e.target.value; cuantas = 12; verCatalogo(); };
$('mas').onclick = () => { cuantas += 24; verCatalogo(); };
verCatalogo();

$('acc').innerHTML = accesorios.map(a => `<figure>${a.foto ? `<img src="${esc(a.foto)}" loading="lazy" alt="">` : '<span class="prox">Próximamente</span>'}<figcaption>${esc(a.nombre)}<small>Sujeto a disponibilidad</small><a data-wa="${esc(`Hola, quiero cotizar: ${a.nombre}.`)}">Cotizar por WhatsApp</a></figcaption></figure>`).join('');
enlazar(document);

/* ---------- Menú móvil ---------- */
const menu = $('menu'), menuBtn = $('menu-btn');
const verMenu = abierto => { menu.classList.toggle('abierto', abierto); menuBtn.setAttribute('aria-expanded', abierto); };
menuBtn.onclick = () => verMenu(!menu.classList.contains('abierto'));
menu.addEventListener('click', e => { if (e.target.closest('a')) verMenu(false); });
document.addEventListener('click', e => { if (!e.target.closest('header')) verMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('abierto')) { verMenu(false); menuBtn.focus(); } });

/* ---------- Botón para subir o bajar ---------- */
const ir = $('ir');
new IntersectionObserver(([e]) => {
  const subir = !e.isIntersecting && e.boundingClientRect.top < 0;
  ir.classList.toggle('subir', subir);
  ir.href = subir ? '#buscador' : '#contacto';
  ir.setAttribute('aria-label', subir ? 'Volver al buscador' : 'Bajar a contacto');
}, {rootMargin: '-70px 0px 0px'}).observe($('buscador'));
}

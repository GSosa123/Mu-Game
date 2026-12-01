// Equipo y botín: reglas (arriba) y mochila en pantalla (abajo). Los números se pueden ajustar aquí.
export const PIEZAS = {
  casco: { n: 'Casco', i: '🪖', peso: 1 }, pechera: { n: 'Pechera', i: '🛡️', peso: 1 }, pantalon: { n: 'Pantalón', i: '👖', peso: 1 },
  guantes: { n: 'Guantes', i: '🧤', peso: 1 }, botas: { n: 'Botas', i: '🥾', peso: 1 }, arma: { n: 'Espada', i: '🗡️', peso: 1 }, alas: { n: 'Alas', i: '🪽', peso: .3 }
};
export const ARMADURA = ['casco', 'pechera', 'pantalon', 'guantes', 'botas'];
export const TIPOS = [
  { n: 'Normal', color: '#c9c9c9', mult: 1 }, { n: 'Excelente', color: '#5dffa0', mult: 1.2 }, { n: 'Ancestral', color: '#ffa23a', mult: 1.35 }
];
// Beneficios extra de las piezas Excelentes y Ancestrales
export const OPCIONES = {
  vida: { n: 'Vida máxima', v: 4 }, defensa: { n: 'Menos daño recibido', v: 4 }, energia: { n: 'Energía máxima', v: 6 },
  dano: { n: 'Daño', v: 7 }, rapidez: { n: 'Velocidad de ataque', v: 7 }, robo: { n: 'Vida recuperada al derrotar', v: 3 }, oro: { n: 'Oro recogido', v: 20 }
};
const OPC_ARMADURA = ['vida', 'defensa', 'energia', 'oro'], OPC_ARMA = ['dano', 'rapidez', 'robo', 'oro'];
// Bono por reunir piezas Ancestrales del mismo estilo (5 de armadura + espada)
export const BONOS_ANCESTRALES = [
  { piezas: 2, n: '+10 % de defensa', defensa: 10 }, { piezas: 3, n: '+15 % de daño', dano: 15 },
  { piezas: 5, n: '+20 % de vida', vida: 20 }, { piezas: 6, n: '+25 % de daño y defensa', dano: 25, defensa: 25 }
];
// Cofres del Abismo: probabilidad (%) de pieza Excelente y Ancestral; el resto es premio común
export const COFRES = [null, { exc: 5.5, anc: .5 }, { exc: 9, anc: 1 }, { exc: 13.5, anc: 2.5 }, { exc: 19, anc: 5 }, { exc: 26, anc: 9 }];

const EXTRA = [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 31, 36, 42, 49, 57, 66];   // lo que suma cada nivel +0 a +15
const BONO_SET = { 10: 5, 11: 10, 12: 15, 13: 20, 14: 45, 15: 75 };
const BONO_ARMA = { 13: 20, 14: 45, 15: 75 };
export const MOCHILA_MAX = 30;

function sortear(lista, peso) {
  let r = Math.random() * lista.reduce((s, x) => s + peso(x), 0);
  return lista.find(x => (r -= peso(x)) < 0) ?? lista[lista.length - 1];
}
export const crearItem = (pieza, set, tipo = 0, nivel = 0, opciones = []) => ({ pieza, set, tipo, nivel, opciones });
const azarDe = n => Math.floor(Math.random() * n);
export function sortearOpciones(pieza, cuantas) {
  const libres = [...(pieza === 'arma' || pieza === 'alas' ? OPC_ARMA : OPC_ARMADURA)];
  return Array.from({ length: Math.min(cuantas, libres.length) }, () => libres.splice(azarDe(libres.length), 1)[0]);
}
export function itemAlAzar(cuantosSets, tipo = 0, nivelMax = 2) {
  let pieza;
  do pieza = sortear(Object.keys(PIEZAS), k => PIEZAS[k].peso); while (tipo === 2 && pieza === 'alas');
  // en las Excelentes, mientras más beneficios, más raro
  const cuantas = tipo === 1 ? sortear([[1, 65], [2, 25], [3, 8], [4, 2]], x => x[1])[0] : tipo === 2 ? 1 : 0;
  return crearItem(pieza, azarDe(cuantosSets), tipo, azarDe(nivelMax + 1), sortearOpciones(pieza, cuantas));
}
export function abrirCofre(n, cuantosSets) {
  const r = Math.random() * 100, c = COFRES[n];
  if (r < c.anc) return { item: itemAlAzar(cuantosSets, 2, n) };
  if (r < c.anc + c.exc) return { item: itemAlAzar(cuantosSets, 1, n) };
  const comun = Math.random();
  if (comun < .4) return { gemas: 1 + azarDe(n + 1) };
  if (comun < .7) return { oro: n * (80 + azarDe(121)) };
  return { item: itemAlAzar(cuantosSets, 0, n) };
}

export function valor(it) {   // daño (espada), defensa (armadura) o % de daño y defensa (alas)
  const m = TIPOS[it.tipo].mult;
  if (it.pieza === 'arma') return Math.round((6 + EXTRA[it.nivel] * .6) * m);
  if (it.pieza === 'alas') return Math.round((8 + it.nivel * 1.5) * m);
  return Math.round((3 + EXTRA[it.nivel] * .4) * m);
}
export function totales(equipo) {
  let defensa = 0;
  for (const p of ARMADURA) if (equipo[p]) defensa += valor(equipo[p]);
  const piezas = ARMADURA.map(p => equipo[p]);
  const completo = piezas.every(x => x && x.set === piezas[0].set);
  const menor = completo ? Math.min(...piezas.map(x => x.nivel)) : 0;
  const bonoSet = completo ? (BONO_SET[menor] ?? 0) + 10 : 0;   // 10 % por set completo, más el de nivel
  const alas = equipo.alas ? valor(equipo.alas) : 0;
  const arma = equipo.arma;
  // beneficios extra de cada pieza puesta
  const extra = Object.fromEntries(Object.keys(OPCIONES).map(k => [k, 0]));
  for (const it of Object.values(equipo)) if (it) for (const o of it.opciones) extra[o] += OPCIONES[o].v;
  // sets Ancestrales: cuenta el estilo con más piezas
  const cuenta = {};
  for (const p of [...ARMADURA, 'arma']) if (equipo[p]?.tipo === 2) cuenta[equipo[p].set] = (cuenta[equipo[p].set] ?? 0) + 1;
  const [ancSet, ancPiezas = 0] = Object.entries(cuenta).sort((a, b) => b[1] - a[1])[0] ?? [];
  const activos = BONOS_ANCESTRALES.filter(b => ancPiezas >= b.piezas);
  const anc = k => activos.reduce((s, b) => s + (b[k] ?? 0), 0);
  return {
    completo, menor, bonoSet, alas, extra, ancSet, ancPiezas, activos,
    dano: arma ? valor(arma) : 0,
    multDano: (1 + (arma ? BONO_ARMA[arma.nivel] ?? 0 : 0) / 100) * (1 + alas / 100) * (1 + (extra.dano + anc('dano')) / 100),
    defensa: Math.round(defensa * (1 + bonoSet / 100) * (1 + alas / 100) * (1 + anc('defensa') / 100)),
    reduccion: Math.min(40, extra.defensa), vidaPct: extra.vida + anc('vida'), energiaPct: extra.energia
  };
}
export const costoForja = it => ({ gemas: it.nivel < 9 ? 1 : it.nivel < 12 ? 2 : 3, oro: 20 * (it.nivel + 1) });
export const probForja = it => it.nivel < 6 ? 100 : it.nivel < 9 ? 60 : it.nivel < 12 ? 45 : 30;
export function forjar(it) {   // el objeto nunca se destruye
  if (Math.random() * 100 < probForja(it)) { it.nivel++; return true; }
  if (it.nivel >= 9) it.nivel = 9; else if (it.nivel > 6) it.nivel--;
  return false;
}
export const precioVenta = it => (10 + it.nivel * 8) * [1, 8, 25][it.tipo] * Math.max(1, it.opciones.length);
export const PRECIO_GEMA = 100;
export const BAUL_MAX = 60;
export const TIENDA = {
  pVida: { n: '🧪 5 pociones de vida', precio: 40 }, pEnergia: { n: '💧 5 pociones de energía', precio: 40 }, gema: { n: '💎 Gema de forja', precio: PRECIO_GEMA }
};

/* ---------- Mochila en pantalla ---------- */
export function crearMochila({ estado, sets, alCambiar, sonido, nuevaPartida, pociones, pantallas }) {
  let modo = 'bolso';
  const TITULOS = { bolso: 'Inventario', herrero: '⚒ Bruna, la herrera', tienda: '🛒 Marta, la mercader', baul: '🧰 Aldo, el guardabaúl' };
  const nombre = it => `${PIEZAS[it.pieza].n} ${sets[it.set].nombre}${it.tipo ? ' ' + TIPOS[it.tipo].n : ''}${it.nivel ? ' +' + it.nivel : ''}`;
  let premio = '';
  const fondo = document.querySelector('#fondo'), cuerpo = document.querySelector('#hojaCuerpo'), hoja = document.querySelector('#hoja');
  let elegido = null, mensaje = '', ayuda = false, confirmar = '';

  const casilla = (it, donde, clave) => {
    if (!it) return `<button class="obj vacio" disabled title="${PIEZAS[clave]?.n ?? ''}">${PIEZAS[clave]?.i ?? ''}</button>`;
    const marcado = elegido === it ? ' marcado' : '';
    return `<button class="obj${marcado}" data-donde="${donde}" data-clave="${clave}" style="--q:${TIPOS[it.tipo].color};--s:${sets[it.set].armadura}" aria-label="${nombre(it)}">${PIEZAS[it.pieza].i}<small>+${it.nivel}</small></button>`;
  };
  const dondeEsta = it => Object.keys(estado.equipo).find(k => estado.equipo[k] === it) ?? (estado.mochila.includes(it) ? 'mochila' : estado.baul.includes(it) ? 'baul' : null);
  const unidad = p => p === 'arma' ? 'de daño' : p === 'alas' ? '% de daño y defensa' : 'de defensa';

  function detalle() {
    const donde = elegido && dondeEsta(elegido);
    if (!donde) return `<p class="gris">${mensaje || 'Elige un objeto'}</p>`;
    const it = elegido, puesto = donde !== 'mochila' && donde !== 'baul', actual = estado.equipo[it.pieza];
    const dif = !puesto && actual ? valor(it) - valor(actual) : 0;
    const c = costoForja(it), puede = it.nivel < 15 && estado.gemas >= c.gemas && estado.oro >= c.oro;
    return `<h3 style="color:${TIPOS[it.tipo].color}">${nombre(it)}</h3>
      <p>${TIPOS[it.tipo].n} · ${valor(it)} ${unidad(it.pieza)} ${dif ? `<b class="${dif > 0 ? 'sube' : 'baja'}">${dif > 0 ? '▲' : '▼'} ${Math.abs(dif)}</b>` : ''}</p>
      ${it.opciones.map(o => `<p class="sube">✦ ${OPCIONES[o].n} +${OPCIONES[o].v} %</p>`).join('')}
      ${it.tipo === 2 ? `<p class="gris">Set Ancestral ${sets[it.set].nombre}: ${BONOS_ANCESTRALES.map(b => b.piezas + ' piezas ' + b.n).join(' · ')}</p>` : ''}
      ${modo === 'herrero' ? (it.nivel < 15 ? `<p class="gris">Forja a +${it.nivel + 1}: ${probForja(it)} % · 💎 ${c.gemas} · 🪙 ${c.oro}${probForja(it) < 100 && it.nivel > 6 ? ` · ⚠ si falla ${it.nivel >= 9 ? 'vuelve a +9' : 'baja un nivel'}` : ''}</p>` : '<p class="gris">Nivel máximo</p>') : ''}
      <div class="acciones">${botones(it, donde, puesto, puede)}</div>
      <p class="resultado">${mensaje}</p>`;
  }

  function botones(it, donde, puesto, puede) {
    if (modo === 'herrero') return it.nivel < 15 ? `<button data-acc="forjar" class="principal" ${puede ? '' : 'disabled'}>⚒ Forjar</button>` : '';
    if (modo === 'tienda') return donde === 'mochila' ? `<button data-acc="vender" class="principal">${confirmar === 'vender' ? (it.tipo ? '⚠ Es valioso. ¿Seguro?' : '¿Seguro?') : 'Vender'} 🪙 ${precioVenta(it)}</button>` : '<span class="gris">Solo se vende lo que está en la mochila</span>';
    if (modo === 'baul') return donde === 'baul' ? '<button data-acc="retirar" class="principal">⬇ Retirar</button>' : donde === 'mochila' ? '<button data-acc="guardar" class="principal">⬆ Guardar</button>' : '<span class="gris">Quítalo primero para guardarlo</span>';
    return puesto ? '<button data-acc="quitar">Quitar</button>' : donde === 'mochila' ? '<button data-acc="equipar" class="principal">Equipar</button>' : '';
  }

  const cabecera = titulo => `<div class="cab"><b>${titulo}</b><span>🪙 ${estado.oro} · 💎 ${estado.gemas}</span><button data-acc="cerrar" aria-label="Cerrar">✕</button></div>`;
  const rejillaMochila = () => `<p class="gris">Mochila ${estado.mochila.length}/${MOCHILA_MAX}</p>
      <div class="rejilla">${estado.mochila.map((it, i) => casilla(it, 'mochila', i)).join('') || '<span class="gris">Vacía</span>'}</div>`;
  const rejillaPuesto = () => `<div class="rejilla puesto">${Object.keys(PIEZAS).map(k => casilla(estado.equipo[k], 'equipo', k)).join('')}</div>`;

  function pintar() {
    if (pantallas[modo]) { cuerpo.innerHTML = cabecera(pantallas[modo].titulo) + pantallas[modo].html(); return; }
    const det = `<div class="det">${detalle()}</div>`;
    let html = cabecera(TITULOS[modo]);
    if (modo === 'bolso') {
      const t = totales(estado.equipo), r = estado.resumen();
      html += `<p>⚔ Daño ${r.dano} · 🛡 Defensa ${r.defensa} · ❤ Vida ${r.vida}</p>
      <p class="${t.completo ? 'sube' : 'gris'}">${t.completo ? `✦ Set ${sets[estado.equipo.casco.set].nombre} completo: +${t.bonoSet} % de defensa` : 'Sin bono de set'}
        <button class="info" data-acc="ayuda" aria-label="Cómo funciona">ⓘ</button></p>
      ${t.ancPiezas >= 2 ? `<p style="color:${TIPOS[2].color}">✦ Ancestral ${sets[t.ancSet].nombre} (${t.ancPiezas}): ${t.activos.map(b => b.n).join(' · ')}</p>` : ''}
      ${ayuda ? `<p class="nota">Completa las 5 piezas de armadura del mismo set para ganar 10 % de defensa; con todas en +10 o más el bono crece (cuenta la pieza más baja). La espada gana daño extra desde +13. En la ciudad: Bruna forja, Marta compra y vende, y Aldo guarda tus cosas. Una forja fallida nunca destruye el objeto. Los Dragones Dorados sueltan Cofres del Abismo: mientras más alto el cofre, mejor suerte, pero nada está garantizado. Excelente / Ancestral: ${COFRES.slice(1).map((c, i) => `+${i + 1} ${c.exc} % / ${c.anc} %`).join(' · ')}.</p>` : ''}
      ${rejillaPuesto()}${det}
      <p class="gris">Cofres del Abismo</p>
      ${estado.cofres.some(c => c) ? `<div class="acciones">${estado.cofres.map((c, i) => c ? `<button class="cofre" data-cofre="${i + 1}">🎁 +${i + 1} × ${c} · Abrir</button>` : '').join('')}</div>` : '<p class="gris">🐉 Caza Dragones Dorados para conseguirlos</p>'}
      ${premio}${rejillaMochila()}
      <p class="gris">Dragón: <a href="https://sketchfab.com/3d-models/eca98cf6cd084c1596cecf716e110c29" target="_blank" rel="noopener" style="color:inherit">«Animated Dragon Three Motion Loops»</a> de LasquetiSpice · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener" style="color:inherit">CC BY 4.0</a> · teñido y ajustado</p>
      <div class="acciones pie"><button data-acc="nueva">${confirmar === 'nueva' ? '⚠ Se borra todo. ¿Seguro?' : 'Nueva partida'}</button></div>`;
    } else if (modo === 'herrero') {
      html += `<p class="gris">Forja con gemas y oro. Un fallo nunca destruye el objeto.</p>${rejillaPuesto()}${det}${rejillaMochila()}`;
    } else if (modo === 'tienda') {
      html += `<div class="acciones">${Object.entries(TIENDA).map(([k, a]) => `<button data-compra="${k}" ${estado.oro >= a.precio ? '' : 'disabled'}>${a.n} · 🪙 ${a.precio}</button>`).join('')}</div>
      <p class="gris">Tienes 🧪 ${pociones.vida} y 💧 ${pociones.energia}</p>${det}${rejillaMochila()}`;
    } else {
      html += `${det}<p class="gris">Baúl ${estado.baul.length}/${BAUL_MAX}</p>
      <div class="rejilla">${estado.baul.map((it, i) => casilla(it, 'baul', i)).join('') || '<span class="gris">Vacío</span>'}</div>${rejillaMochila()}`;
    }
    cuerpo.innerHTML = html;
  }

  cuerpo.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (pantallas[modo] && b.dataset.acc !== 'cerrar') { pantallas[modo].clic(b); if (abierta()) pintar(); return; }
    if (b.dataset.compra) {
      const a = TIENDA[b.dataset.compra];
      if (estado.oro < a.precio) return;
      estado.oro -= a.precio;
      if (b.dataset.compra === 'gema') estado.gemas++; else pociones[b.dataset.compra === 'pVida' ? 'vida' : 'energia'] += 5;
      sonido('pocion'); alCambiar(); return pintar();
    }
    if (b.dataset.cofre) {
      const n = +b.dataset.cofre;
      if (!estado.cofres[n - 1]) return;
      if (estado.mochila.length >= MOCHILA_MAX) { premio = '<p class="baja">⚠ Haz espacio en la mochila antes de abrirlo</p>'; return pintar(); }
      estado.cofres[n - 1]--;
      const p = abrirCofre(n, sets.length);
      let texto, color = '#ebe6da';
      if (p.item) { estado.mochila.push(p.item); elegido = p.item; texto = nombre(p.item); color = TIPOS[p.item.tipo].color; sonido(p.item.tipo ? 'tesoro' : 'pocion'); }
      else { if (p.gemas) estado.gemas += p.gemas; else estado.oro += p.oro; texto = p.gemas ? `💎 ${p.gemas} gema(s)` : `🪙 ${p.oro} de oro`; sonido('pocion'); }
      premio = `<p class="premio${p.item?.tipo ? ' raro' : ''}" style="color:${color}">🎁 Cofre +${n}: ${texto}</p>`;
      mensaje = ''; confirmar = ''; alCambiar(); return pintar();
    }
    if (b.dataset.donde) {
      elegido = estado[b.dataset.donde][b.dataset.clave];
      mensaje = ''; confirmar = ''; pintar(); return;
    }
    const acc = b.dataset.acc, it = elegido;
    premio = '';
    const previa = confirmar; confirmar = ''; mensaje = '';
    if (acc === 'cerrar') return cerrar();
    if (acc === 'ayuda') ayuda = !ayuda;
    if (acc === 'equipar') {
      const i = estado.mochila.indexOf(it), anterior = estado.equipo[it.pieza];
      estado.mochila.splice(i, 1); if (anterior) estado.mochila.splice(i, 0, anterior);
      estado.equipo[it.pieza] = it; sonido('pocion');
    }
    if (acc === 'quitar') {
      if (estado.mochila.length >= MOCHILA_MAX) mensaje = '⚠ La mochila está llena';
      else { estado.equipo[it.pieza] = null; estado.mochila.push(it); }
    }
    if (acc === 'forjar') {
      const c = costoForja(it);
      if (it.nivel < 15 && estado.gemas >= c.gemas && estado.oro >= c.oro) {
        estado.gemas -= c.gemas; estado.oro -= c.oro;
        const bien = forjar(it); sonido(bien ? 'nivel' : 'dano');
        mensaje = bien ? `✅ ¡Subió a +${it.nivel}!` : `⚠ Falló. Quedó en +${it.nivel}`;
      }
    }
    if (acc === 'vender') {
      if (previa !== 'vender') confirmar = 'vender';
      else { estado.oro += precioVenta(it); estado.mochila.splice(estado.mochila.indexOf(it), 1); elegido = null; sonido('pocion'); }
    }
    if (acc === 'guardar') { if (estado.baul.length >= BAUL_MAX) mensaje = '⚠ El baúl está lleno'; else { estado.mochila.splice(estado.mochila.indexOf(it), 1); estado.baul.push(it); sonido('pocion'); } }
    if (acc === 'retirar') { if (estado.mochila.length >= MOCHILA_MAX) mensaje = '⚠ La mochila está llena'; else { estado.baul.splice(estado.baul.indexOf(it), 1); estado.mochila.push(it); sonido('pocion'); } }
    if (acc === 'nueva') { if (previa !== 'nueva') confirmar = 'nueva'; else return nuevaPartida(); }
    alCambiar(); pintar();
  });

  const abierta = () => fondo.classList.contains('abierta');
  function abrir(nuevo = 'bolso') { modo = nuevo; hoja.setAttribute('aria-label', TITULOS[modo] ?? pantallas[modo].titulo); premio = ''; elegido = null; mensaje = ''; confirmar = ''; fondo.classList.add('abierta'); pintar(); }
  function cerrar() { fondo.classList.remove('abierta'); hoja.style.transform = ''; }
  fondo.addEventListener('pointerdown', e => { if (e.target === fondo) cerrar(); });
  const asa = document.querySelector('#asa');   // deslizar hacia abajo para cerrar
  let inicio = null;
  asa.addEventListener('pointerdown', e => { inicio = e.clientY; asa.setPointerCapture(e.pointerId); });
  asa.addEventListener('pointermove', e => { if (inicio !== null) hoja.style.transform = `translateY(${Math.max(0, e.clientY - inicio)}px)`; });
  asa.addEventListener('pointerup', e => { const bajo = e.clientY - inicio; inicio = null; if (bajo > 80) cerrar(); else hoja.style.transform = ''; });

  return { abrir, cerrar, abierta, nombre, modo: () => modo, pintar };
}

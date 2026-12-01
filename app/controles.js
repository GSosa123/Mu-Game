// Joystick redondo (abajo a la izquierda) y teclas de vidrio en pantalla. En computador también sirven las flechas.
const TECLAS = [
  { id: 'v', letra: 'V', nombre: 'Inventario' }, { id: 'c', letra: 'C', nombre: 'Personaje' }, { id: 'm', letra: 'M', nombre: 'Viajar' },
  { id: 'tab', letra: 'Tab', nombre: 'Mapa' }, { id: 'g', letra: 'G', nombre: 'Clan' }
];
const FLECHAS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

export function crearControles({ alPulsar, alTocar }) {
  const estilo = document.createElement('style');
  estilo.textContent = `
    #joystick{position:fixed;z-index:2;left:calc(env(safe-area-inset-left) + 18px);bottom:calc(env(safe-area-inset-bottom) + 108px);width:118px;height:118px;border-radius:50%;
      background:radial-gradient(circle,#ffffff14,#ffffff08 62%,#ffffff12);border:1px solid #ffffff38;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);touch-action:none;cursor:grab}
    #joystick i{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;background:radial-gradient(circle at 38% 30%,#ffffff70,#ffffff24);border:1px solid #ffffff66;box-shadow:0 3px 10px #0008;pointer-events:none}
    #joystick.activo{background:radial-gradient(circle,#ffffff20,#ffffff10 62%,#ffffff1c);border-color:#ffd96a99}
    #teclas{position:fixed;z-index:2;right:calc(env(safe-area-inset-right) + 10px);bottom:calc(env(safe-area-inset-bottom) + 108px);display:flex;flex-direction:column-reverse;gap:7px;align-items:flex-end}
    #teclas button{display:flex;flex-direction:column;align-items:center;justify-content:center;width:54px;height:46px;border-radius:12px;color:#fff;
      background:#ffffff0d;border:1px solid #ffffff30;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);text-shadow:0 1px 3px #000;opacity:.72;transition:opacity .15s,background .15s}
    #teclas b{font-size:15px;line-height:1.1}
    #teclas small{font-size:9px;line-height:1.1;opacity:.85}
    #teclas button:hover,#teclas button.pulsada{opacity:1;background:#ffd96a38;border-color:#ffd96a}
    #registro{bottom:auto!important;top:calc(env(safe-area-inset-top) + 112px)}
    @media(min-width:1000px){#joystick,#teclas{bottom:calc(env(safe-area-inset-bottom) + 18px)}}
    @media(max-height:560px){#joystick{width:100px;height:100px;bottom:calc(env(safe-area-inset-bottom) + 112px)}#teclas{flex-direction:row-reverse;bottom:calc(env(safe-area-inset-bottom) + 112px)}#teclas button{width:46px;height:40px}}
  `;
  document.head.append(estilo);

  const joystick = document.createElement('div');
  joystick.id = 'joystick'; joystick.setAttribute('aria-label', 'Joystick para caminar');
  joystick.innerHTML = '<i></i>';
  const perilla = joystick.firstElementChild;
  const teclas = document.createElement('div'); teclas.id = 'teclas';
  const botones = {};
  for (const t of TECLAS) {
    const b = document.createElement('button');
    b.innerHTML = `<b>${t.letra}</b><small>${t.nombre}</small>`;
    b.title = `${t.nombre} (tecla ${t.letra})`;
    b.onclick = () => { alTocar(); alPulsar(t.id); b.blur(); };
    teclas.append(b); botones[t.id] = b;
  }
  document.body.insertBefore(teclas, document.querySelector('#fondoMapa'));
  document.body.insertBefore(joystick, teclas);

  let dedo = null, x = 0, y = 0;
  function mover(e) {
    const r = joystick.getBoundingClientRect(), radio = r.width / 2 - 12;
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const largo = Math.hypot(dx, dy);
    if (largo > radio) { dx *= radio / largo; dy *= radio / largo; }
    perilla.style.transform = `translate(${dx}px,${dy}px)`;
    x = dx / radio; y = dy / radio;
  }
  function soltar() { dedo = null; x = y = 0; perilla.style.transform = ''; joystick.classList.remove('activo'); }
  joystick.addEventListener('pointerdown', e => {
    e.preventDefault(); alTocar(); dedo = e.pointerId; joystick.classList.add('activo');
    try { joystick.setPointerCapture(dedo); } catch (err) {}
    mover(e);
  });
  joystick.addEventListener('pointermove', e => { if (e.pointerId === dedo) mover(e); });
  for (const fin of ['pointerup', 'pointercancel', 'lostpointercapture']) joystick.addEventListener(fin, e => { if (e.pointerId === dedo) soltar(); });

  const apretadas = new Set();
  const idDe = e => e.key === 'Tab' ? 'tab' : e.key.toLowerCase() === 'i' ? 'v' : e.key.toLowerCase();
  addEventListener('keydown', e => {
    if (FLECHAS[e.key]) { e.preventDefault(); apretadas.add(e.key); }
    botones[idDe(e)]?.classList.add('pulsada');
  });
  addEventListener('keyup', e => { apretadas.delete(e.key); botones[idDe(e)]?.classList.remove('pulsada'); });
  const limpiar = () => { apretadas.clear(); soltar(); Object.values(botones).forEach(b => b.classList.remove('pulsada')); };
  addEventListener('blur', limpiar);

  return {
    limpiar,
    // dirección en pantalla: x derecha, y abajo, y fuerza de 0 a 1; null si no se está usando
    direccion() {
      let dx = x, dy = y;
      for (const k of apretadas) { dx += FLECHAS[k][0]; dy += FLECHAS[k][1]; }
      const largo = Math.hypot(dx, dy);
      return largo < .18 ? null : { x: dx / largo, y: dy / largo, fuerza: Math.min(1, largo) };
    }
  };
}

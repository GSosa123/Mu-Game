// El mundo: la ciudad y las zonas de caza (escenarios, personajes y portales). Los datos de cada zona están en datos.json.
export function crearMundo({ THREE, escena, suelo, texPiedra, pintar, pieza, mat, caja, brillo, etiqueta, azar, llamas, sol, cielo, zonas, LIMITE }) {
  const grupo = (x, y, z, padre) => { const g = new THREE.Group(); g.position.set(x, y, z); padre.add(g); return g; };
  const cilindro = (a, b, alto, lados = 8) => new THREE.CylinderGeometry(a, b, alto, lados);
  const cono = (r, alto, lados = 7) => new THREE.ConeGeometry(r, alto, lados);
  const manchas = (g, n, tono, sat, luz, tam) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = `hsl(${azar(...tono)} ${azar(...sat)}% ${azar(...luz)}%)`;
      g.beginPath(); g.ellipse(azar(0, 512), azar(0, 512), azar(1, tam), azar(1, tam * .65), azar(0, 3), 0, 7); g.fill();
    }
  };
  const repetir = t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10); return t; };
  const texPasto = repetir(pintar(512, g => { g.fillStyle = '#34452a'; g.fillRect(0, 0, 512, 512); manchas(g, 5500, [60, 115], [22, 42], [14, 33], 9); manchas(g, 260, [28, 40], [25, 40], [20, 32], 14); }));
  const texCeniza = repetir(pintar(512, g => {
    g.fillStyle = '#2b2423'; g.fillRect(0, 0, 512, 512); manchas(g, 4200, [5, 28], [6, 16], [8, 24], 10);
    g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      let x = azar(60, 450), y = azar(60, 450);
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += azar(-34, 34); y += azar(-34, 34); g.lineTo(x, y); }
      g.strokeStyle = '#7a1c08'; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#ff7a1a'; g.lineWidth = 2; g.stroke();
    }
  }));

  const madera = mat(0x4a3423), piedra = mat(0x6a5d4c), oscuro = mat(0x453c32), pared = mat(0xb7a183), teja = mat(0x8a3326), teja2 = mat(0x2f4a68);
  const hoja = mat(0x2c5230), hoja2 = mat(0x3d6a34), negro = mat(0x241c1a), roca = mat(0x574743);
  const lava = new THREE.MeshBasicMaterial({ color: 0xff5a10 }), agua = new THREE.MeshStandardMaterial({ color: 0x3a8ac8, metalness: .6, roughness: .15, emissive: 0x103a58 });
  const luzBlanca = new THREE.MeshStandardMaterial({ color: 0xffe9a8, emissive: 0xffc23a, emissiveIntensity: 1.2 });

  const llama = (x, y, z, color, tam, padre) => { const s = brillo(color, tam); s.position.set(x, y, z); s.userData.tam = tam; padre.add(s); llamas.push(s); return s; };
  function muralla(g, material, remate, colorFuego) {
    for (let i = 0; i < 56; i++) {
      const a = i / 56 * Math.PI * 2, x = Math.cos(a) * (LIMITE + 1.6), z = Math.sin(a) * (LIMITE + 1.6);
      pieza(caja(4, azar(1.6, 3.4), 1.1), material, x, .9, z, g).rotation.y = -a + Math.PI / 2;
      if (i % 4 === 0) { pieza(caja(1.7, 5, 1.7), remate, x, 2.5, z, g).rotation.y = -a; llama(x, 5.5, z, colorFuego, 2.4, g); }
    }
  }
  function escombros(g, n, a, b) {
    for (let i = 0; i < n; i++) {
      const ang = azar(0, 6.28), r = azar(9, LIMITE);
      pieza(new THREE.DodecahedronGeometry(azar(.12, .45)), i % 2 ? a : b, Math.cos(ang) * r, .1, Math.sin(ang) * r, g).rotation.set(azar(0, 3), azar(0, 3), 0);
    }
  }
  /* puntos al azar lejos del centro y de los portales */
  function sitios(n, min, portales) {
    const lista = [];
    while (lista.length < n) {
      const a = azar(0, 6.28), r = azar(min, LIMITE + 9), x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (!portales.some(p => Math.hypot(p.x - x, p.z - z) < 6)) lista.push([x, z]);
    }
    return lista;
  }

  const construir = {
    ciudad(g) {
      muralla(g, piedra, oscuro, 0xff7a1a); escombros(g, 25, piedra, oscuro);
      [[-17, -9, teja], [-7, -18, teja2], [8, -18, teja], [18, -8, teja2], [-22, 8, teja2], [22, 10, teja]].forEach(([x, z, techo]) => {
        const casa = grupo(x, 0, z, g); casa.rotation.y = Math.atan2(-x, -z);
        pieza(caja(6.4, 3.4, 4.6), pared, 0, 1.7, 0, casa);
        const t = pieza(cono(4.8, 2.8, 4), techo, 0, 4.7, 0, casa); t.rotation.y = Math.PI / 4; t.scale.z = .76;
        pieza(caja(1.2, 2, .2), madera, 0, 1, 2.32, casa);
        [-2, 2].forEach(v => pieza(caja(.9, .9, .15), luzBlanca, v, 1.9, 2.31, casa));
        [-3.1, 3.1].forEach(v => pieza(caja(.28, 3.5, .28), madera, v, 1.75, 2.32, casa));
      });
      /* fuente al centro */
      pieza(cilindro(3, 3.3, .7, 16), piedra, 0, .35, -4, g);
      pieza(cilindro(2.6, 2.6, .12, 16), agua, 0, .72, -4, g);
      pieza(cilindro(.4, .6, 2.2), piedra, 0, 1.6, -4, g);
      pieza(cilindro(1.2, .5, .35, 12), piedra, 0, 2.8, -4, g);
      pieza(new THREE.OctahedronGeometry(.45), luzBlanca, 0, 3.6, -4, g); llama(0, 3.6, -4, 0xffd060, 2.2, g);
    },
    bosque(g, portales) {
      escombros(g, 70, piedra, oscuro);
      sitios(210, 12, portales).forEach(([x, z], i) => {
        const alto = azar(.8, 1.35), a = grupo(x, 0, z, g); a.scale.setScalar(alto);
        pieza(cilindro(.25, .42, 2, 6), madera, 0, 1, 0, a);
        pieza(cono(1.7, 3, 7), i % 3 ? hoja : hoja2, 0, 3.1, 0, a);
        pieza(cono(1.2, 2.3, 7), i % 3 ? hoja2 : hoja, 0, 4.6, 0, a);
      });
      sitios(45, 8, portales).forEach(([x, z]) => {
        pieza(cilindro(.08, .12, .35, 6), pared, x, .18, z, g);
        pieza(new THREE.SphereGeometry(.28, 8, 5, 0, 6.29, 0, 1.6), teja, x, .32, z, g);
      });
    },
    volcan(g, portales) {
      muralla(g, roca, negro, 0xff3a08); escombros(g, 90, roca, negro);
      sitios(10, 14, portales).forEach(([x, z]) => {
        const r = azar(1.6, 3.4);
        const charco = new THREE.Mesh(new THREE.CircleGeometry(r, 9), lava); charco.rotation.x = -Math.PI / 2; charco.position.set(x, .05, z); g.add(charco);
        pieza(new THREE.TorusGeometry(r, .3, 5, 9), negro, x, .1, z, g).rotation.x = -Math.PI / 2;
        llama(x, .6, z, 0xff4a08, r * 1.7, g);
      });
      sitios(55, 11, portales).forEach(([x, z], i) => {
        if (i % 2) {
          const p = pieza(cono(azar(.5, 1.2), azar(2, 5), 5), i % 4 === 1 ? roca : negro, x, 1.2, z, g); p.rotation.set(azar(-.25, .25), azar(0, 3), azar(-.25, .25));
        } else {
          const a = grupo(x, 0, z, g);
          pieza(cilindro(.14, .34, 3.4, 5), negro, 0, 1.7, 0, a);
          [-1, 1].forEach(l => pieza(cilindro(.05, .13, 1.7, 5), negro, l * .55, 2.7 + l * .35, 0, a).rotation.z = -l * .85);
        }
      });
    }
  };

  /* personajes de la ciudad */
  function personaje(n, g) {
    const raiz = grupo(n.x, 0, n.z, g), ropa = mat(n.ropa), piel = mat(0xd9a47a);
    [-.22, .22].forEach(x => pieza(caja(.28, .8, .3), oscuro, x, .4, 0, raiz));
    pieza(cilindro(.42, .62, 1.3, 10), ropa, 0, 1.35, 0, raiz);
    pieza(new THREE.SphereGeometry(.33, 12, 10), piel, 0, 2.32, 0, raiz);
    pieza(new THREE.SphereGeometry(.36, 12, 8, 0, 6.29, 0, 1.45), mat(n.pelo), 0, 2.38, -.03, raiz);
    [-1, 1].forEach(l => pieza(cilindro(.12, .1, .95, 7), ropa, l * .56, 1.45, 0, raiz).rotation.z = l * .22);
    if (n.id === 'herrero') {
      pieza(caja(1.1, .35, .55), mat(0x333238), 1.5, .75, .4, raiz); pieza(caja(.45, .6, .4), oscuro, 1.5, .3, .4, raiz);
      pieza(caja(.55, .3, .3), mat(0x777780), .78, 1.15, .35, raiz);
    }
    if (n.id === 'tienda') {
      pieza(caja(2.4, .8, .8), madera, 0, .4, 1.1, raiz);
      [-.7, 0, .7].forEach((x, i) => pieza(new THREE.SphereGeometry(.18, 8, 8), [lava, agua, luzBlanca][i], x, 1, 1.1, raiz));
      [-1.35, 1.35].forEach(x => pieza(cilindro(.07, .07, 3.4), madera, x, 1.7, .9, raiz));
      pieza(caja(3.2, .18, 1.1), teja, 0, 3.6, -.1, raiz).rotation.x = .22;
    }
    if (n.id === 'baul') {
      pieza(caja(1.4, .8, .9), madera, 1.5, .4, .3, raiz); pieza(cilindro(.45, .45, 1.4, 10), madera, 1.5, .8, .3, raiz).rotation.z = Math.PI / 2;
      [-.45, .45].forEach(x => pieza(caja(.14, .95, .96), luzBlanca, 1.5 + x, .62, .3, raiz));
    }
    raiz.rotation.y = Math.atan2(-n.x, -n.z);
    const toque = new THREE.Mesh(cilindro(1.5, 1.5, 3.2), new THREE.MeshBasicMaterial()); toque.visible = false; toque.position.y = 1.6; raiz.add(toque);
    const et = etiqueta(''); et.innerHTML = `<span style="color:#7fe6a0;font-weight:800">${n.nombre}</span><br><small>${n.oficio}</small>`;
    const npc = { ...n, raiz, et };
    raiz.traverse(o => o.userData.npc = npc);
    return npc;
  }

  function portal(p, g) {
    const raiz = grupo(p.x, 0, p.z, g), destino = zonas[p.a];
    const energia = new THREE.MeshBasicMaterial({ color: destino.color, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false });
    const marco = pieza(new THREE.TorusGeometry(1.5, .22, 8, 28), oscuro, 0, 1.75, 0, raiz);
    const disco = new THREE.Mesh(new THREE.CircleGeometry(1.35, 28), energia); disco.position.y = 1.75; raiz.add(disco);
    raiz.rotation.y = Math.atan2(-p.x, -p.z);
    llama(0, 1.75, 0, destino.color, 3.6, raiz);
    const et = etiqueta(''); et.innerHTML = `<span style="font-weight:800">➜ ${destino.nombre}</span><br><small>Nivel ${destino.nivel}</small>`;
    return { ...p, raiz, marco, disco, et };
  }

  const hechas = {};
  for (const [id, z] of Object.entries(zonas)) {
    const g = new THREE.Group(); g.visible = false; escena.add(g);
    const desde = llamas.length;
    construir[id](g, z.portales);
    hechas[id] = { g, llamas: llamas.splice(desde), npcs: (z.personajes ?? []).map(n => personaje(n, g)), portales: z.portales.map(p => portal(p, g)) };
  }
  const todos = Object.values(hechas);
  let actual = null;

  function mostrar(id) {
    const z = zonas[id];
    actual = id;
    for (const [k, h] of Object.entries(hechas)) {
      h.g.visible = k === id;
      [...h.npcs, ...h.portales].forEach(x => x.et.style.display = k === id ? '' : 'none');
    }
    llamas.length = 0; llamas.push(...hechas[id].llamas);
    suelo.material.map = { ciudad: texPiedra, bosque: texPasto, volcan: texCeniza }[id]; suelo.material.needsUpdate = true;
    escena.background.set(z.cielo); escena.fog.color.set(z.cielo);
    cielo.color.set(z.luzCielo); sol.color.set(z.luzSol);
  }
  const aqui = () => hechas[actual];
  return {
    mostrar, aqui, zona: () => actual,
    animar(t) { todos.forEach(h => h.portales.forEach(p => { p.disco.rotation.z = t * 1.6; p.disco.scale.setScalar(1 + Math.sin(t * 3) * .05); })); }
  };
}

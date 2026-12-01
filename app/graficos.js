// Gráfica: brillos, color de cine, suelos con relieve, luces y ambiente de cada mapa.
// Si el equipo va lento, se apagan solos los efectos más pesados.
export async function crearGraficos({ THREE, render, escena, camara, suelo, brillo }) {
  const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { ShaderPass }, { OutputPass }] = await Promise.all([
    'EffectComposer', 'RenderPass', 'UnrealBloomPass', 'ShaderPass', 'OutputPass'
  ].map(n => import(`three/addons/postprocessing/${n}.js`)));

  render.toneMapping = THREE.ACESFilmicToneMapping;
  render.toneMappingExposure = .98;
  render.shadowMap.type = THREE.PCFSoftShadowMap;

  const destino = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const compositor = new EffectComposer(render, destino);
  compositor.addPass(new RenderPass(escena, camara));
  const resplandor = new UnrealBloomPass(new THREE.Vector2(256, 256), .42, .45, .93);
  compositor.addPass(resplandor);
  compositor.addPass(new OutputPass());
  /* retoque final: más contraste y color, bordes oscurecidos */
  compositor.addPass(new ShaderPass({
    uniforms: { tDiffuse: { value: null } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; varying vec2 v;
      void main(){
        vec3 c = texture2D(tDiffuse, v).rgb;
        float gris = dot(c, vec3(.299, .587, .114));
        c = mix(vec3(gris), c, 1.16);
        c = (c - .5) * 1.07 + .5;
        float d = distance(v, vec2(.5, .52));
        c *= 1.0 - smoothstep(.32, .82, d) * .55;
        gl_FragColor = vec4(c, 1.0);
      }`
  }));

  let completo = true;
  function ajustar() {
    const razon = Math.min(devicePixelRatio, 1.5);
    compositor.setPixelRatio(razon); compositor.setSize(innerWidth, innerHeight);
  }
  ajustar();

  /* Relieve del suelo: se calcula a partir del dibujo de cada textura (lo oscuro queda hundido) */
  const relieves = new Map();
  function relieve(textura) {
    if (relieves.has(textura)) return relieves.get(textura);
    const img = textura.image, n = img.width, c = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.filter = 'blur(1px)'; g.drawImage(img, 0, 0); g.filter = 'none';
    const origen = g.getImageData(0, 0, n, n).data, salida = g.createImageData(n, n);
    const altura = (x, y) => { const i = (((y + n) % n) * n + (x + n) % n) * 4; return (origen[i] * .3 + origen[i + 1] * .59 + origen[i + 2] * .11) / 255; };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = (altura(x - 1, y) - altura(x + 1, y)) * 3, dy = (altura(x, y + 1) - altura(x, y - 1)) * 3, largo = Math.hypot(dx, dy, 1), i = (y * n + x) * 4;
      salida.data[i] = (dx / largo * .5 + .5) * 255; salida.data[i + 1] = (dy / largo * .5 + .5) * 255; salida.data[i + 2] = (1 / largo * .5 + .5) * 255; salida.data[i + 3] = 255;
    }
    g.putImageData(salida, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.copy(textura.repeat);
    relieves.set(textura, t); return t;
  }

  /* Luz que acompaña al personaje, contraluz y luces de color en el mapa */
  const propia = new THREE.PointLight(0xffb070, 3.5, 11, 1.7); escena.add(propia);
  const contraluz = new THREE.DirectionalLight(0x6f9bff, 1.1); contraluz.position.set(-14, 12, -18); escena.add(contraluz);
  const faroles = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight(0xff7a20, 0, 24, 1.6); escena.add(l); return l; });
  const destello = new THREE.PointLight(0xffffff, 0, 22, 1.5); escena.add(destello);
  let fuerzaDestello = 0;
  function relampago(pos, color) { destello.color.set(color); destello.position.set(pos.x, 3, pos.z); fuerzaDestello = 55; }

  /* Partículas de ambiente */
  const CUANTAS = 260, posiciones = new Float32Array(CUANTAS * 3), fases = Array.from({ length: CUANTAS }, () => Math.random() * 10);
  for (let i = 0; i < CUANTAS; i++) posiciones.set([(Math.random() - .5) * 46, Math.random() * 11, (Math.random() - .5) * 46], i * 3);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
  const punto = brillo(0xffffff, 1).material.map;
  const polvo = new THREE.Points(geo, new THREE.PointsMaterial({ map: punto, size: .22, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  polvo.frustumCulled = false; escena.add(polvo);

  const AMBIENTES = {
    ciudad: { color: 0xffe0a0, tam: .17, subir: .15, vaiven: .25, relieve: 1.1, rugoso: .72, metal: .12, cielo: 1.0, sol: 2.2, niebla: [34, 74], faroles: [[0, -4, 0xffc860, 14], [-19, 20, 0x60c8ff, 35], [20, -20, 0xff7a3a, 35], [9, 1, 0xff8a30, 14]] },
    bosque: { color: 0xa8ff70, tam: .3, subir: .12, vaiven: .9, relieve: 1.3, rugoso: .95, metal: 0, cielo: 1.25, sol: 2.1, niebla: [32, 68], faroles: [[0, 14, 0x60c8ff, 35], [24, -18, 0xff7a3a, 35], [-12, -8, 0x50ff9a, 28], [14, 9, 0x50c0ff, 20]] },
    volcan: { color: 0xff6a18, tam: .26, subir: 1.5, vaiven: .5, relieve: 1.5, rugoso: .8, metal: .1, cielo: .65, sol: 1.5, niebla: [28, 64], faroles: [[0, 14, 0x60c8ff, 30], [-14, -9, 0xff4a08, 60], [13, 8, 0xff5a10, 60], [10, -15, 0xff3000, 50]] }
  };
  let zonaActual = null, texturaSuelo = null;
  function ambientar(zona, cielo, sol) {
    const a = AMBIENTES[zona];
    if (zona !== zonaActual) {
      zonaActual = zona;
      polvo.material.color.set(a.color); polvo.material.size = a.tam;
      cielo.intensity = a.cielo; sol.intensity = a.sol;
      
      faroles.forEach((l, i) => { const [x, z, color, fuerza] = a.faroles[i]; l.position.set(x, 3.4, z); l.color.set(color); l.userData.fuerza = fuerza; });
    }
    if (suelo.material.map !== texturaSuelo) {
      texturaSuelo = suelo.material.map;
      Object.assign(suelo.material, { normalMap: relieve(texturaSuelo), roughness: a.rugoso, metalness: a.metal });
      suelo.material.normalScale.set(a.relieve, a.relieve); suelo.material.needsUpdate = true;
    }
    return a;
  }

  let lentos = 0, medidos = 0;
  return {
    ajustar, relampago,
    animar(dt, t, zona, pos, cielo, sol) {
      const a = ambientar(zona, cielo, sol);
      // en pantallas angostas la cámara se aleja, así que la niebla también (depende además del acercamiento)
      const lejos = Math.max(1, camara.position.distanceTo(pos) / 22);
      escena.fog.near = a.niebla[0] * lejos; escena.fog.far = a.niebla[1] * lejos;
      const p = geo.attributes.position;
      for (let i = 0; i < CUANTAS; i++) {
        let x = p.getX(i) + Math.sin(t + fases[i]) * a.vaiven * dt, y = p.getY(i) + a.subir * (.5 + fases[i] / 10) * dt, z = p.getZ(i) + Math.cos(t * .8 + fases[i]) * a.vaiven * dt;
        if (y > 11) y = 0;
        // las partículas se reparten alrededor del personaje
        if (x - pos.x > 23) x -= 46; if (x - pos.x < -23) x += 46; if (z - pos.z > 23) z -= 46; if (z - pos.z < -23) z += 46;
        p.setXYZ(i, x, y, z);
      }
      p.needsUpdate = true;
      propia.position.set(pos.x + .8, 3.6, pos.z + 1.2);
      faroles.forEach((l, i) => l.intensity = l.userData.fuerza * (.9 + Math.sin(t * 7 + i * 2) * .1));
      fuerzaDestello = Math.max(0, fuerzaDestello - 190 * dt); destello.intensity = fuerzaDestello;
    },
    dibujar(real) {
      // si va a menos de ~28 cuadros por segundo de forma sostenida, se quita el resplandor
      if (completo && real > 0 && real < .25 && !document.hidden) {
        medidos++; if (real > 1 / 28) lentos++;
        if (medidos >= 240) { if (lentos > 180) { completo = false; render.setPixelRatio(1); } medidos = lentos = 0; }
      }
      if (completo) compositor.render(); else render.render(escena, camara);
    },
    completo: () => completo
  };
}

/* Aparatos de la casa: ventanas que se abren, electrodomésticos y sitios donde sentarse. */
const APARATOS = (() => {
  const J = () => window.JUEGO, sua = t => t * t * (3 - 2 * t);
  /* ---------- Ventanas de los baños ---------- */
  const abrir = (v, si, ya) => { v.abierta = si; v.c.z0 = si ? 1e9 : v.z0; v.c.z1 = si ? -1e9 : v.z1; if (ya) { v.k = si ? 1 : 0; gira(v); } };
  const gira = v => { v.g.rotation.y = -1.78 * sua(v.k); };
  const ventanas = (si, ya = true) => J().C.ventanas.forEach(v => abrir(v, si, ya));
  /* ---------- Puerta de cristal del tendedero ---------- */
  const caja = c => { const X = c.pts.map(p => p[0]), Y = c.pts.map(p => p[1]); c.x0 = Math.min(...X); c.x1 = Math.max(...X); c.y0 = Math.min(...Y); c.y1 = Math.max(...Y); };
  const giraP = p => { const k = sua(p.k), [ax, ay] = PLANO.ab(0, 0), [bx, by] = PLANO.ab(-.055, -.04); p.g.rotation.y = 1.55 * k; p.g.position.set(p.x0 + (bx - ax) * 10 * k, 0, p.y0 + (by - ay) * 10 * k); };
  const puerta = (cierra, ya) => { const p = J().C.puertaT; p.cerrada = cierra; p.c.pts = p.pts[cierra ? 1 : 0]; caja(p.c); if (ya) { p.k = cierra ? 1 : 0; giraP(p); } };
  let tic = dt => { { const p = J().C.puertaT, m = p.cerrada ? 1 : 0; if (p.k !== m) { p.k += Math.sign(m - p.k) * Math.min(Math.abs(m - p.k), dt * 1.4); giraP(p); } } for (const v of J().C.ventanas) { const m = v.abierta ? 1 : 0; if (v.k !== m) { v.k += Math.sign(m - v.k) * Math.min(Math.abs(m - v.k), dt * 1.5); gira(v); } } };
  /* ---------- Electrodomésticos ---------- */
  const TOS = { x: 30.5, y: 71.3, z: 10.9 }, LAV = [.5, 96.4], MIC = [40.5, 59.1]; let tt = 0, tm = 0, lav = false, tSon = 0;
  const tuesta = () => { if (tt > 0) return; tt = 4; J().son.tic(1); };
  const salta = () => { const T = J().TR, S = J().son; S.boing(.35); S.nota(1320, .5, .09, 'sine'); let n = 0; for (const d of [-.45, .45]) { const p = T.nueva('tostada', (TOS.x + d * .7) / 10, (TOS.y - d * .7) / 10, { yaw: .8, alto: 14 }); if (!p) continue; n++; Object.assign(p.b, { y: TOS.z + 1.2, vx: -5 - Math.random() * 3, vz: -5 - Math.random() * 3, vy: 24 + Math.random() * 5, wx: 5 + Math.random() * 6, wz: -4 + Math.random() * 8, dorm: 0, q: 0 }); } J().aviso(n ? '¡Tostadas!' : 'No queda pan', n ? '' : 'Pulsa R para recogerlo todo', 1.6); };
  const micro = () => { if (tm > 0) return; tm = 6; J().son.tic(1); };
  const lavadora = si => { lav = si; J().son.tic(1); };
  const MIRILLA = ['No hay nadie. El felpudo está en su sitio.', 'Alguien ha dejado publicidad de pizzas.', 'El ascensor está parado en otra planta.', 'La luz del rellano se acaba de apagar.', 'Un vecino. Hazte el dormido.']; let im = 0;
  const mirilla = () => J().aviso('Por la mirilla', MIRILLA[im++ % MIRILLA.length], 2.6);
  const NEVERA = ['manzana', 'lata', 'manzana']; let iv = 0;
  const nevera = () => { const e = PASEO.pie, p = J().TR.nueva(NEVERA[iv++ % NEVERA.length], e.x / 10, e.y / 10, { alto: 14 }); J().son.cosa('vidrio', .5, e.x, e.y); if (p) PASEO.coge(p); else J().aviso('No queda nada', 'Pulsa R para rellenarla', 1.6); };
  const aparatos = dt => { const S = J().son; if (tt > 0 && (tt -= dt) <= 0) { tt = 0; salta(); } if (tm > 0 && (tm -= dt) <= 0) { tm = 0; for (let i = 0; i < 3; i++) setTimeout(() => S.nota(1050, .22, .1 * Math.max(.3, S.cerca(...MIC)), 'square'), i * 380); } if ((tSon -= dt) > 0) return; tSon = .12; const t = performance.now() / 1000; S.zumba('micro', tm > 0 ? .10 * S.cerca(...MIC) : 0, 118, 240); S.zumba('lava', lav ? .22 * S.cerca(...LAV) * (.7 + .3 * Math.sin(t * 5)) : 0, 62, 420); S.zumba('tos', tt > 0 ? .02 * S.cerca(TOS.x, TOS.y) : 0, 180, 2200); };
  const fuera = () => { tt = tm = 0; lav = false; for (const k of ['micro', 'lava', 'tos']) J().son.zumba(k, 0); };
  const puntos = () => { const M = id => J().C.muebles.find(m => m.id === id), V = new THREE.Vector3(), en = (m, x, y, z) => m.in.localToWorld(V.set(x * 10, z * 10, y * 10)).clone(), sitio = (id, n, p, r, l, a, mira) => { const m = M(id); return { n: () => n, m, get x() { return en(m, ...p).x; }, get y() { return en(m, ...p).z; }, z: p[2] * 10, r, l, usa: () => PASEO.sienta(en(m, ...a), en(m, ...mira)) }; };
    return [
      { n: () => 'Usar el ordenador', m: M('escritorio3'), get x() { return ORDENADOR.donde().x; }, get y() { return ORDENADOR.donde().z; }, z: 9.3, r: 4.2, l: 26, usa: () => { const m = M('escritorio3'); PASEO.sienta(en(m, -3.12, 10.33, 1.17), en(m, -3.96, 10.33, .97), ORDENADOR.abre); } },
      { n: () => tt > 0 ? 'Mirar cómo se tuesta' : 'Hacer tostadas', s: 'cocina', ...TOS, r: 2.3, l: 20, usa: tuesta },
      { n: () => tm > 0 ? 'Mirar cómo gira' : 'Poner el microondas', s: 'cocina', x: MIC[0], y: MIC[1], z: 10.6, r: 2.6, l: 20, usa: micro },
      { n: () => 'Coger algo del frigorífico', s: 'cocina', x: 15, y: 49, z: 12, r: 4.2, l: 20, usa: nevera },
      { n: () => lav ? 'Parar la lavadora' : 'Poner la lavadora', s: 'tendedero', x: LAV[0], y: LAV[1], z: 6, r: 4.4, l: 22, usa: () => lavadora(!lav) },
      { n: () => 'Mirar por la mirilla', s: 'vestibulo', x: -15.2, y: 48.9, z: 14.5, r: 3.6, l: 18, usa: mirilla },
      sitio('sofa', 'Sentarte en el sofá', [3.25, 3.62, .5], 5.5, 24, [3.25, 3.66, 1.12], [3.25, .3, .83]),
      sitio('cama1', 'Tumbarte en la cama', [-9.1, 9.77, .55], 5.5, 26, [-9.3, 9.77, .82], [-8.3, 9.75, 1.7]),
      sitio('cama3', 'Tumbarte en la cama', [-1.26, 11.1, .55], 4.6, 24, [-1.26, 11.35, .82], [-1.6, 10.2, 1.3]),
    ]; };
  const tic0 = tic; tic = dt => { tic0(dt); if (J().modo === 'casa' && PASEO.activo()) { aparatos(dt); ORDENADOR.tic(dt); } };
  return { puerta, abrir, ventanas, tic: dt => tic(dt), tuesta, micro, lavadora, fuera, puntos, get lavando() { return lav; }, get tostando() { return tt > 0; }, get calentando() { return tm > 0; } };
})();

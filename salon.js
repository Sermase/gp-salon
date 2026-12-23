/* La casa: muros del plano, salón amueblado según las fotos. El resto de la casa viene de cuartos.js. */
function construirCasa(escena) {
  const L = (o) => new THREE.MeshLambertMaterial({ vertexColors: true, ...o }), S = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  const tVeta = TEX.veta(), tTela = TEX.tela(), tFunda = TEX.funda(); tTela.repeat.set(5, 5); tFunda.repeat.set(5, 5); tVeta.repeat.set(1.3, 2.6);
  const tGrano = TEX.grano(), relieve = (n, s) => { const t = tGrano.clone(); t.repeat.set(n, n); t.needsUpdate = true; return { bumpMap: t, bumpScale: s }; };
  const mats = {
    mate: L({}), pared: L({ ...relieve(3.2, .55) }), brillo: S({ roughness: .32, metalness: .05 }), metal: S({ roughness: .3, metalness: .85 }), madera: L({ map: tVeta }), tela: L({ map: tTela, ...relieve(7, 1.1) }), funda: L({ map: tFunda, bumpMap: tFunda, bumpScale: 1.6 }),
    papel: L({ map: TEX.papel() }), luz: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), hoja: S({ side: THREE.DoubleSide, roughness: .45 }),
    vidrio: S({ transparent: true, opacity: .16, roughness: .08, metalness: .2, depthWrite: false }), helado: S({ transparent: true, opacity: .72, roughness: .7, depthWrite: false }), dobles: L({ side: THREE.DoubleSide }),
  };
  const casa = new THREE.Group(); escena.add(casa);
  const col = [], rampas = [], muebles = []; let act = null;
  const colP = (pts, z0, z1, o = {}) => { const p = pts.map(q => [q[0] * U, q[1] * U]); col.push({ pts: p, z0: z0 * U, z1: z1 * U, x0: Math.min(...p.map(q => q[0])), x1: Math.max(...p.map(q => q[0])), y0: Math.min(...p.map(q => q[1])), y1: Math.max(...p.map(q => q[1])), ...o }); if (act) { const c = col[col.length - 1]; c.base = pts; c.z0b = c.z0; c.z1b = c.z1; if (c.z0 > .5) c.tapa = act.id; act.cols.push(c); } };
  const colC = (x0, y0, z0, x1, y1, z1, o) => colP([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, o);
  const pieza = (nombre, f, sombra = true) => { const o = new Obra(mats); f(o); const m = o.malla(sombra); m.name = nombre; (act ? act.in : casa).add(m); return m; };
  /* Medidas reales por fotogrametría: [de0, de1, a0, a1] por eje, en metros */
  const AJUSTE = { vitrina: [[.02, 1.78, .05, 1.70], [0, .43, 0, .47], [0, 2.25, 0, 2.31]], colgados: [[3.30, 4.46, 3.20, 4.22], [0, .30, 0, .36], [1.62, 2.0, 1.74, 2.07]], tele: [[2.30, 4.24, 2.26, 4.23], [.04, .42, .12, .52], [0, .41, 0, .42]], cuadro: [[0, 1, 0, 1], [1.44, 2.42, 1.54, 2.25], [1.19, 1.85, 1.47, 1.97]], sofa: [[1.80, 4.56, 1.50, 4.45], [2.66, 4.28, 2.72, 4.27], [0, .92, 0, .94]], comedor: [[.05, 1.35, .06, 1.38], [1.50, 2.36, 1.58, 2.38], [0, 1, 0, 1]], tableros: [[3.70, 4.70, 3.55, 4.55], [.48, 1.056, .56, 1.215], [0, 1, 0, 1]], lampara1: [[3.0, 4.0, 2.83, 3.83], [2.15, 3.15, 2.19, 3.19], [1.78, 2.5, 1.89, 2.53]], lampara2: [[.80, 1.80, 1.03, 2.03], [1.92, 2.92, 2.19, 3.19], [1.52, 2.5, 1.77, 2.53]] };
  const ajustar = m => { const A = AJUSTE[m.id]; if (!A) return; const f = (v, k) => { const [a, b, c, d] = A[k]; return c + (v - a) * (d - c) / (b - a); }, e = k => (A[k][3] - A[k][2]) / (A[k][1] - A[k][0]); for (const c of m.cols) { c.base = c.base.map(p => [f(p[0], 0), f(p[1], 1)]); c.z0 = c.z0b = f(c.z0b / U, 2) * U; c.z1 = c.z1b = f(c.z1b / U, 2) * U; } for (const r of m.ramp) { const h = r.h; r.h = (x, y) => h((x - A[0][2]) / e(0) + A[0][0], (y - A[1][2]) / e(1) + A[1][0]);[r.x0, r.x1, r.y0, r.y1] = [f(r.x0, 0), f(r.x1, 0), f(r.y0, 1), f(r.y1, 1)]; } if (m.caja) m.caja = [f(m.caja[0], 0), f(m.caja[1], 1), f(m.caja[2], 0), f(m.caja[3], 1)]; m.ox = m.x = f(m.ox, 0); m.oy = m.y = f(m.oy, 1); m.in.position.set(-m.ox * U, 0, -m.oy * U); m.in.updateMatrixWorld(true); const W = new THREE.Group(); W.scale.set(e(0), e(2), e(1)); W.position.set(f(0, 0) * U, f(0, 2) * U, f(0, 1) * U); for (const c of [...m.in.children]) W.add(c); m.in.add(W); };
  const nuevoMueble = (id, n, ox, oy, f, o = {}) => { const g = new THREE.Group(), dentro = new THREE.Group(); g.add(dentro); casa.add(g); const m = { id, n, ox, oy, x: ox, y: oy, r: 0, g, in: dentro, cols: [], ramp: [], real: !o.nuevo, ...o }; dentro.position.set(-ox * U, 0, -oy * U); act = m; f(m); act = null; ajustar(m); if (!o.sinSombra) sombrear(m); muebles.push(m); recolocarMueble(m); return m; };
  const recolocarMueble = m => { const c = Math.cos(m.r), s = Math.sin(m.r); m.g.position.set(m.x * U, 0, m.y * U); m.g.rotation.y = -m.r; m.g.visible = !m.oculto; for (const k of m.cols) { const p = k.pts = k.base.map(q => { const a = q[0] - m.ox, b = q[1] - m.oy; return [(m.x + a * c - b * s) * U, (m.y + a * s + b * c) * U]; }); if (m.oculto) { k.x0 = k.y0 = 1e9; k.x1 = k.y1 = -1e9; k.z0 = 1e9; k.z1 = -1e9; continue; } k.z0 = k.z0b; k.z1 = k.z1b; k.x0 = Math.min(...p.map(q => q[0])); k.x1 = Math.max(...p.map(q => q[0])); k.y0 = Math.min(...p.map(q => q[1])); k.y1 = Math.max(...p.map(q => q[1])); } };
  // sombra de contacto que acompaña a cada mueble
  const sombrear = m => { const f = m.cols.filter(c => c.z0b < 9); if (!f.length) return; const X = f.flatMap(c => c.base.map(p => p[0])), Y = f.flatMap(c => c.base.map(p => p[1])), e = .28, x0 = Math.min(...X) - e, x1 = Math.max(...X) + e, y0 = Math.min(...Y) - e, y1 = Math.max(...Y) + e, k = 110, w = Math.ceil((x1 - x0) * k), h = Math.ceil((y1 - y0) * k); const cv = lienzo(w, h, g => { g.shadowOffsetX = w * 2; for (const c of f) { const a = c.z0b < 2 ? .8 : .42; g.shadowBlur = c.z0b < 2 ? 22 : 40; g.shadowColor = `rgba(18,9,4,${a})`; g.fillStyle = '#000'; g.beginPath(); c.base.forEach((p, i) => { const q = [(p[0] - x0) * k - w * 2, (p[1] - y0) * k]; i ? g.lineTo(...q) : g.moveTo(...q); }); g.fill(); } }); const p = new THREE.Mesh(lamina(x1 - x0, y1 - y0), new THREE.MeshBasicMaterial({ map: textura(cv, false), transparent: true, depthWrite: false })); p.rotation.x = -Math.PI / 2; p.position.set((x0 + x1) / 2 * U, .09, (y0 + y1) / 2 * U); p.renderOrder = 1; p.userData.sombra = 1; m.in.add(p); };
  const M = nuevoMueble;
  const { muros, salas, ab, TECHO } = PLANO;

  /* ---------- Suelos ---------- */
  const tRoble = TEX.roble(); tRoble.repeat.set(1 / 2.4, 1 / 2.4); const tGres = TEX.gres(); tGres.repeat.set(1 / 1.6, 1 / 1.6);
  mats.roble = S({ map: tRoble, roughness: .36, envMapIntensity: .75, bumpMap: tRoble, bumpScale: .8 }); mats.gres = S({ map: tGres, roughness: .42, envMapIntensity: .35 });
  const suelos = new Obra(mats);
  const plano2 = (pts, z) => { const v = []; for (const t of THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(...p)), [])) { const q = t.map(i => pts[i]); const a = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]); if (a > 0) q.reverse(); q.forEach(p => v.push(p[0] * U, z * U, p[1] * U)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
  for (const s of salas) suelos.add(s.suelo, plano2(s.pts, 0));
  for (const m of muros) if (m.t === 'puerta') suelos.add('roble', plano2(m.pts, -.0005));
  casa.add(suelos.malla(false));

  /* ---------- Muros: versión completa y versión maqueta (cortada) ---------- */
  const crece = (pts, d) => { const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]); let s = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; }); if (s < 0) pts = [...pts].reverse(); return pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length]; const n = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [(v[1] - u[1]) / l, -(v[0] - u[0]) / l]; }; const n1 = n(a, p), n2 = n(p, b), k = Math.min(1.6, 1 / Math.max(.4, 1 + n1[0] * n2[0] + n1[1] * n2[1])); return [p[0] + (n1[0] + n2[0]) * d * k, p[1] + (n1[1] + n2[1]) * d * k]; }); };
  const cPared = 0xeceaea;
  const levantar = (H, tapa) => {
    const o = new Obra(mats);
    for (const m of muros) {
      if (!m.t) { o.prisma('pared', m.pts, 0, H, cPared); o.prisma('pared', crece(m.pts, .011), 0, .075, 0xfafafa); if (tapa) o.prisma('mate', crece(m.pts, .002), H, H + .012, 0x4a3f6b); continue; }
      const arriba = m.z1; if (arriba < H) o.prisma('pared', m.pts, arriba, H, cPared);
      if (m.z0 > 0) o.prisma('pared', m.pts, 0, Math.min(H, m.z0), cPared);
      if (m.t === 'puerta') { // cerco blanco
        const [p0, p1, p2, p3] = m.pts, L1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), L2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]); const [a, b, c, d] = L1 > L2 ? [p0, p3, p2, p1] : [p1, p0, p3, p2]; const ln = Math.max(L1, L2), mez = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t], e = .05 / ln; const h = Math.min(H, 2.05);
        o.prisma('pared', crece([a, b, mez(b, c, e), mez(a, d, e)], .013), 0, h, 0xffffff); o.prisma('pared', crece([d, c, mez(c, b, e), mez(d, a, e)], .013), 0, h, 0xffffff); if (H > 2.05) o.prisma('pared', crece(m.pts, .013), 2.0, 2.07, 0xffffff);
        if (m.cerrada) o.prisma('madera', m.pts.map((p, i) => mez(p, m.pts[(i + 2) % 4], .06)), .005, h - .03, 0xb98452);
      } else { // cristal de noche
        const c = m.pts.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]); const fino = m.pts.map(p => [c[0] + (p[0] - c[0]) * .98, c[1] + (p[1] - c[1]) * .98]);
        if (m.z0 < H) o.prisma('brillo', fino, m.z0, Math.min(H, m.z1), m.t === 'celosia' ? 0x2a3350 : 0x141c33);
      }
    }
    const g = o.malla(!tapa); casa.add(g); return g;
  };
  const altos = levantar(TECHO, false), bajos = levantar(1.2, true); bajos.visible = false;
  const ventanas = [];
  for (const m of muros) if (m.abre) { colP(m.pts, 0, m.z0, { muro: 1 }); colP(m.pts, m.z1, TECHO, { muro: 1 }); colP(m.pts, m.z0, m.z1, { muro: 1 }); ventanas.push({ id: m.abre, m, c: col[col.length - 1], z0: m.z0 * U, z1: m.z1 * U, abierta: false, k: 0 }); } else if (!m.t || m.cerrada || m.t !== 'puerta') colP(m.pts, 0, TECHO, { muro: 1 });
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(16 * U, 14 * U), L({ vertexColors: false, color: 0xf4f1ec, emissive: 0xfff0de, emissiveIntensity: .12 })); techo.rotation.x = Math.PI / 2; techo.position.set(-2.5 * U, TECHO * U, 5.5 * U); casa.add(techo);

  /* ---------- Alfombra y tarimas sueltas ---------- */
  const alf = { x0: 1.765, y0: 1.24, x1: 4.665, y1: 3.24 };
  M('alfombra', 'Alfombra', 3.215, 2.24, () => {
    const m = new THREE.Mesh(lamina(alf.x1 - alf.x0, alf.y1 - alf.y0), L({ vertexColors: false, map: TEX.alfombra(), ...relieve(22, 1.5) })); m.rotation.x = -Math.PI / 2; m.position.set((alf.x0 + alf.x1) / 2 * U, .07, (alf.y0 + alf.y1) / 2 * U); m.receiveShadow = true; act.in.add(m); pieza('alfombra', o => o.caja('tela', alf.x0, alf.y0, 0, alf.x1, alf.y1, .0062, 0x4b4d58)); act.ramp.push({ ...alf, h: () => .0068, alfombra: 1 });
  }, { sinSombra: 1, plano: 1, alto: .01, caja: [alf.x0, alf.y0, alf.x1, alf.y1] });
  // dos tableros en el suelo, junto al mueble de la tele: son la rampa
  const hT = .035; let rampaJuego;
  M('tableros', 'Tableros del suelo', 4.2, .78, () => {
  pieza('tableros', o => {
    o.caja('madera', 3.70, .50, 0, 4.21, 1.08, hT, 0xa57a52); o.caja('madera', 4.215, .47, 0, 4.70, 1.05, hT, 0x9c714b);
  }); rampaJuego = pieza('rampaJuego', o => { // cuñas: una regla y cartón para subir, y un trampolín
    const cu = (pts, z) => { const v = []; const P = i => [pts[i][0] * U, z[i] * U, pts[i][1] * U]; const t = (a, b, c) => v.push(...P(a), ...P(b), ...P(c), ...P(a), ...P(c), ...P(b)); t(0, 1, 2); t(0, 2, 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
    o.add('mate', cu([[3.86, 1.30], [4.62, 1.30], [4.62, 1.055], [3.86, 1.055]], [.001, .001, hT + .001, hT + .001]), 0xc39a68);
    o.add('mate', cu([[3.96, .56], [3.96, 1.04], [3.60, 1.04], [3.60, .56]], [hT + .001, hT + .001, .092, .092]), 0xe9b52c);
    for (const y of [.56, 1.02]) o.prisma('mate', [[3.60, y], [3.62, y], [3.62, y + .02], [3.60, y + .02]], 0, .09, 0xc9443a);
    for (let i = 0; i < 9; i++) o.add('mate', poner(lamina(.003, i % 2 ? .05 : .09), { x: 3.93 - i * .036, y: .60, z: hT + .003 + (i * .036 + .03) / .36 * .057, rx: -Math.PI / 2, ry: 0 }), 0x3a2c12);
  });
  act.ramp.push({ x0: 3.86, x1: 4.62, y0: 1.055, y1: 1.30, h: (x, y) => hT * (1.30 - y) / .245 }, { x0: 3.70, x1: 4.70, y0: .48, y1: 1.056, h: () => hT }, { x0: 3.60, x1: 3.96, y0: .56, y1: 1.04, h: (x) => hT + (3.96 - x) / .36 * .057 }); }, { sinSombra: 1, plano: 1, alto: .035, caja: [3.70, .47, 4.70, 1.08] });

  /* ---------- Mueble de la tele, con el túnel morado ---------- */
  const tv = { x0: 2.30, x1: 4.24, y0: .04, y1: .42 };
  const pantalla = { lienzo: lienzo(512, 288, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 288); }) }; pantalla.tex = textura(pantalla.lienzo, false);
  const halo = (x, y, z, w, h, c, rx, ry, op) => { const m = new THREE.Mesh(lamina(w, h), new THREE.MeshBasicMaterial({ map: TEX.brillo(), color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op, toneMapped: false })); m.rotation.set(rx, ry, 0); m.position.set(x * U, z * U, y * U); (act ? act.in : casa).add(m); halos.push(m); return m; }, halos = [];
  M('tele', 'Mueble de la tele', 3.27, .23, () => {
  pieza('tele', o => {
    const { x0, x1, y0, y1 } = tv; o.caja('brillo', x0, y0, .385, x1, y1, .41, 0xf7f7f7); o.caja('brillo', x0, y0, .075, x1, y1, .098, 0xf7f7f7); o.caja('brillo', x0, y0, .075, x0 + .02, y1, .4, 0xf7f7f7); o.caja('brillo', x1 - .02, y0, .075, x1, y1, .4, 0xf7f7f7); o.caja('mate', x0 + .02, y0, .098, x1 - .02, y1 - .03, .385, 0x2a2130);
    const w = (x1 - x0 - .05) / 4; for (let i = 0; i < 4; i++) o.caja('madera', x0 + .025 + i * w + .003, y1 - .02, .102, x0 + .025 + (i + 1) * w - .003, y1 - .001, .38, 0xcfa878);
    for (const x of [x0 + .06, x1 - .08]) for (const y of [y0 + .05, y1 - .06]) o.add('metal', cil(x, y, 0, .076, .014), 0x999999);
    o.caja('luz', x0 + .05, y0 + .02, .070, x1 - .05, y0 + .035, .0745, 0x9a5cff); o.caja('luz', x0 + .05, y1 - .05, .070, x1 - .05, y1 - .04, .0745, 0x8a4cff);
    // televisor
    o.caja('brillo', 2.70, .17, .475, 3.95, .20, 1.175, 0x15151a); for (const x of [2.86, 3.76]) { o.add('metal', barra([x, .2, .485], [x - .03, .32, .413], .008), 0x222222); o.add('metal', barra([x, .18, .485], [x + .03, .08, .413], .008), 0x222222); }
    o.caja('luz', 2.75, .155, .50, 3.9, .165, .515, 0x7a4cff);
    // bombilla decorativa, camarita y maceta blanca
    o.add('mate', cil(2.47, .24, .41, .49, .035, .042), 0x26262a); o.add('vidrio', bola(2.47, .24, .555, .062), 0xffffff); o.add('luz', bola(2.47, .24, .55, .012), 0xffc868);
    o.add('brillo', cil(4.03, .30, .41, .43, .032), 0xffffff); o.add('brillo', bola(4.03, .30, .465, .036), 0xffffff); o.add('brillo', bola(4.03, .328, .468, .016), 0x18181c);
    o.add('brillo', cil(4.15, .18, .41, .58, .07, .09), 0xf4f4f2);
  });
  colC(tv.x0, tv.y0, .072, tv.x1, tv.y1, 1.2); for (const x of [tv.x0 + .06, tv.x1 - .08]) for (const y of [tv.y0 + .05, tv.y1 - .06]) colC(x - .014, y - .014, 0, x + .014, y + .014, .076, { fino: 1 });
  { const m = new THREE.Mesh(lamina(1.225, .68), new THREE.MeshBasicMaterial({ map: pantalla.tex, toneMapped: false })); m.position.set(3.325 * U, .826 * U, .2015 * U); act.in.add(m); }
  halo(3.3, .008, .85, 2.9, 1.5, 0x5a34ff, 0, 0, .8); halo(3.27, .3, .012, 2.6, 1.0, 0x7a34ff, -Math.PI / 2, 0, .95); });

  const hojaM = (() => { const s = new THREE.Shape(), N = 90; for (let i = 0; i <= N; i++) { const t = -Math.PI + i / N * 2 * Math.PI, a = Math.abs(t); let r = .62 + .38 * Math.cos(t) * .55 + (a > 2.6 ? -.35 * (a - 2.6) / .54 : 0) + (a < .35 ? .22 * (1 - a / .35) : 0); for (const q of [.62, 1.0, 1.4, 1.85, 2.3]) { const d = Math.abs(a - q); if (d < .085) r *= .42 + .58 * (d / .085); } const x = Math.cos(t) * r, y = Math.sin(t) * r * .92; i ? s.lineTo(x, y) : s.moveTo(x, y); } const g = new THREE.ShapeGeometry(s), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -.22 * x * x - .28 * Math.abs(y)); } g.computeVertexNormals(); return g; })();
  const hojaS = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .5, .26, .05, 1, 0, -.12, 0, 0, 0, 1, 0, -.12, .5, -.26, .05], 3)); g.computeVertexNormals(); return g; })();
  const hoja = (o, g, x, y, z, s, ry, rz, rx, c) => o.add('hoja', poner(g.clone(), { x, y, z, s, ry, rz, rx }), c);
  const maceta = (o, x, y, r, h, c, m = 'mate') => { o.add(m, cil(x, y, 0, h, r * .74, r, 20), c); o.add(m, cil(x, y, h - .035, h, r * 1.06, r * 1.08, 20), c); o.add('mate', cil(x, y, h, h + .004, r * .92), 0x3a281c); };
  /* ---------- Balda, armario colgado, máscaras y pez de madera ---------- */
  M('colgados', 'Balda y armario de pared', 3.41, .15, () => {
  pieza('colgados', o => {
    o.caja('brillo', 2.36, 0, 1.72, 3.32, .20, 1.76, 0xfafafa); o.caja('brillo', 3.30, 0, 1.62, 4.46, .30, 2.00, 0xfafafa); o.caja('madera', 3.325, .30, 1.65, 3.86, .312, 1.975, 0xcfa878); o.caja('madera', 3.90, .30, 1.65, 4.435, .312, 1.975, 0xcfa878);
    const mascara = (x, y, z, c, c2, esc = 1, cresta) => { const s = new THREE.Shape(); s.absellipse(0, 0, 1.1, .62, 0, 6.2832); for (const k of [-1, 1]) { const h = new THREE.Path(); h.absellipse(k * .45, .05, .27, .14, 0, 6.2832, true, k * .25); s.holes.push(h); } const g = new THREE.ExtrudeGeometry(s, { depth: .08, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 1, curveSegments: 16 }); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - p.getX(i) ** 2 * .35); g.computeVertexNormals(); o.add('brillo', poner(g, { x, y, z, rx: -.35, s: .85 * esc }), c); if (cresta) cresta(x, y, z, c2, esc); };
    mascara(3.42, .18, 2.065, 0x6a3a66, 0, .95, (x, y, z) => o.add('mate', cil(x - .02, y - .02, z + .04, z + .062, .03), 0xd2a679));
    mascara(3.66, .16, 2.055, 0x1c8fb4, 0, .85, (x, y, z) => { for (let i = 0; i < 9; i++) o.add('hoja', poner(new THREE.PlaneGeometry(.22, 1.1), { x: x - .02 + (i - 4) * .012, y: y - .02, z: z + .085, rz: -(i - 4) * .17, rx: -.1 }), i % 2 ? 0x2fb6d8 : 0x1a7fa6); });
    mascara(3.93, .17, 2.075, 0x7e1f1b, 0, 1.12, (x, y, z) => { for (let i = 0; i < 9; i++) { const t = (i - 4) * .33, h = i % 2 ? .75 : 1.25; const g = new THREE.ConeGeometry(.12, h, 6); g.translate(0, h / 2 + .4, 0); o.add('brillo', poner(g, { x, y: y - .01, z, rz: -t }), 0x8f2a20); } });
    mascara(4.22, .18, 2.065, 0x2f6b34, 0, .95, (x, y, z) => { for (let i = 0; i < 8; i++) o.add('hoja', poner(new THREE.CircleGeometry(.22, 6), { x: x + (i - 3.5) * .024, y: y + .012, z: z + .03 + .016 * Math.sin(i * 2), rx: -.3 }), i % 2 ? 0x3f8a42 : 0x255a2b); });
    mascara(3.06, .12, 1.835, 0xc79a2e, 0, 1.05, (x, y, z) => { const g = new THREE.ConeGeometry(.24, 1.9, 8); g.rotateX(2.2); g.translate(0, -.55, .75); o.add('brillo', poner(g, { x, y: y + .01, z }), 0xb0862a); });
    // pez de madera
    const px = 4.42, py = .25; o.add('mate', barra([px, py, 1.62], [px, py, 1.10], .0025, 4), 0x776655); for (let i = 0; i < 6; i++) o.add('madera', barra([px - .055 + i * .003, py, 1.46 - i * .042], [px + .06 - i * .004, py, 1.452 - i * .042], .011, 6), i % 2 ? 0xb08763 : 0xd6bfa0); for (const [z, r] of [[1.545, 0], [1.13, Math.PI]]) { const g = new THREE.CylinderGeometry(.06, .5, .7, 3); g.scale(1, 1, .25); o.add('madera', poner(g, { x: px, y: py, z, rz: r * 0 }), 0xe8e4da); }
  });

  pieza('liana', o => {
    // colgante de la balda
    o.add('brillo', cil(2.42, .11, 1.76, 1.88, .05, .058), 0xd8d5cc); o.add('mate', cil(2.72, .11, 1.76, 1.80, .06, .07), 0x33302c);
    const liana = (pts, n) => { o.add('mate', tubo(pts, .0032, 50), 0x4d5a30); const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); for (let i = 1; i < n; i++) { const p = c.getPoint(i / n); hoja(o, hojaM, p.x, Math.max(.04, p.y + .02), p.z, azar(.34, .52), azar(-1.9, -1.2), azar(-1.4, -.5), azar(-.5, .5), i % 2 ? 0x2f6e36 : 0x3f8140); } };
    liana([[2.42, .11, 1.88], [2.33, .17, 1.95], [2.28, .18, 1.75], [2.32, .12, 1.5], [2.44, .1, 1.42]], 9); liana([[2.72, .12, 1.80], [2.64, .22, 1.78], [2.66, .22, 1.5], [2.72, .1, 1.3], [2.63, .1, 1.14]], 10); liana([[2.72, .12, 1.80], [2.95, .23, 1.78], [2.99, .1, 1.45], [2.93, .08, 1.12], [2.72, .06, 1.02], [2.52, .08, 1.18], [2.6, .08, 1.38]], 8); for (let i = 0; i < 9; i++) hoja(o, hojaM, 2.42 + azar(-.11, .11), .14 + azar(.0, .1), 1.90 + azar(-.02, .16), azar(.4, .55), azar(-2.4, -.8), azar(-.9, .3), 0, 0x35713a);
  }); colC(2.34, 0, 1.70, 3.32, .22, 1.95); colC(3.30, 0, 1.62, 4.46, .32, 2.15); }, { sinSombra: 1, pared: 1 });

  /* ---------- Vitrina ---------- */
  M('vitrina', 'Vitrina', .90, .215, () => {
  pieza('vitrina', o => {
    const c = 0xeee6c9, d = 0xe6dcba, X0 = .03, Xm = .90, X1 = 1.77, Y = .42, HT = 2.18;
    o.caja('mate', X0, 0, 0, X1, .02, HT, d); for (const [a, b] of [[X0, X0 + .025], [Xm - .025, Xm + .025], [X1 - .025, X1]]) o.caja('mate', a, 0, 0, b, Y - .02, HT, c);
    o.caja('mate', X0 - .01, 0, HT, X1 + .012, Y + .015, HT + .05, c); o.caja('mate', X0, 0, 0, X1, Y - .012, .05, c); o.caja('mate', X0, 0, .74, X1, Y, .775, c);
    const puerta = (x0, x1, z0, z1, y = Y) => { o.caja('mate', x0 + .004, y - .02, z0, x1 - .004, y, z1, c); const m = .055; o.caja('mate', x0 + m, y, z0 + m, x1 - m, y + .005, z1 - m, d); o.caja('mate', x0 + m + .025, y + .004, z0 + m + .025, x1 - m - .025, y + .012, z1 - m - .025, c); };
    for (const [a, b] of [[X0, Xm], [Xm, X1]]) { const m = (a + b) / 2; puerta(a, m, .06, .735); puerta(m, b, .06, .735); o.add('metal', bola(m + .02, Y + .015, .42, .009, 8), 0xb08a3a); }
    puerta(X0, (X0 + Xm) / 2, 1.38, 1.74); puerta((X0 + Xm) / 2, Xm, 1.38, 1.74); for (const z of [1.08, 1.36, 1.745]) o.caja('mate', X0 + .02, 0, z, Xm - .02, Y - .03, z + .022, c);
    // cuerpo derecho: interior iluminado, rojo y verde
    const mR = (Xm + X1) / 2; const luz = (x0, x1, a, b, cc) => { o.caja('luz', x0, .021, 1.10, x1, .026, 2.16, a); o.caja('luz', x0, .021, .79, x1, .026, 1.10, b); };
    luz(Xm + .026, mR, 0xd8504e, 0x3c1512); luz(mR, X1 - .026, 0x43c497, 0x0f3a2c); o.caja('luz', Xm + .026, .02, 2.15, mR, .38, 2.158, 0xff6a62); o.caja('luz', mR, .02, 2.15, X1 - .026, .38, 2.158, 0x6affc8);
    for (const z of [1.10, 1.42, 1.80]) o.caja('mate', Xm + .026, .02, z, X1 - .026, Y - .05, z + .016, 0xf5f2e4);
    for (const [a, b] of [[Xm, mR], [mR, X1]]) { for (const [p, q] of [[a + .003, a + .058], [b - .058, b - .003]]) o.caja('mate', p, Y - .02, .78, q, Y, 2.17, c); o.caja('mate', a + .05, Y - .02, .78, b - .05, Y, .83, c); o.caja('mate', a + .05, Y - .02, 2.11, b - .05, Y, 2.17, c); o.add('vidrio', poner(lamina(b - a - .11, 1.28), { x: (a + b) / 2, y: Y - .008, z: 1.47 }), 0xddeeff); }
    o.caja('papel', X1, 0, 0, X1 + .004, Y - .004, HT, 0xffffff, { esc: 1.1, veta: 'x' });
    // cosas: libros, cajas de juegos, botellas, lata de película, patito, muñequitos inventados
    let x = .10; for (const [w, h, k] of [[.035, .21, 0xd98a2b], [.03, .23, 0x24405e], [.04, .22, 0x1d1d22], [.045, .24, 0xb3322a], [.035, .20, 0x8f1f1f], [.03, .22, 0x2b2b33]]) { o.caja('mate', x, .08, 1.102, x + w - .003, .26, 1.102 + h, k); x += w; }
    o.caja('mate', .36, .1, 1.102, .58, .32, 1.21, 0xb5854f); [[.62, 0x1c4fa0, 0xf0b61e], [.68, 0x1c4fa0, 0xe8e8e8], [.75, 0xc9702a, 0xf2e2c0], [.82, 0xeeeeee, 0x9ab]].forEach(([a, k, t], i) => { o.add('brillo', cil(a, .2, 1.102, 1.22 + i % 2 * .03, .022), k); o.add('brillo', cil(a, .2, 1.22 + i % 2 * .03, 1.25 + i % 2 * .03, .014), t); });
    { const g = new THREE.CapsuleGeometry(.75, 4.2, 4, 14); g.rotateZ(Math.PI / 2); o.add('mate', poner(g, { x: .52, y: .2, z: .855 }), 0x4b4d55); o.add('mate', bola(.15, .22, .84, .07), 0x1b1b20); }
    o.add('brillo', bola(.76, .2, 1.865, .098, 18), 0x2d7fa8); o.add('mate', blando(.38, .2, 1.82, .42, .24, .11, .05, .03), 0xd9dbe0);
    [[1.103, .30, .055, 0x30201d], [1.160, .31, .06, 0x1c4c86], [1.222, .33, .055, 0xe4ddc8], [1.279, .32, .07, 0x3d1c1a], [1.351, .24, .042, 0x5a4a20]].forEach(([z, w, h, k], i) => { o.caja('mate', 1.12 - w / 2 + .02, .08, z, 1.12 + w / 2 + .02, .33, z + h, k); o.caja('mate', 1.12 - w * .3 + .02, .33, z + .014, 1.12 + w * .3 + .02, .332, z + h - .014, [0xd8b35a, 0xf0c23a, 0xb8322a, 0xc65a3a, 0xe8dca8][i]); });
    o.caja('mate', 1.36, .1, 1.103, 1.60, .33, 1.17, 0xb0442e); o.caja('mate', 1.36, .331, 1.112, 1.60, .333, 1.125, 0xf0c020);
    pato(o, 1.46, .25, 1.17, .085, -Math.PI / 2 + .1); o.add('metal', poner(new THREE.CylinderGeometry(1.35, 1.35, .22, 30).rotateX(Math.PI / 2), { x: 1.60, y: .1, z: 1.58 }), 0xb9b6a8); o.add('metal', poner(new THREE.TorusGeometry(1.05, .05, 8, 30), { x: 1.60, y: .114, z: 1.58 }), 0x7d7a70);
    o.caja('mate', 1.02, .12, 1.436, 1.27, .16, 1.64, 0xe58a1f); o.caja('mate', .98, .22, 1.436, 1.09, .235, 1.585, 0xdedede); o.caja('mate', .993, .236, 1.45, 1.077, .237, 1.571, 0x8fa9b8); o.add('brillo', cil(1.42, .26, 1.436, 1.51, .035), 0xf6f6f6);
    const muneco = (x, z, k, k2) => { o.add('brillo', cil(x, .2, z, z + .05, .035, .028), 0xf0e2b8); o.add('brillo', cil(x, .2, z + .05, z + .12, .034, .022), k); o.add('brillo', bola(x, .2, z + .152, .042), 0xe8c4a0); o.add('brillo', bola(x, .19, z + .172, .04), k2); }; muneco(1.12, 1.816, 0xc8402f, 0x26222a); muneco(1.55, 1.816, 0x7ea889, 0xb39b6e);
    [[1.40, 0x182018], [1.47, 0x2a1016], [1.55, 0x14161c], [1.62, 0x2b1a12], [1.68, 0x101010]].forEach(([a, k], i) => { const h = .22 + (i % 2) * .02; o.add('brillo', cil(a, .2 + (i % 2) * .08, .795, .795 + h, .03), k); o.add('brillo', cil(a, .2 + (i % 2) * .08, .795 + h, .795 + h + .07, .012), i % 2 ? 0x8d1c28 : 0x2a2a20); o.add('mate', cil(a, .2 + (i % 2) * .08, .84, .93, .0308), 0xe9e4d6); });
  });
  colC(.02, 0, 0, 1.78, .43, 2.25);
  halo(1.05, .5, 2.496, 1.5, 1.3, 0xff2a3c, Math.PI / 2, 0, .8); halo(1.62, .55, 2.495, 1.5, 1.3, 0x14e0a0, Math.PI / 2, 0, .7); halo(1.15, .95, .012, .8, 1.5, 0xff2a2a, -Math.PI / 2, 0, .34); halo(1.66, 1.0, .013, .7, 1.4, 0x14d89a, -Math.PI / 2, 0, .22); });

  /* ---------- Comedor ---------- */
  const mesa = { x0: .05, x1: 1.35, y0: 1.50, y1: 2.36 };
  M('comedor', 'Mesa de comedor', .70, 1.93, () => {
  pieza('comedor', o => {
    const { x0, x1, y0, y1 } = mesa, b = 0xefece4; for (const x of [x0 + .02, x1 - .10]) for (const y of [y0 + .02, y1 - .10]) { o.caja('madera', x, y, 0, x + .08, y + .08, .70, b); colC(x, y, 0, x + .08, y + .08, .7, { fino: 1 }); }
    o.caja('madera', x0 + .05, y0 + .04, .60, x1 - .05, y0 + .065, .71, b); o.caja('madera', x0 + .05, y1 - .065, .60, x1 - .05, y1 - .04, .71, b); o.caja('madera', x1 - .065, y0 + .05, .60, x1 - .04, y1 - .05, .71, b); o.caja('madera', x0, y0, .71, x1, y1, .74, 0xb98a55);
    // mantel con caída y flecos
    const n = 26, m = 18, g = new THREE.PlaneGeometry(1, 1, n, m), p = g.attributes.position, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = (x1 - x0) / 2, l = (y1 - y0) / 2; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) * 2, X = u * (w + .13), Y = v * (l + .13); const ex = Math.max(0, Math.abs(X) - w - .006), ey = Math.max(0, Math.abs(Y) - l - .006), dz = Math.hypot(ex, ey); const ond = dz > 0 ? Math.sin((X + Y) * 34) * .012 * Math.min(1, dz * 14) : 0; p.setXYZ(i, (cx + Math.sign(X) * Math.min(Math.abs(X), w + .006) + Math.sign(X) * (ex ? ond + ex * .12 : 0)) * U, (.747 - dz * .97 + (dz ? 0 : Math.sin(X * 21) * Math.sin(Y * 13) * .0016)) * U, (cy - Math.sign(Y) * Math.min(Math.abs(Y), l + .006) - Math.sign(Y) * (ey ? ond + ey * .12 : 0)) * U); } g.computeVertexNormals(); mats.mantel = L({ side: THREE.DoubleSide, map: tTela }); o.add('mantel', g, 0xe6d0c3);
    for (let i = 0; i < 150; i++) { const t = i / 150 * 4, k = t | 0, f = t - k; const [X, Y] = [[x0 + f * (x1 - x0), y0 - .022], [x1 + .022, y0 + f * (y1 - y0)], [x1 - f * (x1 - x0), y1 + .022], [x0 - .022, y1 - f * (y1 - y0)]][k]; if (k === 3) continue; o.add('mate', barra([X, Y, .628], [X + azar(-.006, .006), Y + azar(-.006, .006), .592], .0022, 4), 0xcdb2a2); }
    { const g2 = new THREE.CylinderGeometry(.32, .32, 5.6, 16); g2.rotateZ(Math.PI / 2); o.add('mate', poner(g2, { x: .86, y: 1.88, z: .785, ry: .12 }), 0xd8bf98); }
    o.add('metal', cil(.36, 2.02, .75, .85, .05, .058), 0xc9a24a); o.add('brillo', cil(.30, 1.82, .75, .88, .065, .072), 0xefe6cf); for (let i = 0; i < 26; i++) { const t = azar(6.28); o.add('hoja', poner(new THREE.CircleGeometry(.09, 6), { x: .30 + Math.cos(t) * .0725, y: 1.82 + Math.sin(t) * .0725, z: azar(.77, .87), ry: Math.PI / 2 - t }), 0x7a4a3c); }
  });
  pieza('plantasMesa', o => {
    // plantas de la mesa
    for (let i = 0; i < 6; i++) { const t = i * 1.05, X = .30 + Math.cos(t) * .11, Y = 1.82 + Math.sin(t) * .11, z = .98 + azar(.05, .26); o.add('mate', tubo([[.30, 1.82, .87], [.30 + (X - .3) * .5, 1.82 + (Y - 1.82) * .5, (.87 + z) / 2 + .02], [X, Y, z]], .006, 8), 0x4a6a30); for (let k = 2; k < 8; k++) for (const s of [-1, 1]) { const f = k / 8; hoja(o, hojaS, .30 + (X - .3) * f, 1.82 + (Y - 1.82) * f, .87 + (z - .87) * f, .75, -t + s * 1.2, .35, 0, k % 2 ? 0x24512a : 0x316236); } }
    for (let i = 0; i < 6; i++) { const t = 1 + i * .9, R = azar(.1, .24), X = Math.max(.06, .36 + Math.cos(t) * R), Y = 2.02 + Math.sin(t) * R, z = azar(.84, 1.0); o.add('mate', tubo([[.36, 2.02, .85], [(.36 + X) / 2, (2.02 + Y) / 2, z + .05], [X, Y, z]], .004, 8), 0x527a35); const h = hojaM; hoja(o, h, X, Y, z, .62, -t, -.6, 0, 0x2b6233); }
  }); colC(mesa.x0 - .02, mesa.y0 - .02, .60, mesa.x1 + .02, mesa.y1 + .02, .749); });
  { let nS = 0; const silla = (x, y, s) => M('silla' + ++nS, 'Silla ' + nS, x, y, () => pieza('silla', o => { // s=+1 respaldo hacia el sur
      const c = 0xbba89f, w = .225; o.add('funda', blando(x, y, .42, .45, .43, .20, .04, .012), c); o.add('funda', blando(x, y, .325, .455, .44, .13, .02), c);
      const n = 14, g = new THREE.BoxGeometry(1, 1, 1, 8, n, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i) + .5, t = p.getZ(i); const rizo = v > .82 ? (v - .82) / .18 : 0; p.setXYZ(i, (x + u * (.46 - rizo * .02)) * U, (.36 + v * .66 - rizo * rizo * .045) * U, (y + s * (.20 + v * .05 + rizo * .07 + t * (.085 + rizo * .02))) * U); } g.computeVertexNormals(); o.add('funda', g, c);
      for (const i of [-1, 1]) for (const j of [-1, 1]) { o.add('mate', barra([x + i * .185, y + j * .18, .30], [x + i * .195, y + j * (j === s ? .215 : .185), 0], .018, 8), 0x5a2d1c); colC(x + i * .19 - .02, y + j * .19 - .02, 0, x + i * .19 + .02, y + j * .19 + .02, .3, { fino: 1 }); }
      colC(x - w, y - .22, .265, x + w, y + .22, .52); colC(x - w, y + s * .2 - .06, .3, x + w, y + s * .2 + .1, 1.02, { fino: 1 });
      if (x > 1 && s > 0) o.add('mate', blando(1.03, 2.22, .56, .26, .16, .24, .06), 0x1d1d22);
    })); silla(.475, 1.71, -1); silla(1.03, 1.70, -1); silla(.475, 2.37, 1); silla(1.03, 2.38, 1);
  }
  M('cuadro', 'Cuadro de la carretera', .02, 1.93, () => { const m = new THREE.Mesh(lamina(.98, .66), L({ vertexColors: false, map: TEX.carretera() })); m.rotation.y = Math.PI / 2; m.position.set(.034 * U, 1.52 * U, 1.93 * U); act.in.add(m); pieza('lienzo', o => o.caja('mate', 0, 1.44, 1.19, .033, 2.42, 1.85, 0xe9e4da)); colC(0, 1.44, 1.19, .033, 2.42, 1.85); }, { sinSombra: 1, pared: 1 });

  /* ---------- Sofá con chaise longue: por debajo se pasa ---------- */
  const sf = { x0: 1.80, x1: 4.56, y0: 3.36, y1: 4.28, cx: 3.52, cy: 2.66 }, bajo = .105;
  M('sofa', 'Sofá con chaise', 3.18, 3.47, () => {
  pieza('sofa', o => {
    const c = 0xb5ada5, c2 = 0xa9a199, { x0, x1, y0, y1, cx, cy } = sf;
    o.add('tela', blando((x0 + x1) / 2, (y0 + y1) / 2 + .02, (bajo + .30) / 2, x1 - x0 - .02, y1 - y0 - .06, .30 - bajo, .03), c2); o.add('tela', blando((cx + x1) / 2, (cy + y0) / 2 + .1, (bajo + .30) / 2, x1 - cx - .02, y0 - cy + .2, .30 - bajo, .03), c2);
    o.add('tela', blando(2.41, 3.66, .365, .80, .74, .18, .065, .018), c); o.add('tela', blando(3.13, 3.66, .365, .76, .74, .18, .065, .018), c); o.add('tela', blando(4.03, 3.33, .365, 1.02, 1.36, .18, .07, .016), c);
    for (const [x, w] of [[2.42, .78], [3.13, .74], [3.88, .74]]) { const g = blando(0, 0, 0, w - .01, .20, .34, .08, .01); g.rotateX(.18); o.add('tela', poner(g, { x, y: 3.98, z: .585 }), c); const g2 = blando(0, 0, 0, w - .005, .17, .27, .075, .01); g2.rotateX(.08); o.add('tela', poner(g2, { x, y: 4.10, z: .815 }), c); }
    { const g = blando(0, 0, 0, .27, .90, .20, .09, .015); g.rotateZ(-.12); o.add('tela', poner(g, { x: 1.93, y: 3.80, z: .49 }), c); o.add('tela', blando(1.91, 3.82, .28, .22, .88, .34, .05), c); } // brazo oeste
    o.add('tela', blando(4.42, 3.86, .50, .24, .62, .17, .05), c); o.add('tela', blando(3.2, 4.22, .40, 2.6, .12, .56, .05), c2);
    const pie = (x, y) => { o.prisma('madera', [[x - .05, y - .03], [x + .05, y - .03], [x + .05, y + .03], [x - .05, y + .03]], 0, bajo, 0xb06a34); colC(x - .05, y - .03, 0, x + .05, y + .03, bajo, { fino: 1 }); }; pie(1.90, 3.42); pie(1.90, 4.20); pie(4.46, 4.20); pie(3.60, 2.72); pie(4.48, 2.72);
    // cojines
    const coj = (x, y, z, l, k, ry, rx, m = 'tela') => o.add(m, poner(cojin(l, .15), { x, y, z, rx: Math.PI / 2 - rx, ry, rz: 0 }), k, m === 'lunar' ? { uv: false } : {}); mats.lunar = L({ map: TEX.lunares() });
    { const g = cojin(.44, .15); g.rotateX(Math.PI / 2); g.rotateZ(.62); g.rotateX(-.38); g.rotateY(-.25); o.add('tela', poner(g, { x: 3.62, y: 3.70, z: .655 }), 0xe5a21a); }
    { const g = cojin(.42, .15); g.rotateX(Math.PI / 2); g.rotateZ(.22); g.rotateX(-.42); o.add('tela', poner(g, { x: 3.02, y: 3.74, z: .635 }), 0xe5a21a); }
    { const g = cojin(.42, .15); g.rotateX(Math.PI / 2); g.rotateZ(-.3); g.rotateX(-.42); g.rotateY(.3); o.add('lunar', poner(g, { x: 2.24, y: 3.72, z: .635 }), 0xffffff, { esc: .42 }); }
    { const g = cojin(.50, .2); g.rotateX(.5); g.rotateY(.5); o.add('tela', poner(g, { x: 4.12, y: 3.72, z: .57 }), c); }
    o.add('funda', blando(1.93, 4.13, .63, .34, .26, .14, .06, .03), 0xd8c48c);
  });
  colC(sf.x0, sf.y0, bajo, sf.x1, 3.88, .48); colC(sf.x0, 3.88, bajo, sf.x1, sf.y1, .92); colC(sf.cx, sf.cy, bajo, sf.x1, sf.y0 + .05, .5); });

  /* ---------- Mesita plegable con flores y mando ---------- */
  { const mx = 2.86, my = 2.62; mats.flores = L({ map: TEX.flores() }); M('mesita', 'Mesita plegable', mx, my, () => {
    pieza('mesita', o => { const w = .30, l = .225, c = 0x8a5638; o.add('flores', poner(lamina(.58, .43), { x: mx, y: my, z: .592, rx: -Math.PI / 2 }), 0xffffff, { uv: false }); o.caja('madera', mx - w, my - l, .565, mx + w, my + l, .590, c); for (const [a, b, d, e] of [[-w, -l, w, -l + .02], [-w, l - .02, w, l], [-w, -l, -w + .02, l], [w - .02, -l, w, l]]) o.caja('madera', mx + a, my + b, .585, mx + d, my + e, .613, c);
      for (const s of [-1, 1]) for (const k of [-1, 1]) { o.add('madera', barra([mx + k * .22, my + s * .18, .57], [mx - k * .22, my + s * .20, 0], .013), 0x7a4528); colC(mx - k * .22 - .02, my + s * .20 - .02, 0, mx - k * .22 + .02, my + s * .20 + .02, .12, { fino: 1 }); } for (const k of [-1, 1]) o.add('madera', barra([mx + k * .16, my - .2, .08], [mx + k * .16, my + .2, .08], .009), 0x7a4528);
      { const g = blando(0, 0, 0, .19, .045, .02, .008); g.rotateY(-.35); o.add('mate', poner(g, { x: mx + .12, y: my - .06, z: .605 }), 0x17171b); } });
    colC(mx - .3, my - .225, .56, mx + .3, my + .225, .594); }); }

  /* ---------- Plantas ---------- */
  M('ficus', 'Ficus', 2.02, .27, () => { pieza('ficus', o => {
    maceta(o, 2.02, .27, .105, .20, 0x9a5637); o.add('mate', cil(2.02, .27, 0, .02, .13), 0x84472c); o.add('mate', tubo([[2.02, .27, .2], [2.05, .26, .45], [2.01, .28, .68], [2.06, .27, .85]], .013), 0x7d6850); o.add('mate', tubo([[2.03, .27, .2], [1.99, .29, .5], [2.02, .27, .8]], .010), 0x87725a);
    for (let r = 0; r < 26; r++) { const t = azar(6.28), R = azar(.12, .36), z0 = azar(.55, .85), z1 = azar(.62, 1.22), X = 2.03 + Math.cos(t) * R, Y = Math.max(.05, .27 + Math.sin(t) * R * .7); o.add('mate', tubo([[2.03, .27, z0], [(2.03 + X) / 2, (.27 + Y) / 2, z1 + .06], [X, Y, z1 - .03]], .0032, 6), 0x6a5a40); for (let i = 0; i < 17; i++) { const k = azar(.25, 1.08); hoja(o, hojaS, 2.03 + (X - 2.03) * k + azar(-.05, .05), Math.max(.03, .27 + (Y - .27) * k + azar(-.05, .05)), z0 + (z1 - z0) * k + azar(-.05, .06), azar(.45, .72), azar(6.28), azar(-1.3, -.3), 0, [0x2f5a2c, 0x3d6b33, 0x274d28, 0x4a7a3a][azar(4) | 0]); } }
  }); colP(Array.from({ length: 8 }, (_, i) => [2.02 + Math.cos(i * .785) * .13, .27 + Math.sin(i * .785) * .13]), 0, .22); });
  M('monstera', 'Monstera', 4.46, .24, () => { pieza('monstera', o => {
    maceta(o, 4.46, .24, .12, .24, 0xb48b58); for (let i = 0; i < 5; i++) o.add('mate', poner(new THREE.TorusGeometry(1.03 + i * .05, .05, 6, 24).rotateX(Math.PI / 2), { x: 4.46, y: .24, z: .04 + i * .042 }), i % 2 ? 0xd2b07a : 0x6d5234);
    [[.0, .35, .95, .19], [-.22, .22, .80, .18], [.10, .28, 1.10, .17], [-.34, .30, .62, .19], [.17, .34, .78, .17], [-.10, .44, .55, .2], [-.28, .18, 1.02, .16], [.06, .5, .68, .17], [-.42, .24, .88, .15]].forEach(([dx, dy, z, s], i) => { const X = 4.40 + dx, Y = dy; o.add('mate', tubo([[4.46, .24, .24], [4.46 + dx * .3, .24 + (Y - .24) * .3, z * .75], [X, Y, z]], .007, 10), 0x44622f); hoja(o, hojaM, X, Y, z, s * 7.4, azar(-.6, .6) - Math.PI / 2 + dx * -1.6, azar(-.9, -.35), azar(-.3, .3) + 0, i % 3 ? 0x1f5130 : 0x2c6638); });
  });
  colP(Array.from({ length: 8 }, (_, i) => [4.46 + Math.cos(i * .785) * .13, .24 + Math.sin(i * .785) * .13]), 0, .3); });

  /* ---------- Radiadores, cortinas, aire acondicionado, puerta, termostato ---------- */
  pieza('perimetro', o => {
    const rad = (y0, n) => { for (let i = 0; i < n; i++) { const g = new THREE.CapsuleGeometry(.26, 5.2, 4, 10); g.scale(1.7, 1, .85); o.add('brillo', poner(g, { x: 4.62, y: y0 + i * .058, z: .43 }), 0xf6f5f2); } for (const z of [.14, .71]) o.add('brillo', barra([4.62, y0 - .03, z], [4.62, y0 + n * .058 - .02, z], .022), 0xf6f5f2); for (const y of [y0, y0 + (n - 1) * .058]) o.caja('brillo', 4.6, y - .015, 0, 4.64, y + .015, .16, 0xf6f5f2); colC(4.55, y0 - .04, .02, 4.72, y0 + n * .058, .75, { n: 'el radiador' }); }; rad(.62, 9); rad(2.42, 9);
    const cortina = (y0, y1) => { const n = 120, g = new THREE.PlaneGeometry(1, 1, n, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) + .5; const f = u * (y1 - y0) / .165 * 6.283; p.setXYZ(i, (4.60 - Math.sin(f) * (.036 + (1 - v) * .016)) * U, (.012 + v * 2.20) * U, (y0 + u * (y1 - y0) + Math.cos(f * .5) * .012 * (1 - v)) * U); } g.computeVertexNormals(); o.add('dobles', g, 0xe9e2d3); colC(4.54, y0, 0, 4.68, y1, 2.2, { n: 'la cortina' }); };
    cortina(1.22, 2.0); cortina(2.96, 3.32); cortina(3.46, 4.12);
    for (const [a, b] of [[1.12, 2.46], [2.86, 4.20]]) { o.add('brillo', barra([4.60, a, 2.20], [4.60, b, 2.20], .013), 0xf2efe8); for (const y of [a, b]) o.add('vidrio', bola(4.60, y, 2.20, .032, 8), 0xffffff); }
    o.add('brillo', blando(3.98, 4.35, 2.11, .82, .20, .28, .05), 0xf4f3ef); o.caja('mate', 3.62, 4.243, 2.015, 4.34, 4.252, 2.022, 0x77736c);
    // puerta de cristal del salón, abierta
    const h = [.165, 3.888], f = [.30, 3.10], vx = f[0] - h[0], vy = f[1] - h[1], l = Math.hypot(vx, vy), nx = -vy / l * .018, ny = vx / l * .018, q = (a, b, z0, z1, m, c) => { const A = [h[0] + vx * a, h[1] + vy * a], B = [h[0] + vx * b, h[1] + vy * b]; o.prisma(m, [[A[0] - nx, A[1] - ny], [B[0] - nx, B[1] - ny], [B[0] + nx, B[1] + ny], [A[0] + nx, A[1] + ny]], z0, z1, c); };
    q(0, .15, .008, 2.02, 'pared', 0xffffff); q(.85, 1, .008, 2.02, 'pared', 0xffffff); q(.15, .85, .008, .48, 'pared', 0xffffff); q(.15, .85, 1.88, 2.02, 'pared', 0xffffff); o.add('helado', (() => { const g = lamina(l * .7, 1.40); g.rotateY(Math.atan2(-vy, vx)); g.translate((h[0] + vx * .5) * U, 1.18 * U, (h[1] + vy * .5) * U); return g; })(), 0xdfe6e6); for (const s of [-1, 1]) o.add('metal', bola(h[0] + vx * .93 + nx * 2.6 * s, h[1] + vy * .93 + ny * 2.6 * s, 1.02, .026), 0xc79a3a);
    colP([[h[0] - nx, h[1] - ny], [f[0] - nx, f[1] - ny], [f[0] + nx, f[1] + ny], [h[0] + nx, h[1] + ny]], 0, 2.05, { n: 'la hoja de la puerta' });
    o.add('brillo', poner(new THREE.CylinderGeometry(.42, .42, .2, 24).rotateX(Math.PI / 2), { x: .84, y: 4.40, z: 1.45, ry: .6 }), 0x18181c); o.add('luz', poner(new THREE.CircleGeometry(.2, 20).rotateY(Math.PI), { x: .84, y: 4.385, z: 1.45, ry: .6 }), 0x4fb4ff);
  });

  /* ---------- Lámparas de mimbre ---------- */
  const lamparas = []; [[3.0, 2.15, .27, 1.78, 2.06], [.80, 1.92, .165, 1.52, 1.90]].forEach(([x, y, r, z0, z1], i) => M(i ? 'lampara2' : 'lampara1', i ? 'Lámpara del comedor' : 'Lámpara del salón', x, y, () => {
    const m = L({ vertexColors: false, map: TEX.mimbre(i ? 2 : 3), alphaTest: .4, side: THREE.DoubleSide, emissive: 0xffc27a, emissiveIntensity: 0 }); m.emissiveMap = m.map; const g = new THREE.Group(); const p = i ? [[r * .92, z0], [r, z0 + .05], [r * .93, z0 + .24], [r * .42, z1]] : [[r, z0], [r, z0 + .19], [r * .42, z1]]; const c = new THREE.Mesh(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(q[0] * U, q[1] * U)), 12), m); g.add(c); const o = new Obra(mats); o.add('mate', barra([0, 0, z1], [0, 0, 2.42], .004, 5), 0xded6c8); o.add('brillo', cil(0, 0, 2.41, 2.5, .045, .06), 0xe4dfd4); g.add(o.malla(false)); const b = new THREE.Mesh(bola(0, 0, z0 + .13, .035), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); g.add(b); g.position.set(x * U, 0, y * U); act.in.add(g); colC(x - r, y - r, z0, x + r, y + r, 2.5); lamparas.push({ m, b, x: (i ? 1.03 : 2.83) * U, y: 2.19 * U, z: (z0 + .2) * U, g });
  }, { sinSombra: 1, techo: 1 }));

  /* ---------- Cortina de lucecitas ---------- */
  const luces = (() => { const v = []; const tira = (x, y, l, dx, dy) => { let z = 2.17 - azar(.02, .06); const n = Math.round(l / .088); for (let i = 0; i < n; i++) v.push((x + azar(-.012, .012)) * U, (z - i * .088 - azar(.02)) * U, (y + azar(-.006, .006)) * U); }; for (let x = 1.02; x < 4.68; x += .112) tira(x, x > 3.55 && x < 4.42 ? 4.225 : 4.415, azar(.85, 1.22)); for (let y = 4.36; y > 3.5; y -= .13) tira(4.52, y, azar(.7, 1.1)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); const m = new THREE.PointsMaterial({ map: TEX.brillo('rgba(255,240,190,1)', 'rgba(255,180,60,0)'), size: 1.15, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffd98a, toneMapped: false }); const p = new THREE.Points(g, m); casa.add(p); const o = new Obra(mats); o.add('mate', tubo([[.95, 4.42, 2.14], [2, 4.42, 2.17], [3.4, 4.42, 2.18], [3.6, 4.23, 2.28], [4.4, 4.23, 2.28], [4.55, 4.36, 2.2], [4.54, 3.5, 2.2]], .003, 60), 0xd8d2c4); casa.add(o.malla(false)); return p; })();
  halo(2.7, 4.44, 1.65, 4.6, 1.9, 0xffb54a, 0, Math.PI, .55);

  /* ---------- Sombra suave de contacto en el salón ---------- */
  for (const s of salas) { const X = s.pts.map(p => p[0]), Y = s.pts.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), k = 60; const c = lienzo((x1 - x0) * k, (y1 - y0) * k, g => { g.beginPath(); s.pts.forEach((p, i) => { const q = [(p[0] - x0) * k, (p[1] - y0) * k]; i ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath(); g.save(); g.clip(); for (const [w, a] of [[34, .07], [24, .09], [15, .12], [7, .16]]) { g.strokeStyle = `rgba(20,10,4,${a})`; g.lineWidth = w; g.stroke(); } g.restore(); }); const m = new THREE.Mesh(lamina(x1 - x0, y1 - y0), new THREE.MeshBasicMaterial({ map: textura(c, false), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2 * U, .02, (y0 + y1) / 2 * U); m.renderOrder = 1; casa.add(m); }

  /* ---------- Nombre y superficie de cada estancia, en la vista en planta ---------- */
  let rotular; { const X0 = -10, Y0 = 3.6, W = 14.8, H = 8.5, k = 138; const c = lienzo(W * k, H * k, () => { }); rotular = () => { const g = c.getContext('2d'); g.clearRect(0, 0, W * k, H * k); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 14;
      const T = (x, y) => [(x - X0) * k, (y - Y0) * k]; g.strokeStyle = 'rgba(255,255,255,.62)'; g.lineWidth = 4; g.setLineDash([13, 9]); const linea = pts => { g.beginPath(); pts.forEach((p, i) => { const q = T(...p); i ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath(); g.stroke(); };
      const r = (a, b, d, e) => linea([[a, b], [d, b], [d, e], [a, e]]), d = (a0, b0, a1, b1) => linea([ab(a0, b0), ab(a0, b1), ab(a1, b1), ab(a1, b0)]);
      g.setLineDash([]); g.textAlign = 'center'; for (const s of salas) { if (s.id === 'salon') continue; const [x, y] = T(...s.c); g.save(); g.translate(x, y); if (['vestibulo', 'cocina', 'bano1', 'bano2', 'tendedero'].includes(s.id)) g.rotate(-Math.PI / 4); const G = { cocina: 46, dorm1: 52, dorm2: 46, dorm3: 46, distribuidor: 34 }[s.id] || 28; g.font = `700 ${G}px "Barlow Condensed",sans-serif`; g.fillStyle = 'rgba(255,255,255,.82)'; const yy = { dorm1: 170, dorm2: 135, dorm3: 105, cocina: 100 }[s.id] || 0; g.fillText(s.n, 0, yy); g.font = `600 ${G * .62}px "Barlow Condensed",sans-serif`; g.fillText(s.m2.toFixed(2).replace('.', ',') + ' m²', 0, yy + G * .8); g.restore(); } tx.needsUpdate = true; }; const tx = textura(c, false);
    const m = new THREE.Mesh(lamina(W, H), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: false, opacity: .92 })); m.renderOrder = 25; m.rotation.x = -Math.PI / 2; m.name = 'rotulos'; m.position.set((X0 + W / 2) * U, .025, (Y0 + H / 2) * U); casa.add(m); }
  /* muebles de cocina, baños, pasillo y dormitorios: aquí solo sus topes; el dibujo llega con casa3d.js */
  for (const q of CUARTOS.muebles) M(q.id, q.n, q.x, q.y, () => { for (const c of q.cols) colP(c.p, c.z[0], c.z[1], c.fino ? { fino: 1 } : {}); }, { ...(q.techo ? { techo: 1 } : {}), ...(q.pared ? { pared: 1 } : {}), ...(q.sinSombra ? { sinSombra: 1 } : {}) });
  for (const c of CUARTOS.fijos) colP(c.p, c.z[0], c.z[1], c.n ? { n: c.n } : {});

  /* ---------- Patito de goma, bocina incluida ---------- */
  const patito = new THREE.Group(); { const o = new Obra(mats); pato(o, 0, 0, 0, .15, 0); patito.add(o.malla()); patito.position.set(1.62 * U, 0, 1.92 * U); patito.rotation.y = -.7; casa.add(patito); }
  return { ventanas, rampaJuego, rotular, casa, col, rampas, altos, bajos, techo, lamparas, luces, halos, pantalla, mats, muebles, nuevoMueble, recolocarMueble, pieza, colC, colP, patito, alf, quitarMueble(m) { casa.remove(m.g); muebles.splice(muebles.indexOf(m), 1); for (const c of m.cols) col.splice(col.indexOf(c), 1); m.g.traverse(o => o.geometry && o.geometry.dispose()); } };
}
function pato(o, x, y, z, r, ry) { // r = radio del cuerpo, mira a +x girado ry
  const G = (g, dx, dz, dy, c, m = 'brillo') => { g.translate(dx * U, dz * U, dy * U); g.rotateY(ry); g.translate(x * U, z * U, y * U); o.add(m, g, c); }, e = (a, b, c) => { const g = new THREE.SphereGeometry(1, 18, 14); g.scale(a * U, b * U, c * U); return g; };
  const am = 0xf7c51e; G(e(r, r * .72, r * .86), 0, r * .70, 0, am); { const g = new THREE.ConeGeometry(r * .42 * U, r * .8 * U, 10); g.rotateZ(1.0); G(g, -r * .98, r * 1.05, 0, am); } G(e(r * .62, r * .60, r * .60), r * .42, r * 1.72, 0, am); G(e(r * .34, r * .11, r * .30), r * 1.05, r * 1.62, 0, 0xee6a1c); G(e(r * .30, r * .07, r * .24), r * 1.0, r * 1.50, 0, 0xd8541a);
  for (const s of [-1, 1]) { G(e(r * .09, r * .13, r * .07), r * .90, r * 1.90, s * r * .30, 0x17130f); G(e(r * .55, r * .34, r * .16), -r * .12, r * .82, s * r * .80, 0xf0b814); }
  for (const [t, h] of [[.9, .7], [1.7, .85], [2.6, .6], [-.9, .7], [-1.7, .85], [-2.6, .6]]) { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, q = e(r * .07, r * .07, r * .07); G(q, Math.cos(t) * r * .985 + Math.sin(t) * Math.cos(a) * r * .08, r * h + Math.sin(a) * r * .08, Math.sin(t) * r * .86, 0xd63c8c); } }
}

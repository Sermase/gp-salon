/* Pistas elevadas: cinta naranja con bordillo que va de mueble en mueble, tramos rodando sobre la propia madera y saltos al vacío.
   Cada muestra del trazado lleva z (altura) y t: 0 cinta, 1 tapa del mueble, 2 vacío. */
function hacerAlto(P, { U, C, suelo, choca, dentroP, rit }) {
  const q = P.q, N = P.N, W = P.w || 1.0, mod = i => (i % N + N) % N, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const cerca = (x, y) => { let m = 1e9, j = 0; q.forEach((s, i) => { const d = (s.x - x) ** 2 + (s.y - y) ** 2; if (d < m) { m = d; j = i; } }); return j; };
  /* de qué está hecho cada tramo */
  const hitos = P.pts.map(p => [cerca(p[0] * U, p[1] * U), p[3] === 'm' ? 1 : 0]).sort((a, b) => a[0] - b[0]);
  q.forEach((s, i) => { let t = hitos[hitos.length - 1][1]; for (const [j, v] of hitos) if (j <= i) t = v; s.t = t; s.z = s.z0; s.salta = 0; });
  /* saltos: rampa curva de despegue, hueco a la medida de la velocidad y recepción cuesta abajo */
  for (const o of P.saltos) {
    const l = cerca(o.x * U, o.y * U), L = o.l || 7, g = Math.max(2, Math.round((o.g || 2) * rit / .82 / .5)), R = 7, hr = o.r ?? .3;
    for (let k = 0; k <= L; k++) { const s = q[mod(l - k)], u = 1 - k / L; s.z += o.h * u * u; s.t = 0; s.salta = 1; }
    for (let k = 1; k <= g; k++) { const s = q[mod(l + k)]; s.t = 2; s.salta = 1; }
    for (let k = 1; k <= R; k++) { const s = q[mod(l + g + k)], u = 1 - (k - 1) / R; s.z += hr * u * u; s.t = 0; s.cae = 1; }
    for (let k = 1; k < 14; k++) q[mod(l - L - k)].salta = 1;
  }
  const lisa = (a, b) => a.t !== 2 && b.t !== 2 && Math.abs(a.z - b.z) < .5;
  q.forEach((s, i) => { const a = q[mod(i - 1)], b = q[mod(i + 1)]; s.pz = lisa(a, s) && lisa(s, b) ? b.z - a.z : lisa(s, b) ? (b.z - s.z) * 2 : lisa(a, s) ? (s.z - a.z) * 2 : 0; });
  /* rejilla para saber qué tramo hay debajo */
  const G = new Map(), D = 2; q.forEach((s, i) => { if (s.t) return; const a = Math.floor(s.x / D), b = Math.floor(s.y / D); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const k = (a + u) * 1000 + b + v; if (!G.has(k)) G.set(k, []); G.get(k).push(i); } });
  const celda = (x, y) => G.get(Math.floor(x / D) * 1000 + Math.floor(y / D));
  const busca = (x, y, z, tol) => { const L = celda(x, y); if (!L) return null; let m = null, md = 1e9; for (const i of L) { const s = q[i], c = Math.cos(s.h), e = Math.sin(s.h), dx = x - s.x, dy = y - s.y, a = dx * c + dy * e, l = -dx * e + dy * c; if (Math.abs(a) > .36 || Math.abs(l) > W + .1) continue; const h = s.z + s.pz * a; if (h > z + tol || h < z - 30) continue; const d = Math.abs(a) + (z - h > 1 ? 9 : 0); if (d < md) { md = d; m = { s, l, h }; } } return m; };
  const altura = (x, y, z) => { const m = busca(x, y, z, .4); return m ? m.h : 0; };
  const borde = (c, dt) => { const m = busca(c.x, c.y, c.z, .4); if (!m || c.z - m.h > .24 || Math.abs(m.l) < W - .22) return; const k = Math.sign(m.l), nx = Math.sin(m.s.h) * k, ny = -Math.cos(m.s.h) * k, p = Math.abs(m.l) - W + .22; c.x += nx * p; c.y += ny * p; const vn = c.vx * nx + c.vy * ny; if (vn < 0) { const r = Math.exp(-dt * .8); c.vx = (c.vx - nx * vn * 1.1) * r; c.vy = (c.vy - ny * vn * 1.1) * r; if (vn < -2.6) c.golpe = Math.min(1, -vn / 9); } const e = Math.atan2(Math.sin(m.s.h - c.h), Math.cos(m.s.h - c.h)); if (Math.abs(e) < 1.2 && e * k < 0) c.h += lim(e, -1, 1) * Math.min(1, dt * 7); };
  /* hueco a cada lado para la ayuda */
  const tapa = (x, y, z) => C.col.some(c => !c.muro && Math.abs(c.z1 - z) < .15 && x > c.x0 && x < c.x1 && y > c.y0 && y < c.y1 && dentroP(c.pts, x, y));
  const lado = k => { const w = q.map(s => { if (s.t !== 1) return W - .34; let l = 0; for (; l < 1.5; l += .1) { const x = s.x - Math.sin(s.h) * k * (l + .42), y = s.y + Math.cos(s.h) * k * (l + .42); let mal = !tapa(x, y, s.z); choca(x, y, s.z + .02, .32, .1, () => mal = true); if (mal) break; } return l; }); return w.map((_, i) => { let v = 9; for (let j = -3; j < 7; j++) v = Math.min(v, w[mod(i + j)]); return Math.max(0, v); }); };
  P.der = lado(1); P.izq = lado(-1);
  /* desde dónde se vuelve tras una caída: con carrerilla antes del salto */
  const vuelve = i => { let j = mod(i); for (let k = 0; k < N && (q[j].t === 2 || q[j].salta || q[j].cae); k++) j = mod(j - 1); return j; };
  /* ---- dibujo ---- */
  const malla = new THREE.Group(), pon = (v, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); const e = new THREE.Mesh(g, m); e.receiveShadow = true; malla.add(e); return e; };
  const S = (c, r = .38) => new THREE.MeshStandardMaterial({ color: c, roughness: r, side: THREE.DoubleSide }), E = .07, A = .2, pf = [[-W - E, -.1], [W + E, -.1], [W + E, A], [W, A], [W, 0], [-W, 0], [-W, A], [-W - E, A]];
  const pt = (s, [l, z]) => [s.x - Math.sin(s.h) * l, s.z + z - .012, s.y + Math.cos(s.h) * l], cin = [], ram = []; let tapas = [];
  for (let i = 0; i < N; i++) { const a = q[i], b = q[mod(i + 1)]; const una = a.t === 0 && b.t === 0; if (una) { const v = a.salta && b.salta && a.pz > .05 || a.cae && b.cae ? ram : cin; for (let k = 0; k < 8; k++) { const p = pf[k], r = pf[(k + 1) % 8], A0 = pt(a, p), A1 = pt(a, r), B0 = pt(b, p), B1 = pt(b, r); v.push(...A0, ...A1, ...B0, ...A1, ...B1, ...B0); } } const corta = a.t === 0 && !una ? a : b.t === 0 && !una ? b : null; if (corta) for (const [e, f, g] of [[0, 1, 4], [0, 4, 5], [1, 2, 3], [1, 3, 4], [0, 5, 6], [0, 6, 7]]) tapas.push(...pt(corta, pf[e]), ...pt(corta, pf[f]), ...pt(corta, pf[g])); }
  const col = P.color || 0xff6a13; if (cin.length) pon(cin, S(col)); if (ram.length) pon(ram, S(P.color2 || 0x1c63d6)); if (tapas.length) pon(tapas, S(col));
  /* la sombra la echa una lámina aparte, por debajo, para que la cinta no se manche a sí misma */
  { const v = []; for (let i = 0; i < N; i++) { const a = q[i], b = q[mod(i + 1)]; if (a.t || b.t) continue; const A0 = pt(a, [-W, -.16]), A1 = pt(a, [W, -.16]), B0 = pt(b, [-W, -.16]), B1 = pt(b, [W, -.16]); v.push(...A0, ...B0, ...A1, ...A1, ...B0, ...B1); } const m = S(0); m.colorWrite = m.depthWrite = false; pon(v, m).castShadow = true; }
  /* patas: una columna cada palmo largo, hasta lo que haya debajo */
  { const L = []; for (let i = 0; i < N; i++) { const s = q[i], f = s.t === 0 && (q[mod(i + 1)].t === 2 || q[mod(i - 1)].t === 2 || q[mod(i + 1)].t === 1 || q[mod(i - 1)].t === 1); if (s.t !== 0 || i % 9 && !f) continue; let z = suelo(s.x, s.y, 1)[0]; for (const c of C.col) if (!c.muro && c.z1 < s.z - .05 && c.z1 > z && s.x > c.x0 && s.x < c.x1 && s.y > c.y0 && s.y < c.y1 && dentroP(c.pts, s.x, s.y)) z = c.z1; if (s.z - z > .25) L.push([s, z]); }
    const m = S(0xeceae4, .5), a = new THREE.InstancedMesh(new THREE.CylinderGeometry(.09, .11, 1, 12), m, Math.max(1, L.length)), b = new THREE.InstancedMesh(new THREE.CylinderGeometry(.42, .46, .08, 20), m, Math.max(1, L.length)), M = new THREE.Matrix4(), Q = new THREE.Quaternion(); a.count = b.count = L.length; L.forEach(([s, z], i) => { const h = s.z - z - .1; M.compose(new THREE.Vector3(s.x, z + h / 2, s.y), Q, new THREE.Vector3(1, h, 1)); a.setMatrixAt(i, M); M.makeTranslation(s.x, z + .04, s.y); b.setMatrixAt(i, M); }); a.castShadow = b.castShadow = true; a.frustumCulled = b.frustumCulled = false; malla.add(a, b); }
  return { W, altura, borde, vuelve, malla, rit, suelta() { malla.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); } };
}

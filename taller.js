/* Taller: texturas dibujadas a mano en canvas y constructor de piezas. Medidas en metros; 1 m = 10 unidades 3D. */
const U = 10;
let semilla = 7;
const azar = (a = 1, b) => { semilla = (semilla * 16807) % 2147483647; const r = semilla / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const textura = (c, rep = true, color = true) => { const t = new THREE.CanvasTexture(c); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };

const TEX = {
  roble() { // 2,4 x 2,4 m, tablas de 20 cm
    return textura(lienzo(2048, 2048, (g, w, h) => {
      g.scale(2, 2); w = h = 1024; const filas = 12, a = h / filas;
      for (let f = 0; f < filas; f++) {
        let x = -azar(w * .5);
        while (x < w) {
          const l = w * .5, tono = azar(-9, 9);
          g.fillStyle = `rgb(${188 + tono},${150 + tono},${104 + tono * .8})`; g.fillRect(x, f * a, l, a);
          g.save(); g.beginPath(); g.rect(x, f * a, l, a); g.clip();
          for (let i = 0; i < 74; i++) { const y = f * a + azar(a), am = azar(.6, 3), fa = azar(6); g.strokeStyle = `rgba(${azar() > .45 ? '122,84,48' : '230,204,164'},${azar(.03, .15)})`; g.lineWidth = azar(.25, 1.5); g.beginPath(); for (let k = 0; k <= 10; k++) g.lineTo(x + l * k / 10, y + Math.sin(k * .6 + fa) * am); g.stroke(); }
          if (azar() > .6) { const cx = x + azar(l), cy = f * a + a * .5; for (let r = 3; r < 26; r += 4) { g.strokeStyle = 'rgba(120,80,40,.13)'; g.beginPath(); g.ellipse(cx, cy, r * 3.4, r * .9, 0, 0, 7); g.stroke(); } }
          g.restore(); g.fillStyle = 'rgba(70,44,20,.5)'; g.fillRect(x, f * a, 1.6, a); x += l;
        }
        g.fillStyle = 'rgba(70,44,20,.42)'; g.fillRect(0, f * a, w, 1.5);
      }
    }));
  },
  grano() { return textura(lienzo(256, 256, (g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = 90 + azar(140); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); g.globalAlpha = .5; g.drawImage(g.canvas, 0, 0, 128, 128, 0, 0, 256, 256); }), true, false); },
  gres() { return textura(lienzo(512, 512, (g, w, h) => { for (let i = 0; i < 4; i++)for (let j = 0; j < 4; j++) { const t = azar(-5, 5); g.fillStyle = `rgb(${214 + t},${211 + t},${204 + t})`; g.fillRect(i * 128, j * 128, 128, 128); g.strokeStyle = 'rgba(120,115,108,.65)'; g.lineWidth = 2; g.strokeRect(i * 128, j * 128, 128, 128); } })); },
  veta() { return textura(lienzo(512, 256, (g, w, h) => { g.fillStyle = '#fbf8f3'; g.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { const y = azar(h), f = azar(6), am = azar(1, 6); g.strokeStyle = `rgba(110,80,50,${azar(.03, .13)})`; g.lineWidth = azar(.5, 2); g.beginPath(); for (let k = 0; k <= 16; k++) g.lineTo(w * k / 16, y + Math.sin(k / 16 * 6.283 + f) * am); g.stroke(); } })); },
  tela() { return textura(lienzo(256, 256, (g, w, h) => { g.fillStyle = '#f6f6f6'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3)for (let x = 0; x < w; x += 3) { const v = 222 + azar(33) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, (x + y) % 2 ? 3 : 2, 2); } })); },
  funda() { return textura(lienzo(256, 256, (g, w, h) => { g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, h); g.lineWidth = 3; for (let y = 0; y < h; y += 16)for (let x = 0; x < w; x += 32) { const d = (y / 16) % 2; g.strokeStyle = 'rgba(90,80,76,.24)'; g.beginPath(); g.moveTo(x + (d ? 0 : 32), y); g.lineTo(x + (d ? 32 : 0), y + 16); g.stroke(); } })); },
  mimbre(rep) { // trenzado en espiga con huecos
    const t = textura(lienzo(512, 256, (g, w, h) => { g.clearRect(0, 0, w, h); const n = 8, a = w / n; for (let c = 0; c < n; c++) { for (let y = -a; y < h + a; y += 13) { g.strokeStyle = ['#c89a62', '#b98850', '#d9b07a'][azar(3) | 0]; g.lineWidth = 7.4; g.beginPath(); const s = c % 2 ? 12 : -12; g.moveTo(c * a, y); g.lineTo((c + 1) * a, y + s); g.stroke(); } g.strokeStyle = '#9c713f'; g.lineWidth = 7; g.beginPath(); g.moveTo(c * a, 0); g.lineTo(c * a, h); g.stroke(); } g.fillStyle = '#a87a45'; g.fillRect(0, 0, w, 9); g.fillRect(0, h - 9, w, 9); }));
    t.repeat.set(rep, 1); return t;
  },
  papel() { return textura(lienzo(512, 1024, (g, w, h) => { g.fillStyle = '#dfe0e8'; g.fillRect(0, 0, w, h); const rama = (x, y, s, r, c) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.strokeStyle = g.fillStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(8, -60, 0, -130); g.stroke(); for (let i = 0; i < 11; i++)for (const k of [-1, 1]) { g.save(); g.translate(2, -12 - i * 11); g.rotate(k * (1.05 - i * .05)); g.beginPath(); g.ellipse(0, -24 + i, 4.6, 24 - i * 1.2, 0, 0, 7); g.fill(); g.restore(); } g.restore(); }; for (let i = 0; i < 26; i++) { rama(azar(w), azar(h), azar(.7, 1.35), azar(-1, 1), ['#8b90a8', '#a4a9bd', '#777d98', '#b9bccb'][azar(4) | 0]); } })); },
  lunares() { return textura(lienzo(256, 256, (g, w, h) => { g.fillStyle = '#f3f0e2'; g.fillRect(0, 0, w, h); g.fillStyle = '#6b6a2c'; for (let i = 0; i < 5; i++)for (let j = 0; j < 5; j++) { g.beginPath(); g.ellipse(26 + i * 51 + (j % 2) * 24, 26 + j * 51, azar(11, 15), azar(10, 15), azar(3), 0, 7); g.fill(); } })); },
  carretera() { // cuadro de carretera, dibujo propio
    return textura(lienzo(768, 512, (g, w, h) => {
      let gr = g.createLinearGradient(0, 0, 0, h * .5); gr.addColorStop(0, '#1e4f96'); gr.addColorStop(.6, '#7fa6cd'); gr.addColorStop(1, '#efd9bf'); g.fillStyle = gr; g.fillRect(0, 0, w, h * .52);
      g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(azar(w), azar(20, 170), azar(60, 190), azar(3, 11), -.04, 0, 7); g.fill(); }
      const sierra = (y, a, c, f) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h * .55); for (let x = 0; x <= w; x += 12) g.lineTo(x, y - Math.abs(Math.sin(x * .011 + f) * a) - Math.sin(x * .05 + f) * a * .18); g.lineTo(w, h * .55); g.fill(); };
      sierra(h * .5, 52, '#7a86a8', 1); sierra(h * .52, 34, '#4d4a58', 3.1);
      g.fillStyle = '#7b5a3c'; g.fillRect(0, h * .51, w, h); gr = g.createLinearGradient(0, h * .5, 0, h); gr.addColorStop(0, '#57545a'); gr.addColorStop(1, '#262428'); g.fillStyle = gr; g.beginPath(); g.moveTo(w * .485, h * .51); g.lineTo(w * .515, h * .51); g.lineTo(w * 1.12, h); g.lineTo(-w * .12, h); g.fill();
      g.fillStyle = '#e8a21c'; for (const [a, b] of [[.7, 1], [.6, .65], [.555, .575], [.53, .54]]) { const p = v => (v - .51) / .49; g.beginPath(); g.moveTo(w * .5 - 14 * p(a), h * a); g.lineTo(w * .5 + 14 * p(a), h * a); g.lineTo(w * .5 + 15 * p(b), h * b); g.lineTo(w * .5 - 15 * p(b), h * b); g.fill(); }
      g.strokeStyle = 'rgba(240,235,225,.7)'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * (.5 + s * .014), h * .51); g.lineTo(w * (.5 + s * .56), h); g.stroke(); }
    }), false);
  },
  alfombra() { // 2,9 x 2,35 m
    const k = matchMedia('(pointer:coarse)').matches ? 1.38 : 2; return textura(lienzo(1480 * k | 0, 1200 * k | 0, (g, w, h) => { g.scale(k, k); w = 1480; h = 1200;
      const crema = '#d9d3c6', gris = '#8d8c8c', azul = '#3c5674', noche = '#6d6f77', teja = '#b2654c', rosa = '#c99a92', aguam = '#7d9fa6';
      g.fillStyle = noche; g.fillRect(0, 0, w, h); g.fillStyle = crema; g.fillRect(16, 16, w - 32, h - 32);
      const flor = (x, y, r, a, b, n = 8) => { for (const [k, c] of [[1, a], [.68, crema], [.46, b]]) { g.fillStyle = c; for (let i = 0; i < n; i++) { const t = i / n * 6.283; g.beginPath(); g.ellipse(x + Math.cos(t) * r * k * .6, y + Math.sin(t) * r * k * .6, r * k * .42, r * k * .24, t, 0, 7); g.fill(); } } g.fillStyle = a; g.beginPath(); g.arc(x, y, r * .2, 0, 7); g.fill(); };
      const tallo = (x0, y0, x1, y1, c, k = 1) => { g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = (y1 - y0) * .35 * k, dy = -(x1 - x0) * .35 * k; g.moveTo(x0, y0); g.quadraticCurveTo(mx + dx, my + dy, x1, y1); g.stroke(); for (let i = 1; i < 4; i++) { const t = i / 4; const px = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * (mx + dx) + t * t * x1, py = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * (my + dy) + t * t * y1; g.fillStyle = [teja, aguam, rosa, azul][azar(4) | 0]; g.beginPath(); g.ellipse(px, py, 13, 6, azar(3), 0, 7); g.fill(); } };
      const borde = (m, paso, r) => { const nx = Math.round((w - 2 * m) / paso), ny = Math.round((h - 2 * m) / paso); const pts = []; for (let i = 0; i < nx; i++) pts.push([m + i * (w - 2 * m) / nx, m]); for (let i = 0; i < ny; i++) pts.push([w - m, m + i * (h - 2 * m) / ny]); for (let i = 0; i < nx; i++) pts.push([w - m - i * (w - 2 * m) / nx, h - m]); for (let i = 0; i < ny; i++) pts.push([m, h - m - i * (h - 2 * m) / ny]); pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; tallo(p[0], p[1], q[0], q[1], i % 2 ? azul : gris, i % 2 ? 1 : -1); }); pts.forEach((p, i) => flor(p[0], p[1], r, i % 2 ? teja : azul, i % 2 ? rosa : aguam)); };
      borde(104, 86, 27); borde(48, 46, 10); borde(158, 46, 10);
      for (const m of [26, 70, 138, 176]) { g.strokeStyle = azul; g.lineWidth = 3.4; g.strokeRect(m, m, w - 2 * m, h - 2 * m); }
      g.fillStyle = gris; g.fillRect(190, 190, w - 380, h - 380);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${azar() > .5 ? '217,211,198' : '80,82,90'},.35)`; g.fillRect(azar(190, w - 230), azar(190, h - 200), azar(8, 44), 4); }
      const cx = w / 2, cy = h / 2; const lob = (rx, ry, c, n = 16, k = .07) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 240; i++) { const t = i / 240 * 6.283, r = 1 + k * Math.cos(t * n) - (Math.abs(Math.sin(t)) ** 8) * .02; g.lineTo(cx + Math.cos(t) * rx * r, cy + Math.sin(t) * ry * r); } g.fill(); };
      for (const [x, y] of [[250, 250], [w - 250, 250], [250, h - 250], [w - 250, h - 250]]) { flor(x + (x < cx ? 40 : -40), y + (y < cy ? 40 : -40), 78, rosa, azul, 10); flor(x + (x < cx ? 170 : -170), y, 44, teja, aguam); flor(x, y + (y < cy ? 160 : -160), 44, azul, rosa); }
      for (let i = 0; i < 46; i++) { const x = azar(230, w - 230), y = azar(230, h - 230); flor(x, y, azar(13, 24), [azul, rosa, teja, aguam][azar(4) | 0], crema, 6); if (i % 2) tallo(x, y, x + azar(-110, 110), y + azar(-90, 90), [azul, aguam, noche][azar(3) | 0], azar(-1, 1)); } lob(430, 352, azul); lob(422, 345, crema); lob(300, 236, aguam, 12, .08); lob(292, 229, crema, 12, .08);
      for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283; tallo(cx + Math.cos(t) * 90, cy + Math.sin(t) * 72, cx + Math.cos(t + .3) * 370, cy + Math.sin(t + .3) * 296, i % 2 ? azul : aguam, i % 2 ? 1 : -1); for (let k = 0; k < 5; k++) flor(cx + Math.cos(t + k * .1) * (130 + k * 52), cy + Math.sin(t + k * .1) * (104 + k * 42), 11, [teja, azul, rosa, aguam][(i + k) % 4], crema, 6); flor(cx + Math.cos(t) * 350, cy + Math.sin(t) * 282, 24, i % 2 ? teja : rosa, azul); flor(cx + Math.cos(t + .26) * 195, cy + Math.sin(t + .26) * 156, 24, i % 2 ? azul : teja, aguam); }
      flor(cx, cy, 70, rosa, azul, 12); flor(cx, cy, 38, azul, crema, 10); flor(330, cy, 58, azul, rosa); flor(w - 330, cy, 58, azul, rosa);
      for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(${azar() > .4 ? '205,201,193' : '96,96,102'},${azar(.05, .3)})`; g.fillRect(0, y, w, 1.6); } for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${azar() > .42 ? '208,203,194' : '104,104,110'},${azar(.12, .5)})`; g.fillRect(azar(w), azar(h), azar(3, 26), 2.4); }
      for (let i = 0; i < 26; i++) { const x = azar(w), y = azar(h), r = azar(50, 170); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(200,196,188,.34)'); gr.addColorStop(1, 'rgba(200,196,188,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    }), false);
  },
  brillo(c0 = 'rgba(255,255,255,1)', c1 = 'rgba(255,255,255,0)') { return textura(lienzo(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, c0); r.addColorStop(.25, c0.replace(/,1\)$/, ',.45)')); r.addColorStop(1, c1); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), false); },
  flores() { return textura(lienzo(512, 384, (g, w, h) => { g.fillStyle = '#8f5f46'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${azar() > .5 ? '205,160,130' : '86,48,32'},${azar(.05, .28)})`; g.lineWidth = azar(1, 6); const y = azar(h); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + azar(-14, 14), w * .6, y + azar(-14, 14), w, y + azar(-8, 8)); g.stroke(); } const f = (x, y, r) => { g.fillStyle = '#56703a'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(x + azar(-34, 34), y + azar(-24, 24), 20, 8, azar(3), 0, 7); g.fill(); } g.fillStyle = '#eef1f8'; for (let i = 0; i < 5; i++) { const t = i / 5 * 6.283 + .3; g.beginPath(); g.ellipse(x + Math.cos(t) * r * .6, y + Math.sin(t) * r * .6, r * .5, r * .4, t, 0, 7); g.fill(); } g.fillStyle = '#e5b53a'; g.beginPath(); g.arc(x, y, r * .24, 0, 7); g.fill(); }; f(120, 90, 34); f(180, 140, 30); f(250, 150, 32); f(320, 122, 30); f(90, 150, 22); }), false); },
};

/* Constructor: junta piezas por material para dibujar todo en pocas llamadas. */
class Obra {
  constructor(mats) { this.mats = mats; this.l = {}; }
  add(mat, geo, color = 0xffffff, { veta = 'x', uv = true, esc = 1 } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position; if (!g.attributes.normal) g.computeVertexNormals(); const n = g.attributes.normal, u0 = g.attributes.uv;
    const L = this.l[mat] || (this.l[mat] = { p: [], n: [], c: [], u: [] }), c = new THREE.Color(color);
    for (let i = 0; i < p.count; i += 3) {
      let nx = 0, ny = 0, nz = 0; for (let k = 0; k < 3; k++) { nx += Math.abs(n.getX(i + k)); ny += Math.abs(n.getY(i + k)); nz += Math.abs(n.getZ(i + k)); }
      const eje = ny >= nx && ny >= nz ? 1 : nx >= nz ? 0 : 2;
      for (let k = 0; k < 3; k++) {
        const x = p.getX(i + k), y = p.getY(i + k), z = p.getZ(i + k); L.p.push(x, y, z); L.n.push(n.getX(i + k), n.getY(i + k), n.getZ(i + k)); L.c.push(c.r, c.g, c.b);
        if (!uv && u0) L.u.push(u0.getX(i + k), u0.getY(i + k));
        else { let a, b; if (eje === 1) [a, b] = [x, z]; else if (eje === 0) [a, b] = [z, y]; else[a, b] = [x, y]; if ((veta === 'y' && eje !== 1) || (veta === 'z' && eje === 1)) [a, b] = [b, a]; L.u.push(a / U / esc, b / U / esc); }
      }
    }
    return this;
  }
  caja(mat, x0, y0, z0, x1, y1, z1, color, o = {}) {
    const g = new THREE.BoxGeometry((x1 - x0) * U, (z1 - z0) * U, (y1 - y0) * U); g.translate((x0 + x1) / 2 * U, (z0 + z1) / 2 * U, (y0 + y1) / 2 * U);
    if (!o.veta) { const a = x1 - x0, b = y1 - y0, c = z1 - z0; o = { ...o, veta: c > a && c > b ? 'y' : b > a ? 'z' : 'x' }; }
    return this.add(mat, g, color, o);
  }
  prisma(mat, pts, z0, z1, color, o) { // polígono en planta extruido
    let s = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; }); if (s < 0) pts = [...pts].reverse();
    const v = [], t = (a, b, c) => v.push(...a, ...b, ...c), P = (p, z) => [p[0] * U, z * U, p[1] * U];
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; t(P(p, z0), P(p, z1), P(q, z1)); t(P(p, z0), P(q, z1), P(q, z0)); });
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(...p)), [])) { t(P(pts[a], z1), P(pts[c], z1), P(pts[b], z1)); t(P(pts[a], z0), P(pts[b], z0), P(pts[c], z0)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return this.add(mat, g, color, o);
  }
  malla(sombra = true) { const G = new THREE.Group(); for (const k in this.l) { const L = this.l[k], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(L.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(L.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(L.u, 2)); const m = new THREE.Mesh(g, this.mats[k]); m.castShadow = sombra && !this.mats[k].transparent; m.receiveShadow = true; G.add(m); } return G; }
}
/* Caja redondeada y mullida, para sofás y cojines (centro y medidas en metros) */
const blando = (cx, cy, cz, sx, sy, sz, r = .05, bulto = 0) => {
  const g = new THREE.BoxGeometry(1, 1, 1, 8, 6, 8), p = g.attributes.position, n = g.attributes.normal, h = [sx / 2, sz / 2, sy / 2];
  r = Math.min(r, ...h.map(v => v * .98)); const seg = [8, 6, 8];
  const mapa = (t, k) => { const i = Math.round((t + .5) * seg[k]), m = seg[k], s = i < m / 2 ? -1 : 1, d = i < m / 2 ? i : m - i; if (d === 0) return s * h[k]; if (d === 1) return s * (h[k] - r * .3); if (d === 2) return s * (h[k] - r); return (i - m / 2) / (m / 2 - 2) * (h[k] - r) * (m / 2 - 2 ? 1 : 0); };
  for (let i = 0; i < p.count; i++) { const v = [mapa(p.getX(i), 0), mapa(p.getY(i), 1), mapa(p.getZ(i), 2)]; const q = v.map((a, k) => Math.max(-(h[k] - r), Math.min(h[k] - r, a))), d = v.map((a, k) => a - q[k]), l = Math.hypot(...d) || 1; const f = bulto * (1 - (v[0] / h[0]) ** 2) * (1 - (v[2] / h[2]) ** 2) * (v[1] > 0 ? 1 : 0); p.setXYZ(i, (q[0] + d[0] / l * r + cx) * U, (q[1] + d[1] / l * r + cz + f) * U, (q[2] + d[2] / l * r + cy) * U); n.setXYZ(i, d[0] / l, d[1] / l, d[2] / l); }
  g.computeVertexNormals(); return g;
};
const cojin = (l, g0) => { const n = 12, g = new THREE.BoxGeometry(1, 1, 1, n, 2, n), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, z = p.getZ(i) * 2, y = p.getY(i) * 2; const e = Math.sqrt(Math.max(0, (1 - x ** 4) * (1 - z ** 4))), pin = 1 - .09 * (1 - Math.abs(x * z)) * (x * x + z * z) / 2; p.setXYZ(i, x * l / 2 * pin * U, y * g0 / 2 * (e * .92 + .05) * U, z * l / 2 * pin * U); } g.computeVertexNormals(); return g; };
const cil = (cx, cy, z0, z1, r0, r1 = r0, seg = 16, ab = false) => { const g = new THREE.CylinderGeometry(r1 * U, r0 * U, (z1 - z0) * U, seg, 1, ab); g.translate(cx * U, (z0 + z1) / 2 * U, cy * U); return g; };
const bola = (cx, cy, cz, r, s = 14) => { const g = new THREE.SphereGeometry(r * U, s, Math.ceil(s * .7)); g.translate(cx * U, cz * U, cy * U); return g; };
const barra = (a, b, r, seg = 8) => { const A = new THREE.Vector3(a[0], a[2], a[1]).multiplyScalar(U), B = new THREE.Vector3(b[0], b[2], b[1]).multiplyScalar(U), d = B.clone().sub(A); const g = new THREE.CylinderGeometry(r * U, r * U, d.length(), seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); g.translate(...A.add(B).multiplyScalar(.5).toArray()); return g; };
const tubo = (pts, r, seg = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0] * U, p[2] * U, p[1] * U))), seg, r * U, 5);
const poner = (g, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1 }) => { g.scale(s, s, s); g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'))); g.translate(x * U, z * U, y * U); return g; };
const lamina = (w, h) => new THREE.PlaneGeometry(w * U, h * U);

/* Los coches, los F1 y los drones están aparcados por el salón: se coge uno, se elige sitio y a correr. */
const GARAJE = (() => {
  const $ = i => document.getElementById(i), J = () => window.JUEGO, V = new THREE.Vector3(); let sitios = [], cual = null, vuelta = null;
  /* mueble, y dónde encima de él: x, y, altura (metros), rumbo */
  const PLAZAS = { coche: ['mesita', i => [2.68 + (i % 3) * .17, 2.52 + (i / 3 | 0) * .19, .594, -1.2]], f1: ['tele', i => [2.72 + i * .225, .43, .424, .35]], dron: ['comedor', i => [.80 + (i % 2) * .24, 2.14 + (i / 2 | 0) * .17, .752, .7 + i]] };
  const lista = t => t === 'coche' ? J().coches : t === 'f1' ? J().bolidos : J().drones;
  const donde = (t, i) => { const m = J().C.muebles.find(q => q.id === PLAZAS[t][0]), [x, y, z, h] = PLAZAS[t][1](i); m.in.updateWorldMatrix(true, false); const giro = m.in.getWorldQuaternion(new THREE.Quaternion()), e = new THREE.Euler().setFromQuaternion(giro, 'YXZ').y, p = m.in.localToWorld(V.set(x * 10, z * 10, y * 10)); return m.oculto ? { x: 14 + i * 1.6, y: { coche: 24, f1: 22, dron: 20 }[t], z: 0, h: 0 } : { x: p.x, y: p.z, z: p.y, h: h - e }; };
  const aparca = () => { sitios = []; for (const t of ['coche', 'f1', 'dron']) lista(t).forEach((c, i) => { const p = donde(t, i), m = c.m; sitios.push({ t, i, c, ...p }); m.G.position.set(p.x, p.z + (t === 'dron' ? .1 : 0), p.y); m.G.rotation.set(0, -p.h, 0); m.G.visible = true; if (m.haz) m.haz.visible = false; if (m.fuego) m.fuego.visible = false; if (m.cuerpo) m.cuerpo.rotation.x = 0; c.s.visible = true; c.s.position.set(p.x, p.z + .03, p.y); c.s.rotation.set(-Math.PI / 2, 0, -p.h); c.s.material.opacity = .9; }); };
  const nombre = s => s.t === 'dron' ? 'el dron ' + s.c.d.n : s.t === 'f1' ? 'el F1 de ' + s.c.d.n : 'el ' + s.c.d.n;
  const puntos = () => { const L = []; for (const [t, n] of [['coche', 6], ['f1', 6], ['dron', 4]]) for (let i = 0; i < n; i++) { const q = () => sitios.find(s => s.t === t && s.i === i) || { x: 1e5, y: 1e5, z: 0 }; L.push({ n: () => 'Coger ' + nombre(q()), get x() { return q().x; }, get y() { return q().y; }, get z() { return q().z + .3; }, r: .75, l: 24, usa: () => ofrece(q()) }); } return L; };
  /* con el coche en la mano: ¿dónde? */
  const ofrece = s => { cual = s; J().son.cosa('plastico', .8, s.x, s.y); $('eleT').textContent = s.c.d.n; $('eleS').textContent = { coche: '¿Por dónde corres?', f1: '¿Qué hacemos con el F1?', dron: '¿Por dónde lo vuelas?' }[s.t]; $('eleL').replaceChildren(...Object.entries(J().CIRC).filter(([, c]) => c.tipo === s.t).map(([k, c]) => { const b = document.createElement('button'), n = document.createElement('b'), d = document.createElement('span'); n.textContent = c.n; d.textContent = c.sub; b.append(n, d); b.onclick = () => corre(k); return b; })); $('elige').classList.add('v'); try { if (document.pointerLockElement) document.exitPointerLock(); } catch { } PASEO.para(); };
  const cierra = () => { $('elige').classList.remove('v'); PASEO.vuelve(); };
  const corre = k => { $('elige').classList.remove('v'); const { x, y, h, v } = PASEO.pie; vuelta = { x, y, h, v }; J().corre(cual.t, cual.i, k); };
  addEventListener('keydown', e => { if ($('elige').classList.contains('v')) { e.stopPropagation(); if (e.code === 'Escape') { e.preventDefault(); cierra(); } } }, true);
  $('eleX').onclick = cierra;
  return { aparca, puntos, get sitios() { return sitios; }, get vuelta() { return vuelta; }, get eligiendo() { return $('elige').classList.contains('v'); } };
})();

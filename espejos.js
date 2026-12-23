/* Reflejos de cada habitación y espejos de verdad en los baños (con maniquí de madera, que para eso hay un espejo). */
const ESPEJOS = (() => {
  const U = 10, R2 = Math.SQRT1_2, V3 = THREE.Vector3, WING = ['vestibulo', 'cocina', 'bano1', 'bano2', 'tendedero'], LIBRES = ['distribuidor', 'dorm3'], tactil = matchMedia('(pointer:coarse)').matches;
  let K, cubo, camC, pm, cola = [], ahora = '', luzA = -1, pausa = 0; const hechos = {};
  const caja = s => { const g = WING.includes(s.id), c = g ? R2 : 1, n = g ? R2 : 0, q = s.pts.map(p => [(c * p[0] + n * p[1]) * U, (-n * p[0] + c * p[1]) * U]), X = q.map(p => p[0]), Z = q.map(p => p[1]); return { c, n, a: [Math.min(...X), 0, Math.min(...Z)], b: [Math.max(...X), PLANO.TECHO * U, Math.max(...Z)], o: [s.c[0] * U, 11.5, s.c[1] * U], libre: LIBRES.includes(s.id) }; };
  const cajas = {}; for (const s of PLANO.salas) cajas[s.id] = caja(s); cajas.salon.o = [25, 9.5, 21];
  /* foto en redondo de la habitación, para lo que brilla */
  function foto(id) {
    const { C, esc, R3, oculta, sol } = K, v = oculta.map(o => o.visible), t = [C.techo.visible, C.altos.visible], s = sol.castShadow, e = esc.environment; oculta.forEach(o => { o.visible = false; }); C.lamparas.forEach(l => { l.g.visible = true; }); C.techo.visible = C.altos.visible = true; esc.environment = null; sol.castShadow = false; const M = marcos.map(m => m.visible); marcos.forEach(m => { m.visible = false; }); mani.visible = false;
    camC.position.set(...cajas[id].o); camC.update(R3, esc); const r = pm.fromCubemap(cubo.texture); sol.castShadow = s; oculta.forEach((o, i) => { o.visible = v[i]; }); marcos.forEach((m, i) => { m.visible = M[i]; });[C.techo.visible, C.altos.visible] = t; esc.environment = e; return r;
  }
  const clave = (id, l) => id + l;
  function usa(id) {
    if (ahora === clave(id, luzA)) return; const k = clave(id, luzA); if (!hechos[k]) hechos[k] = foto(id); cola = cola.filter(x => x !== id); ahora = k; K.esc.environment = hechos[k].texture;
    const c = cajas[id], g = HORNO.g; g.cajaR.value.set(c.c, c.n); g.cajaC.value.set(...c.o); if (c.libre) { g.cajaA.value.set(1e6, 1e6, 1e6); } else { g.cajaA.value.set(...c.a); g.cajaB.value.set(...c.b); } g.refl.value = HORNO.REFL[luzA] * (id === 'salon' ? 1 : Math.max(.05, Math.min(1.6, HORNO.luzEn(...c.o, luzA) / HORNO.luzEn(...cajas.salon.o, luzA))));
  }
  const donde = cam => { const p = cam.position; if (p.y > 25 || p.y < 0) return 'salon'; const s = PLANO.salaEn(p.x / U, p.z / U); return s ? s.id : ahora.slice(0, -1) || 'salon'; };
  /* ---------- Espejos ---------- */
  const marcos = [], mani = new THREE.Group(), vc = new THREE.PerspectiveCamera(), mt = new THREE.Matrix4(); let rt = null, esq = null; vc.layers.enable(2);
  function hazEspejo(id, b, a, z, g) {
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { t: { value: null }, m: { value: mt } }, vertexShader: 'uniform mat4 m; varying vec4 u; void main() { u = m * vec4(position, 1.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D t; varying vec4 u; void main() { gl_FragColor = vec4(texture2DProj(t, u).rgb * vec3(.90, .93, .92), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', toneMapped: true }));
    m.position.set((-.145 + (b - a) * R2) * U, z * U, (3.675 + (a + b) * R2) * U); m.rotation.y = Math.PI * .75; m.visible = false; m.userData = { sala: id, horno: 'espejo' }; m.updateMatrixWorld(true); K.esc.add(m); marcos.push(m);
  }
  const N = new V3(), Pm = new V3(), Pc = new V3(), w = new V3(), pl = new THREE.Plane(), cl = new THREE.Vector4(), qv = new THREE.Vector4(), Rm = new THREE.Matrix4(), hacia = new V3();
  function refleja(m, cam) {
    Pm.setFromMatrixPosition(m.matrixWorld); Pc.setFromMatrixPosition(cam.matrixWorld); Rm.extractRotation(m.matrixWorld); N.set(0, 0, 1).applyMatrix4(Rm); w.subVectors(Pm, Pc); if (w.dot(N) > 0) return false; w.reflect(N).negate().add(Pm);
    Rm.extractRotation(cam.matrixWorld); hacia.set(0, 0, -1).applyMatrix4(Rm).add(Pc); const d = new V3().subVectors(Pm, hacia).reflect(N).negate().add(Pm); vc.position.copy(w); vc.up.set(0, 1, 0).applyMatrix4(Rm).reflect(N); vc.lookAt(d); vc.far = cam.far; vc.updateMatrixWorld(); vc.projectionMatrix.copy(cam.projectionMatrix);
    mt.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse).multiply(m.matrixWorld);
    pl.setFromNormalAndCoplanarPoint(N, Pm).applyMatrix4(vc.matrixWorldInverse); cl.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const P = vc.projectionMatrix.elements; qv.set((Math.sign(cl.x) + P[8]) / P[0], (Math.sign(cl.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); cl.multiplyScalar(2 / cl.dot(qv)); P[2] = cl.x; P[6] = cl.y; P[10] = cl.z + 1 - .003; P[14] = cl.w; vc.projectionMatrixInverse.copy(vc.projectionMatrix).invert();
    const R3 = K.R3, t = R3.getDrawingBufferSize(new THREE.Vector2()), k = Math.min(1, (tactil ? 720 : 1280) / Math.max(t.x, t.y)), W = Math.max(2, t.x * k | 0), H = Math.max(2, t.y * k | 0); if (!rt || rt.width !== W || rt.height !== H) { rt && rt.dispose(); rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: tactil ? 0 : 4 }); }
    const s = R3.shadowMap.autoUpdate, a0 = R3.getRenderTarget(); R3.shadowMap.autoUpdate = false; marcos.forEach(q => { q.visible = false; }); mani.visible = !!PASEO.activo(); R3.setRenderTarget(rt); R3.render(K.esc, vc); R3.setRenderTarget(a0); mani.visible = false; R3.shadowMap.autoUpdate = s; m.material.uniforms.t.value = rt.texture; return true;
  }
  /* maniquí articulado: solo se ve en los espejos */
  function monta() {
    const m = new THREE.MeshStandardMaterial({ color: 0xd2a26a, roughness: .5, envMapIntensity: .5 }), o = new THREE.MeshStandardMaterial({ color: 0x8a5a30, roughness: .5, envMapIntensity: .4 });
    const pon = (p, g, x, y, z, sx = 1, sy = 1, sz = 1, mt_ = m) => { const q = new THREE.Mesh(g, mt_); q.position.set(x, y, z); q.scale.set(sx, sy, sz); p.add(q); return q; }, bo = new THREE.SphereGeometry(1, 28, 20), nudo = (p, x, y, z, r) => pon(p, bo, x, y, z, r, r, r, o), hueso = (p, l, r0, r1) => pon(p, new THREE.LatheGeometry([[0, 0], [r1 * .8, .05], [r1, l * .16], [(r0 + r1) / 2 * .98, l * .5], [r0, l * .84], [r0 * .8, l - .05], [0, l]].map(q => new THREE.Vector2(q[0], q[1])), 22), 0, -l, 0);
    const T = new THREE.Group(); mani.add(T); pon(T, bo, 0, 9.55, 0, 1.0, 1.05, 1.32); nudo(T, 0, 10.7, 0, .82); pon(T, bo, 0, 12.55, 0, 1.08, 2.0, 1.66); pon(T, bo, 0, 13.6, 0, .72, .62, 2.0); nudo(T, 0, 14.4, 0, .5); const ca = new THREE.Group(); ca.position.set(0, 14.7, 0); T.add(ca); pon(ca, bo, .08, 1.35, 0, .88, 1.28, .80);
    const miembro = (x, y, z, a, r, b, r2, pie) => { const g = new THREE.Group(); g.position.set(x, y, z); T.add(g); nudo(g, 0, 0, 0, r * 1.12); hueso(g, a, r, r * .78); const k = new THREE.Group(); k.position.y = -a; g.add(k); nudo(k, 0, 0, 0, r * .88); hueso(k, b, r * .76, r2); const f = new THREE.Group(); f.position.y = -b; k.add(f); nudo(f, 0, 0, 0, r2 * 1.02); if (pie) pon(f, bo, .72, -.42, 0, 1.28, .36, .48); else pon(f, bo, .05, -.75, 0, .22, .78, .40); return { g, k, f }; };
    const bz = [-1, 1].map(s => miembro(0, 13.7, s * 2.2, 2.9, .52, 2.6, .34)), pi = [-1, 1].map(s => miembro(0, 9.0, s * .80, 4.2, .72, 3.9, .44, 1)); mani.traverse(q => q.layers.set(2)); mani.visible = false; K.esc.add(mani);
    esq = { T, ca, bz, pi, h: 0 };
  }
  function pose(dt) {
    const p = PASEO.pie, e = PASEO.andares, d = Math.sin(e.paso * Math.PI) * e.bal, ag = Math.max(0, Math.min(1, (16.2 - (e.ojo - p.z)) / 9)); esq.h += Math.atan2(Math.sin(p.h - esq.h), Math.cos(p.h - esq.h)) * (1 - Math.exp(-dt * 9)); mani.position.set(p.x - Math.cos(esq.h) * .9, p.z, p.y - Math.sin(esq.h) * .9); mani.rotation.y = -esq.h; esq.T.position.y = -ag * 4.6; esq.ca.rotation.set(0, -(Math.atan2(Math.sin(p.h - esq.h), Math.cos(p.h - esq.h))), p.v * .8);
    [-1, 1].forEach((s, i) => { const q = esq.pi[i], u = s * d; q.g.rotation.z = u * .62 + ag * 1.25; q.k.rotation.z = -Math.max(0, -u) * .8 - ag * 2.3 - .04; q.f.rotation.z = ag * 1.05; const b = esq.bz[i]; b.g.rotation.z = -u * .55 + .04; b.g.rotation.x = -s * .13; b.k.rotation.z = .22 + Math.abs(u) * .3; }); if (PASEO.mano) { esq.bz[1].g.rotation.z = 1.05; esq.bz[1].k.rotation.z = .55; }
  }
  return {
    iniciar(k) {
      K = k; const L = tactil ? 128 : 256; cubo = new THREE.WebGLCubeRenderTarget(L, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); camC = new THREE.CubeCamera(.6, 700, cubo); pm = new THREE.PMREMGenerator(K.R3); monta();
      const e = new THREE.CircleGeometry(3.3, 64); e.scale(1, 1.12, 1); hazEspejo('bano1', 2.40, 4.5535, 1.55, e); hazEspejo('bano2', 1.91, 2.7175, 1.55, new THREE.PlaneGeometry(6.2, 6.6));
    },
    luz(l) { luzA = l; for (const k in hechos) if (!k.startsWith('salon') && +k.slice(-1) !== l) { hechos[k].dispose(); delete hechos[k]; } cola = PLANO.salas.map(s => s.id).filter(i => i !== 'salon' && !hechos[clave(i, l)]); pausa = 1.2; ahora = ''; usa('salon'); },
    /* antes de pintar: cambia de reflejos al cambiar de habitación y pinta el espejo que se tenga delante */
    antes(cam, dt, menu) {
      if (menu && cola.length && (pausa -= dt) < 0) { pausa = .35; const id = cola.shift(); hechos[clave(id, luzA)] ||= foto(id); }
      const id = donde(cam); usa(id); const and = PASEO.activo(); if (and) pose(dt); let v = null; for (const m of marcos) m.visible = false; if (and) for (const m of marcos) if (m.userData.sala === id) { cam.updateMatrixWorld(); if (refleja(m, cam)) v = m; } if (v) v.visible = true;
    },
    marcos, mani, get ahora() { return ahora; },
  };
})();

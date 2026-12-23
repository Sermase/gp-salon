/* Carreras con más gente: cada uno mueve su coche y lo cuenta a la sala; el anfitrión da la salida. */
const RED = (() => {
  /* Dos caminos a la vez: la sala con nombre y la general, donde cada cual dice en qué código está. Basta con que funcione uno. */
  let lobby = null, sala = null, codigo = '', yo = {}, pares = new Map(), al = () => { }, vis = 0, nSuc = 0, ult = 0, ultG = 0, desde = 0, fallo = '', con = false, pide = null, bajas = [];
  const MIO = Math.random().toString(36).slice(2, 8), espera = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(undefined), ms))]);
  const POR = { not_granted: 'Este dispositivo no puede entrar en salas. Claude no te deja entrar en las salas de esta página. No basta con tener la sesión abierta: quien te ha pasado el enlace tiene que invitarte. Jugar en solitario sí funciona.', revoked: 'Se ha cortado el acceso a las salas. Recarga la página.', upstream_error: 'La conexión ha fallado. Prueba otra vez.' }, falla = e => { fallo = POR[e && e.code] || `La conexión ha fallado (${e && e.code || 'sin código'}). Recarga la página.`; al(); };
  const lee = (s, abierta, n) => { if (!s) return; for (const p of s.peers()) { const d = p.presence; if (!d || typeof d !== 'object' || typeof d.id !== 'string' || d.id === MIO) continue; if (abierta && d.sala !== codigo) continue; const q = limpia(d), v = n.get(q.id); if (!v || (q.n || 0) >= (v.n || 0)) n.set(q.id, q); if (!abierta) n.get(q.id).cerca = 1; } };
  const junta = () => { const n = new Map(); if (codigo) { lee(lobby, true, n); lee(sala, false, n); } pares = n; al(); };
  /* al canal general solo van las posiciones si hay alguien a quien no se ve por la sala */
  const manda = (d, coche) => { if (sala) sala.presence(d).catch(() => { }); if (lobby && (!coche || [...pares.values()].some(p => !p.cerca) || performance.now() - ultG > 1000)) { ultG = performance.now(); lobby.presence({ ...yo, sala: codigo || null }).catch(() => { }); } };
  const oye = s => { bajas.push(s.onPeers(junta, falla)); };
  const api = {
    get dentro() { return !!codigo; }, get codigo() { return codigo; }, get pares() { return pares; }, get fallo() { return fallo; }, get conectado() { return con; }, get solo() { return codigo && !pares.size ? (performance.now() - desde) / 1000 : 0; },
    cambia(f) { al = f; },
    /* salas abiertas ahora mismo, de cualquiera: [clave, nombre de quien la abrió, cuánta gente, circuito] */
    get salas() { const o = new Map(); if (lobby) for (const p of lobby.peers()) { const d = p.presence; if (!d || d.id === MIO || typeof d.id !== 'string' || typeof d.sala !== 'string' || !/^[A-Z]{4}$/.test(d.sala)) continue; const v = o.get(d.sala) || { t: Infinity, n: 0 }, t = num(d.t0, 0, 1e15) || 0; v.n++; if (t < v.t) Object.assign(v, { t, nom: typeof d.nom === 'string' && d.nom.trim() ? d.nom.slice(0, 16) : 'alguien', cir: String(d.cir).slice(0, 12) }); o.set(d.sala, v); } return [...o].map(([c, v]) => [c, v.nom, v.n, v.cir]).sort((a, b) => a[0] < b[0] ? -1 : 1).slice(0, 12); },
    conecta() { return pide = pide || (async () => { let r = null; try { r = window.CANAL_LIBRE ? await CANAL_LIBRE() : window.claude && claude.use ? await claude.use('room') : null; } catch { } if (!r) { pide = null; return false; } lobby = r; try { r.onConnection(c => { con = c; al(); }, falla); } catch { } r.onPeers(junta, falla); return true; })(); },
    async entrar(cod, datos) {
      await api.salir(); fallo = ''; const ok = await espera(api.conecta(), 20000); if (!ok) return ok === undefined ? 'La conexión no responde. Recarga la página y prueba otra vez.' : POR.not_granted;
      codigo = cod; desde = performance.now(); yo = { id: MIO, t0: Date.now(), ...datos, n: ++vis }; manda(yo);
      try { const s = await espera(lobby.join('gp-' + cod.toLowerCase()), 12000); if (s && codigo === cod) { sala = s; oye(s); manda(yo); } else if (s) s.leave().catch(() => { }); } catch (e) { console.warn('sala', e && e.code); if (e && e.code === 'not_granted') { codigo = ''; return POR.not_granted; } }
      junta(); return '';
    },
    async salir() { const s = sala; sala = null; for (const f of bajas) f(); bajas = []; if (codigo && lobby) lobby.presence({ sala: null, sal: null }).catch(() => { }); codigo = ''; pares = new Map(); if (s) { try { await espera(s.leave(), 2000); } catch { } } },
    pon(d) { Object.assign(yo, d, { n: ++vis }); if (codigo) manda({ ...d, n: vis }); },
    /* estado del coche, unas 15 veces por segundo */
    coche(c, t) { if (!codigo || t - ult < .066 && t >= ult) return; ult = t; const d = { x: +c.x.toFixed(2), y: +c.y.toFixed(2), z: +c.z.toFixed(2), h: +c.h.toFixed(3), vx: +c.vx.toFixed(2), vy: +c.vy.toFixed(2), g: +(c.giro || 0).toFixed(2), to: +(c.total || 0).toFixed(1), vu: c.vuelta || 0, me: +(c.meta || 0).toFixed(2), tu: c.turbo > 0 ? 1 : 0, tr: c.trompo > 0 ? 1 : 0, es: c.escudo > 0 ? 1 : 0, n: ++vis }; Object.assign(yo, d); manda(d, true); },
    suceso(o) { if (codigo) api.pon({ su: [++nSuc, o] }); },
  };
  const num = (v, a, b) => typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, v)) : undefined, limpia = d => ({ id: d.id.slice(0, 12), t0: num(d.t0, 0, 1e15), nom: typeof d.nom === 'string' ? d.nom.slice(0, 16) : 'Invitado', car: num(d.car, 0, 5) | 0, bol: num(d.bol, 0, 5) | 0, x: num(d.x, -120, 60), y: num(d.y, -20, 140), z: num(d.z, -2, 30), h: num(d.h, -1e4, 1e4), vx: num(d.vx, -40, 40), vy: num(d.vy, -40, 40), g: num(d.g, -1, 1), to: num(d.to, -100, 1e6), vu: num(d.vu, 0, 99), me: num(d.me, 0, 1e5), tu: d.tu ? 1 : 0, tr: d.tr ? 1 : 0, es: d.es ? 1 : 0, n: num(d.n, 0, 1e12), su: Array.isArray(d.su) ? [num(d.su[0], 0, 1e9), String(d.su[1]).slice(0, 10)] : null, sal: Array.isArray(d.sal) ? [num(d.sal[0], 0, 1e15), String(d.sal[1]).slice(0, 12)] : null, listo: d.listo ? 1 : 0 });
  return api;
})();

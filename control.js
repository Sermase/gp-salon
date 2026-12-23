/* Mandos: pantalla horizontal (girando la página si hace falta), pantalla completa e inclinación del móvil. */
const CTRL = (() => {
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), RAD = Math.PI / 180, tactil = matchMedia('(pointer:coarse)').matches;
  const P = { forma: null, sens: 1, ayuda: 2, apaisado: true, raton: 0, mira: 1, inv: 0 }; try { Object.assign(P, JSON.parse(localStorage.getItem('gpsalon_mandos') || '{}')); } catch { } if (!P.calma) { P.calma = 1; P.ayuda = 2; }
  const guardar = () => { try { localStorage.setItem('gpsalon_mandos', JSON.stringify(P)); } catch { } };
  const S = { tactil, P, guardar, roll: 0, cab: 0, r0: 0, c0: 40 * RAD, ultimo: 0, eje: 0, vert: 0, oye: false };
  S.gira = () => document.body.classList.contains('gira');
  S.ancho = () => S.gira() ? innerHeight : innerWidth; S.alto = () => S.gira() ? innerWidth : innerHeight;
  S.punto = e => S.gira() ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
  S.encajar = jugando => { const g = tactil && jugando && P.apaisado && innerHeight > innerWidth; document.body.classList.toggle('gira', g); document.body.classList.toggle('baja', S.alto() < 500); return g; };
  /* Vector "arriba" del mundo visto desde el móvil, pasado a los ejes de lo que se ve en pantalla */
  S.leer = (beta, gamma, angulo) => { const b = beta * RAD, g = gamma * RAD, ux = -Math.cos(b) * Math.sin(g), uy = Math.sin(b), uz = Math.cos(b) * Math.cos(g), a = angulo * RAD, sx = Math.sin(a), cx = Math.cos(a); return { roll: -Math.asin(lim(ux * cx - uy * sx, -1, 1)), cab: Math.atan2(uz, ux * sx + uy * cx) }; };
  const angulo = () => ((screen.orientation && typeof screen.orientation.angle === 'number' ? screen.orientation.angle : +window.orientation || 0) + (S.gira() ? 90 : 0));
  const oir = e => { if (e.beta === null || e.gamma === null) return; const v = S.leer(e.beta, e.gamma, angulo()), n = performance.now(), k = S.ultimo ? 1 - Math.exp(-Math.min(.1, (n - S.ultimo) / 1000) * 22) : 1; S.roll += (v.roll - S.roll) * k; let d = v.cab - S.cab; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; S.cab += d * k; S.ultimo = n; const tope = [36, 27, 19][P.sens] * RAD, curva = (x, z) => { x = Math.max(0, Math.abs(x) - z) * Math.sign(x) / (1 - z); return Math.sign(x) * Math.min(1, Math.abs(x)) ** 1.2; }; S.eje = curva((S.roll - S.r0) / tope, .05); S.vert = curva((S.c0 - S.cab) / (tope * .8), .08); };
  S.vivo = () => S.oye && performance.now() - S.ultimo < 900 && S.ultimo > 0;
  S.centrar = () => { S.r0 = lim(S.roll, -20 * RAD, 20 * RAD); S.c0 = S.cab; };
  S.escuchar = () => { if (!S.oye) { addEventListener('deviceorientation', oir); S.oye = true; } };
  S.inclinando = () => P.forma === 'inclinar' && S.vivo();
  const plazo = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms, null))]);
  /* Pide permiso desde un toque. Devuelve true si llegan lecturas del sensor. */
  S.pedir = async () => {
    if (!tactil || typeof DeviceOrientationEvent === 'undefined') return false; if (S.vivo()) return true;
    if (DeviceOrientationEvent.requestPermission) { try { if (await DeviceOrientationEvent.requestPermission() === 'granted') S.escuchar(); } catch { } }
    S.escuchar(); await new Promise(r => setTimeout(r, 350)); if (S.vivo()) return true;
    try { const p = window.claude && claude.use ? await plazo(claude.use('permissions'), 3000) : null; if (p) { const e = p.state ? await plazo(p.state('motion'), 1500) : null; if (e === 'unavailable' || e === 'denied') return false; if (e !== 'granted') await p.request(['motion']); if (DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } } catch { }
    for (let i = 0; i < 8 && !S.vivo(); i++) await new Promise(r => setTimeout(r, 120)); return S.vivo();
  };
  S.completa = () => { if (!tactil) return; const d = document.documentElement; try { const p = document.fullscreenElement ? Promise.resolve() : (d.requestFullscreen || d.webkitRequestFullscreen || (() => Promise.reject())).call(d, { navigationUI: 'hide' }); Promise.resolve(p).then(() => { if (P.apaisado && screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape'); }).catch(() => { }); } catch { } };
  S.soltar = () => { try { screen.orientation.unlock(); } catch { } if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); };
  if (P.forma === 'inclinar' && tactil) S.escuchar();
  return S;
})();
if (typeof module !== 'undefined') module.exports = CTRL;

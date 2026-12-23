/* Galería: collage de todas las fotos + visor a pantalla completa. */
(function () {
  var FOTOS = window.FOTOS || [];
  var ZIP = window.FOTOS_ZIP || {};
  var base = (document.currentScript && document.currentScript.src || '').replace(/js\/galeria\.js.*$/, '');
  var cont = document.getElementById('collage');
  if (!cont || !FOTOS.length) return;

  function tr(k) { var t = (window.I18N || {})[window.LANG] || (window.I18N || {}).es || {}; return t[k] || ''; }

  // ---------- textos que dependen del idioma ----------
  function textos() {
    var info = document.getElementById('zip-info');
    if (info) info.textContent = tr('gal_zip').replace('{n}', window.FOTOS.length).replace('{mb}', ZIP.mb || '…');
    var et = { 'visor-cerrar': 'gal_cerrar', 'visor-ant': 'gal_ant', 'visor-sig': 'gal_sig', 'visor-bajar': 'gal_una' };
    Object.keys(et).forEach(function (id) { var el = document.getElementById(id); if (el) { el.setAttribute('aria-label', tr(et[id])); el.title = tr(et[id]); } });
  }
  if (ZIP.url) document.getElementById('btn-zip').href = ZIP.url;
  textos(); document.addEventListener('langchange', textos);

  // ---------- collage ----------
  function azar(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var PATRON = ['S', 'M', 'M', 'S', 'L', 'M', 'S', 'M', 'L', 'S', 'M', 'M', 'XL'];
  var nodos = [];
  function renderFotos(lista) {
    FOTOS = lista;
    nodos = [];
    cont.replaceChildren();
    anchoPrevio = 0;
    FOTOS.forEach(function (f, i) {
      var a = document.createElement('a');
      a.className = 'foto'; a.href = base + 'fotos/g/' + f.f + '.jpg'; a.setAttribute('data-i', i);
      var img = document.createElement('img');
      img.alt = 'Foto ' + (i + 1); img.decoding = 'async'; if (i > 5) img.loading = 'lazy';
      img.width = f.w; img.height = f.h;
      a.appendChild(img); cont.appendChild(a); nodos.push({ a: a, img: img, f: f });
    });
    armar();
  }

  var anchoPrevio = 0;
  function armar() {
    var W = cont.clientWidth; if (!W || W === anchoPrevio) return; anchoPrevio = W;
    var movil = W < 700;
    var esc = movil ? { XL: .9, L: .62, M: .5, S: .4 } : { XL: .43, L: .33, M: .26, S: .19 };
    var carriles = movil ? 2 : 3;
    var sep = movil ? W * .27 : W * .255;               // distancia entre carriles
    var avance = movil ? .6 : .34;                     // cuánto baja el cursor por foto (en altos)
    var rnd = azar(13122026), y = 0, fondo = 0, base_carril = [0, 0, 0];
    nodos.forEach(function (n, i) {
      var tipo = i === 0 ? 'XL' : PATRON[(i - 1) % PATRON.length];
      var ar = n.f.w / n.f.h;
      var lado = W * esc[tipo] * (.93 + rnd() * .14);
      var w = ar >= 1 ? lado : lado * ar * 1.18, h = w / ar;
      var centro = W / 2 + (movil ? 0 : W * .1 * Math.sin(y / 700));   // el collage serpentea
      var k = tipo === 'XL' ? -1 : i % carriles, x, top;
      if (k < 0) {                                       // foto protagonista: al centro, pisando un poco a las de arriba
        x = centro - w / 2 + (rnd() - .5) * W * .08;
        top = Math.max(y, Math.max.apply(null, base_carril) - h * .14);
        base_carril = base_carril.map(function () { return top + h * .86; });
        y = top + h * .5;
      } else {
        var desvio = carriles === 2 ? (k ? 1 : -1) * sep : (k - 1) * sep * 1.08;
        x = centro + desvio - w / 2 + (rnd() - .5) * W * (movil ? .1 : .07);
        top = Math.max(y + (rnd() - .5) * h * .18, base_carril[k] - h * (movil ? .12 : .2));
        base_carril[k] = top + h;
        y = Math.max(y, top) + h * avance * (.85 + rnd() * .3) - (top - y > 0 ? (top - y) * .5 : 0);
        y = Math.max(y, top + h * .2);
      }
      x = Math.max(6, Math.min(W - w - 6, x)); top = Math.max(0, top);
      n.a.style.cssText = 'left:' + x.toFixed(1) + 'px;top:' + top.toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;height:' + h.toFixed(1) + 'px;z-index:' + (i + 1);
      n.img.sizes = Math.ceil(w) + 'px';
      n.img.srcset = base + 'fotos/m/' + n.f.f + '.jpg 720w, ' + base + 'fotos/g/' + n.f.f + '.jpg 1600w';
      if (!n.img.src) n.img.src = base + 'fotos/m/' + n.f.f + '.jpg';
      fondo = Math.max(fondo, top + h);
    });
    cont.style.height = Math.ceil(fondo + 10) + 'px';
  }
  renderFotos(FOTOS);
  if (typeof iniciarSelfie === 'function') {
    try { iniciarSelfie(renderFotos); }
    catch { document.querySelector('.selfie')?.remove(); }
  }
  var espera; window.addEventListener('resize', function () { clearTimeout(espera); espera = setTimeout(armar, 150); });

  // ---------- visor ----------
  var visor = document.getElementById('visor'), vimg = document.getElementById('visor-img'),
      cuenta = document.getElementById('visor-cuenta'), bajar = document.getElementById('visor-bajar');
  var actual = -1, foco = null;
  function mostrar(i) {
    document.dispatchEvent(new Event('foto-abierta'));
    actual = (i + FOTOS.length) % FOTOS.length;
    var f = FOTOS[actual], url = base + 'fotos/g/' + f.f + '.jpg';
    vimg.src = base + 'fotos/m/' + f.f + '.jpg';             // aparece al instante con la miniatura
    vimg.width = f.w; vimg.height = f.h; vimg.alt = 'Foto ' + (actual + 1);
    var grande = new Image(); grande.onload = function () { if (FOTOS[actual] === f) vimg.src = url; }; grande.src = url;
    cuenta.textContent = (actual + 1) + ' / ' + FOTOS.length;
    bajar.href = url; bajar.setAttribute('download', 'Mari-y-Dana-' + f.f + '.jpg');
    [1, -1].forEach(function (d) { var v = FOTOS[(actual + d + FOTOS.length) % FOTOS.length]; new Image().src = base + 'fotos/g/' + v.f + '.jpg'; });
    if (history.replaceState) history.replaceState(null, '', '#foto-' + f.f);
  }
  function abrir(i) { foco = document.activeElement; visor.hidden = false; document.body.classList.add('visor-abierto'); mostrar(i); document.getElementById('visor-cerrar').focus(); }
  function cerrar() {
    visor.hidden = true; document.body.classList.remove('visor-abierto'); vimg.removeAttribute('src');
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    if (foco && foco.focus) foco.focus();
  }
  cont.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('.foto') : null; if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;        // abrir en otra pestaña sigue funcionando
    e.preventDefault(); abrir(+a.getAttribute('data-i'));
  });
  document.getElementById('visor-cerrar').addEventListener('click', cerrar);
  document.getElementById('visor-ant').addEventListener('click', function () { mostrar(actual - 1); });
  document.getElementById('visor-sig').addEventListener('click', function () { mostrar(actual + 1); });
  visor.addEventListener('click', function (e) { if (e.target === visor || e.target.classList.contains('visor__marco')) cerrar(); });
  document.addEventListener('keydown', function (e) {
    if (visor.hidden) return;
    if (e.key === 'Escape') cerrar(); else if (e.key === 'ArrowLeft') mostrar(actual - 1); else if (e.key === 'ArrowRight') mostrar(actual + 1);
  });
  var x0 = null, y0 = null;
  visor.addEventListener('touchstart', function (e) { if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } }, { passive: true });
  visor.addEventListener('touchend', function (e) {
    if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) mostrar(actual + (dx < 0 ? 1 : -1));
  }, { passive: true });
  var m = location.hash.match(/^#foto-(\d+)$/);
  if (m) { var idx = FOTOS.findIndex(function (f) { return f.f === m[1]; }); if (idx >= 0) abrir(idx); }

  var arriba = document.getElementById('btn-arriba');
  if (arriba) arriba.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
})();

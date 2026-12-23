/* Música de fondo de la galería: el audio del video oficial de YouTube, sin mostrar el video.
   Los navegadores no dejan sonar nada antes de que la persona toque la página, así que arranca
   con el primer toque. El botón la apaga y recuerda la elección.
   Si el teléfono exige tocar el reproductor para el primer play (pasa en algunos iPhone), se
   muestra chiquito con un aviso y se vuelve a esconder apenas empieza a sonar. */
(function () {
  var caja = document.getElementById('musica'); if (!caja) return;
  var btn = document.getElementById('musica-btn'), ayuda = document.getElementById('musica-ayuda');
  var INICIO = +caja.getAttribute('data-inicio') || 0;   // segundo donde arranca la canción (el corito)
  var ID = caja.getAttribute('data-video'), player = null, listo = false, pendiente = false, activa = false, vigia = null;
  var quiere = true; try { quiere = localStorage.getItem('md-musica') !== 'off'; } catch (e) {}
  function tr(k) { var t = (window.I18N || {})[window.LANG] || (window.I18N || {}).es || {}; return t[k] || ''; }
  function pintar() {
    var suena = caja.classList.contains('suena');
    btn.setAttribute('aria-pressed', activa ? 'true' : 'false');
    var txt = tr(activa ? 'mus_off' : 'mus_on'); btn.setAttribute('aria-label', txt); btn.title = txt;
    caja.classList.toggle('activa', activa || suena);
  }
  function mostrarVideo(si) { caja.classList.toggle('ver', si); ayuda.hidden = !si; }
  pintar(); document.addEventListener('langchange', pintar);

  var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true; document.head.appendChild(s);
  window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player('musica-yt', {
      width: 220, height: 124, videoId: ID, host: 'https://www.youtube-nocookie.com',
      playerVars: { autoplay: 0, controls: 1, playsinline: 1, start: INICIO, rel: 0, modestbranding: 1 },
      events: {
        onReady: function () { listo = true; if (pendiente) encender(); },
        onStateChange: function (e) {
          if (e.data === YT.PlayerState.PLAYING) { clearTimeout(vigia); activa = true; caja.classList.add('suena'); mostrarVideo(false); pintar(); }
          else if (e.data === YT.PlayerState.PAUSED) { caja.classList.remove('suena'); pintar(); }
          else if (e.data === YT.PlayerState.ENDED) { player.seekTo(INICIO, true); player.playVideo(); }   // vuelve a empezar desde el corito
        }
      }
    });
  };
  function encender() {
    activa = true; pintar();
    if (!listo) { pendiente = true; return; }
    pendiente = false;
    try { player.unMute(); player.playVideo(); } catch (e) {}
    clearTimeout(vigia);
    vigia = setTimeout(function () { if (activa && !caja.classList.contains('suena')) mostrarVideo(true); }, 2200);
  }
  function apagar() {
    activa = false; pendiente = false; clearTimeout(vigia);
    try { player.pauseVideo(); } catch (e) {}
    caja.classList.remove('suena'); mostrarVideo(false); pintar();
  }
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (activa) { quiere = false; apagar(); } else { quiere = true; encender(); }
    try { localStorage.setItem('md-musica', quiere ? 'on' : 'off'); } catch (e2) {}
  });
  // primer toque en cualquier lado de la página: arranca la música (si no la apagaron antes)
  function primerToque(e) {
    document.removeEventListener('pointerdown', primerToque, true); document.removeEventListener('keydown', primerToque, true);
    if (caja.contains(e.target)) return;
    if (quiere) encender();
  }
  document.addEventListener('pointerdown', primerToque, true); document.addEventListener('keydown', primerToque, true);
})();

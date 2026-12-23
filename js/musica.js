/* Música de fondo de la galería: el audio del video oficial de YouTube. El video NO se muestra nunca.
   Viene encendida por defecto en cada visita. Los navegadores no dejan sonar nada antes de que la
   persona toque la página, así que arranca con el primer toque (y se reintenta en los siguientes
   si el teléfono no la dejó). La bocinita la apaga y la vuelve a prender. */
(function () {
  var caja = document.getElementById('musica'); if (!caja) return;
  var btn = document.getElementById('musica-btn');
  var INICIO = +caja.getAttribute('data-inicio') || 0;   // segundo donde arranca la canción (el corito)
  var ID = caja.getAttribute('data-video'), player = null, listo = false, pendiente = false, suena = false;
  var quiere = true;                                      // por defecto: con sonido
  function tr(k) { var t = (window.I18N || {})[window.LANG] || (window.I18N || {}).es || {}; return t[k] || ''; }
  function pintar() {
    caja.classList.toggle('activa', quiere); btn.setAttribute('aria-pressed', quiere ? 'true' : 'false');
    var txt = tr(quiere ? 'mus_off' : 'mus_on'); btn.setAttribute('aria-label', txt); btn.title = txt;
  }
  pintar(); document.addEventListener('langchange', pintar);

  var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true; document.head.appendChild(s);
  window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player('musica-yt', {
      width: 200, height: 113, videoId: ID, host: 'https://www.youtube-nocookie.com',
      playerVars: { autoplay: 0, controls: 0, playsinline: 1, start: INICIO, rel: 0, modestbranding: 1 },
      events: {
        onReady: function () { listo = true; if (pendiente) encender(); },
        onStateChange: function (e) {
          if (e.data === YT.PlayerState.PLAYING) { suena = true; if (!quiere) player.pauseVideo(); }
          else if (e.data === YT.PlayerState.PAUSED) suena = false;
          else if (e.data === YT.PlayerState.ENDED) { suena = false; player.seekTo(INICIO, true); player.playVideo(); }   // vuelve a empezar desde el corito
        }
      }
    });
  };
  function encender() {
    if (!listo) { pendiente = true; return; }
    pendiente = false;
    try { player.unMute(); player.playVideo(); } catch (e) {}
  }
  function apagar() { pendiente = false; suena = false; try { player.pauseVideo(); } catch (e) {} }

  btn.addEventListener('click', function () { quiere = !quiere; pintar(); if (quiere) encender(); else apagar(); });
  // cualquier toque en la página arranca la música si está prendida y todavía no suena
  function toque(e) { if (!quiere || suena || caja.contains(e.target) || e.target.closest?.('.selfie')) return; encender(); }
  document.addEventListener('pointerdown', toque, true); document.addEventListener('keydown', toque, true);
})();

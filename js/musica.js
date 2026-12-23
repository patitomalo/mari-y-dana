/* Música de la galería: el video oficial de YouTube, en un reproductor chico.
   Los navegadores no dejan sonar nada antes de que la persona toque la página, así que
   arranca con el primer toque. El botón la apaga y recuerda la elección. */
(function () {
  var caja = document.getElementById('musica'); if (!caja) return;
  var btn = document.getElementById('musica-btn'), video = document.getElementById('musica-video'), ayuda = document.getElementById('musica-ayuda');
  var ID = caja.getAttribute('data-video'), player = null, listo = false, pendiente = false, vigia = null;
  var quiere = true; try { quiere = localStorage.getItem('md-musica') !== 'off'; } catch (e) {}
  function tr(k) { var t = (window.I18N || {})[window.LANG] || (window.I18N || {}).es || {}; return t[k] || ''; }
  function pintar(suena) {
    caja.classList.toggle('suena', suena); btn.setAttribute('aria-pressed', suena ? 'true' : 'false');
    var txt = tr(suena ? 'mus_off' : 'mus_on'); btn.setAttribute('aria-label', txt); btn.title = txt;
  }
  pintar(false); document.addEventListener('langchange', function () { pintar(caja.classList.contains('suena')); });

  var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true; document.head.appendChild(s);
  window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player('musica-yt', {
      width: 220, height: 124, videoId: ID, host: 'https://www.youtube-nocookie.com',
      playerVars: { autoplay: 0, controls: 1, playsinline: 1, loop: 1, playlist: ID, rel: 0, modestbranding: 1 },
      events: {
        onReady: function () { listo = true; if (pendiente) encender(); },
        onStateChange: function (e) {
          if (e.data === YT.PlayerState.PLAYING) { clearTimeout(vigia); ayuda.hidden = true; pintar(true); }
          else if (e.data === YT.PlayerState.PAUSED) pintar(false);
          else if (e.data === YT.PlayerState.ENDED) player.playVideo();
        }
      }
    });
  };
  function encender() {
    video.hidden = false;
    if (!listo) { pendiente = true; return; }
    pendiente = false;
    try { player.unMute(); player.playVideo(); } catch (e) {}
    clearTimeout(vigia);          // en iPhone el primer play tiene que ser sobre el video: se avisa
    vigia = setTimeout(function () { if (!caja.classList.contains('suena')) ayuda.hidden = false; }, 1800);
  }
  function apagar() { pendiente = false; clearTimeout(vigia); try { player.pauseVideo(); } catch (e) {} video.hidden = true; ayuda.hidden = true; pintar(false); }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (caja.classList.contains('suena') || !video.hidden) { quiere = false; apagar(); } else { quiere = true; encender(); }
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

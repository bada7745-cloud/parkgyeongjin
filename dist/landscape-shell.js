(function () {
  'use strict';
  const frame = document.getElementById('landscapeGame');
  const viewport = window.visualViewport;
  const resize = () => {
    const width = viewport?.width || innerWidth;
    const height = viewport?.height || innerHeight;
    const rotated = height > width;
    frame.style.width = `${rotated ? height : width}px`;
    frame.style.height = `${rotated ? width : height}px`;
    frame.style.transform = rotated ? `translateX(${width}px) rotate(90deg)` : 'none';
  };
  resize();
  window.addEventListener('resize',resize);
  viewport?.addEventListener('resize',resize);

  let installPrompt;
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;});
  async function fullscreen() {
    const installed = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone;
    try {
      const root=document.documentElement;
      if (!installed && !document.fullscreenElement && !document.webkitFullscreenElement) {
        if(root.requestFullscreen) await root.requestFullscreen();
        else if(root.webkitRequestFullscreen) await root.webkitRequestFullscreen();
      }
    } catch { /* The game already has a landscape layout. */ }
    try { await screen.orientation?.lock?.('landscape'); } catch { /* Keep the current layout. */ }
    return Boolean(installed || document.fullscreenElement || document.webkitFullscreenElement);
  }
  window.PCLandscape = {
    fullscreen,
    async install() {
      if(!installPrompt) return false;
      const prompt=installPrompt;
      installPrompt=null;
      await prompt.prompt();
      return true;
    }
  };
  const game = new URL('./game.html',location.href);
  game.search=location.search;
  game.hash=location.hash;
  if(window.Capacitor?.isNativePlatform?.()) location.replace(game.href);
  else frame.src=game.href;
})();

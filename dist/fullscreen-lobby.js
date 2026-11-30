(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const mobile = matchMedia('(any-pointer: coarse)');
  let autoAttempted = false;

  async function enterFullscreen() {
    if (window.parent !== window && window.parent.PCLandscape) return window.parent.PCLandscape.fullscreen();
    const root = document.documentElement;
    try {
      if (!document.fullscreenElement && !matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches) {
        if (root.requestFullscreen) await root.requestFullscreen();
        else if (root.webkitRequestFullscreen) await root.webkitRequestFullscreen();
      }
    } catch { /* A normal browser tab may reject fullscreen. */ }
    try { await screen.orientation?.lock?.('landscape'); }
    catch { /* The rotate prompt remains available. */ }
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches);
  }

  if (matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches) void enterFullscreen();

  const rotateButton = document.createElement('button');
  rotateButton.textContent = '가로 전체 화면으로 시작';
  rotateButton.onclick = async () => {
    autoAttempted = true;
    await enterFullscreen();
    if ($('turnDevice').open) $('turnDevice').querySelector('p').textContent = '자동으로 돌아가지 않으면 회전 잠금을 해제하고 휴대폰을 가로로 돌려 주세요.';
  };
  $('turnDevice').append(rotateButton);
  $('lobby').addEventListener('click', event => {
    if (!mobile.matches || autoAttempted || event.target.closest('#patchNotesEntry')) return;
    autoAttempted = true;
    void enterFullscreen();
  }, {capture:true});

  const settings = document.createElement('dialog');
  settings.id = 'gameSettings';
  settings.setAttribute('aria-labelledby','gameSettingsTitle');
  settings.innerHTML = `<header><h2 id="gameSettingsTitle">설정</h2><form method="dialog"><button>닫기</button></form></header>
    <div class="settings-controls">
      <button id="settingSound" type="button"></button>
      <label>배경음 <input id="settingMusic" type="range" min="0" max="100"></label>
      <label>효과음 <input id="settingEffects" type="range" min="0" max="100"></label>
      <button id="settingFullscreen" type="button">가로 전체 화면</button>
      <button id="settingInstall" type="button">홈 화면에 앱 설치</button>
    </div><p id="settingStatus" role="status"></p>`;
  document.body.append(settings);
  const entry = document.createElement('button');
  entry.id = 'settingsEntry'; entry.className = 'icon-btn';
  entry.textContent = '⚙'; entry.setAttribute('aria-label','설정');
  document.querySelector('.top-actions').append(entry);
  entry.onclick = () => {
    $('settingStatus').textContent = '';
    $('settingSound').textContent = $('audio').title;
    $('settingMusic').value = $('musicVolume').value;
    $('settingEffects').value = $('sfxVolume').value;
    settings.showModal();
  };
  $('settingSound').onclick = () => { $('audio').click(); $('settingSound').textContent = $('audio').title; };
  for (const [id,original] of [['settingMusic','musicVolume'],['settingEffects','sfxVolume']]) {
    $(id).oninput = () => { $(original).value = $(id).value; $(original).dispatchEvent(new Event('input')); };
  }
  $('settingFullscreen').onclick = async () => {
    $('settingStatus').textContent = await enterFullscreen()
      ? '전체 화면이 적용됐습니다.' : '브라우저 주소창을 숨기려면 홈 화면에 앱을 설치해 실행해 주세요.';
  };
  $('settingInstall').onclick = () => { settings.close(); window.dispatchEvent(new Event('pc:install-pwa')); };
  document.body.classList.add('fixed-island');
})();

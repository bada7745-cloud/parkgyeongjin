(function () {
  'use strict';
  const $ = id => document.getElementById(id);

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
  document.addEventListener('click', event => {
    if (autoAttempted || !event.isTrusted || !event.target.closest('button, a, canvas, input, select')) return;
    autoAttempted = true;
    void enterFullscreen();
  }, {capture:true});

  const hostDocument=window.parent===window?document:window.parent.document;
  const resetWhenExited=()=>{if(!hostDocument.fullscreenElement&&!hostDocument.webkitFullscreenElement)autoAttempted=false;};
  hostDocument.addEventListener('fullscreenchange',resetWhenExited);
  hostDocument.addEventListener('webkitfullscreenchange',resetWhenExited);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)resetWhenExited();});
  const settings = document.createElement('dialog');
  settings.id = 'gameSettings';
  settings.setAttribute('aria-labelledby','gameSettingsTitle');
  settings.innerHTML = `<header><h2 id="gameSettingsTitle">설정</h2><form method="dialog"><button>닫기</button></form></header>
    <div class="settings-controls"><fieldset><legend>소리</legend>
      <button id="settingSound" type="button"></button>
      <label>배경음 <input id="settingMusic" type="range" min="0" max="100"></label>
      <label>효과음 <input id="settingEffects" type="range" min="0" max="100"></label>
      </fieldset><fieldset><legend>화면과 접근성</legend><label><input id="settingReducedMotion" type="checkbox"> 메뉴 움직임 줄이기</label><label><input id="settingStrongFocus" type="checkbox"> 선택 테두리 강조</label><button id="settingFullscreen" type="button">가로 전체 화면</button>
      <button id="settingInstall" type="button">홈 화면에 앱 설치</button></fieldset><fieldset><legend>게임 업데이트</legend><small id="settingVersion"></small><button id="settingUpdateCheck" type="button">업데이트 확인</button><button id="settingUpdateApply" type="button" hidden>업데이트 적용</button></fieldset>
    </div><p id="settingStatus" role="status"></p>`;
  document.body.append(settings);
  const entry = document.createElement('button');
  entry.id = 'settingsEntry'; entry.className = 'icon-btn';
  entry.textContent = '⚙'; entry.setAttribute('aria-label','설정');
  document.querySelector('.top-actions').append(entry);
  for (const [id, mode] of [['settingReducedMotion','reduce-menu-motion'], ['settingStrongFocus','strong-menu-focus']]) {
    const input = $(id);
    try { input.checked = localStorage.getItem(mode) === 'true'; } catch {}
    document.body.classList.toggle(mode, input.checked);
    input.onchange = () => {
      document.body.classList.toggle(mode, input.checked);
      try { localStorage.setItem(mode, String(input.checked)); } catch {}
    };
  }
  function openSettings() {
    $('settingStatus').textContent = '';
    $('settingSound').textContent = $('audio').title;
    $('settingMusic').value = $('musicVolume').value;
    $('settingEffects').value = $('sfxVolume').value;
    settings.showModal();
  };
  entry.onclick = openSettings;
  const pauseSettings = document.createElement('button');
  pauseSettings.id='pauseSettings';pauseSettings.textContent = '설정';
  pauseSettings.onclick = openSettings;
  $('metaBattleEntry').after(pauseSettings);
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

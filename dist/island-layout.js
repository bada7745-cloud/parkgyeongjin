(function () {
  'use strict';
  const portrait = matchMedia('(orientation: portrait)');
  const phone = matchMedia('(any-pointer: coarse), (max-width: 600px)');
  const rotate = document.createElement('dialog');
  rotate.id = 'turnDevice';
  rotate.setAttribute('aria-labelledby', 'turnDeviceTitle');
  rotate.innerHTML = '<div aria-hidden="true" class="turn-device-icon">↻</div><h2 id="turnDeviceTitle">휴대폰을 가로로 돌려 주세요</h2><p>가로 화면에서 군도에 입장합니다.</p>';
  rotate.addEventListener('cancel', event => event.preventDefault());
  document.body.append(rotate);
  const apply = () => {
    const blocked = portrait.matches && phone.matches;
    if (blocked && !rotate.open) {
      window.dispatchEvent(new Event('pc:external-pause'));
      rotate.showModal();
    } else if (!blocked && rotate.open) {
      rotate.close();
    }
  };
  portrait.addEventListener('change', apply);
  phone.addEventListener('change', apply);
  document.body.classList.add('island-layout');
  apply();
})();

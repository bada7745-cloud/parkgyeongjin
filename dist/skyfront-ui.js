(function () {
  'use strict';
  const C = Critters;
  const R = CritterRenderer.prototype;
  const $ = id => document.getElementById(id);
  const prism = C.WEAPONS.findIndex(w => w.id === 'prism');
  const colors = ['#91e5e5', '#62f4c6', '#85caff', '#bd9bff', '#ffce7e'];

  function evolution(k, x, y, scale, level, aurora, time = 0) {
    if (!level && !aurora) return;
    k.save();
    k.translate(x, y);
    k.scale(scale, scale);
    const color = colors[Math.max(0, level - 1)];
    if (level >= 2) {
      k.globalCompositeOperation = 'destination-over';
      const glow = k.createRadialGradient(0, -18, 8, 0, -18, 51);
      glow.addColorStop(0, color + 'c0');
      glow.addColorStop(1, color + '00');
      // The battle canvas already has an opaque background.
      if (k.canvas.id === 'scene') k.globalCompositeOperation = 'source-over';
      k.strokeStyle = color + 'a0';
      k.lineWidth = level >= 4 ? 2.5 : 1.4;
      k.beginPath();
      k.ellipse(0, 9, 33 + level, 8, -.12, 0, Math.PI * 2);
      k.stroke();
      if (k.globalCompositeOperation === 'destination-over') {
        k.fillStyle = glow;
        k.fillRect(-53, -71, 106, 106);
      }
      k.globalCompositeOperation = 'source-over';
    }
    k.fillStyle = color;
    k.strokeStyle = '#234260';
    k.lineWidth = 1.5;
    for (let i = 0; i < Math.min(3, Math.max(1, level)); i++) {
      const offset = (i - (Math.min(3, Math.max(1, level)) - 1) / 2) * 10;
      k.beginPath();
      k.moveTo(offset, -48 - (aurora ? 8 : 0));
      k.lineTo(offset + 5, -37);
      k.lineTo(offset, -32);
      k.lineTo(offset - 5, -37);
      k.closePath(); k.fill(); k.stroke();
    }
    if (level >= 3) {
      for (let i = 0; i < level; i++) {
        const angle = time * .9 + i * Math.PI * 2 / level;
        const px = Math.cos(angle) * (30 + level * 2);
        const py = -20 + Math.sin(angle) * 25;
        k.fillRect(px - 1, py - 3, 2, 6);
        k.fillRect(px - 3, py - 1, 6, 2);
      }
    }
    k.restore();
  }

  const portrait = C.drawHeroPortrait;
  C.drawHeroPortrait = function (k, hero, width = 160, height = 110, level = 0) {
    portrait(k, hero, width, height);
    evolution(k, width * .51, height * .68 + 5, Math.min(width / 150, height / 125), level, hero.id === 'aurora');
  };
  const drawWorm = R.worm;
  R.worm = function (k, worm, scale = 1, labels = false) {
    drawWorm.call(this, k, worm, scale, labels);
    evolution(k, worm.x, worm.y + 6, scale * (worm.isBoss ? worm.bossScale : 1), worm.upgradeLevel || 0,
      worm.character === 'aurora', this.reduced || this.game.paused ? 0 : this.game.elapsed);
  };

  function crystal(k, x, y, size, angle = 0) {
    k.save(); k.translate(x, y); k.rotate(angle); k.scale(size, size);
    const glass = k.createLinearGradient(-1, -1, 1, 1);
    glass.addColorStop(0, '#f3ffe6'); glass.addColorStop(.45, '#77e5df'); glass.addColorStop(1, '#4561ba');
    k.fillStyle = glass; k.strokeStyle = '#173748'; k.lineWidth = .09;
    k.beginPath(); k.moveTo(-1, 0); k.lineTo(-.35, -.75); k.lineTo(.55, -.66);
    k.lineTo(1, 0); k.lineTo(.55, .66); k.lineTo(-.35, .75); k.closePath(); k.fill(); k.stroke();
    k.strokeStyle = '#eeffde'; k.beginPath(); k.moveTo(-.7, 0); k.lineTo(.56, -.66); k.lineTo(.45, .4); k.stroke();
    k.restore();
  }
  const held = R.weapon;
  R.weapon = function(k,id,x,y,s=1) {
    if(id === prism) return crystal(k,x,y,19*s);
    return held.call(this,k,id,x,y,s);
  };
  const shot = R.drawProjectileSprite;
  R.drawProjectileSprite = function(k,p) {
    if (p.weapon !== prism) return shot.call(this,k,p);
    k.save();
    p.trail?.slice(-12).forEach((point, i) => {
      k.fillStyle = i % 2 ? '#8ef8d576' : '#bd9eff76';
      k.fillRect(point.x, point.y, 2+i/3, 2+i/3);
    });
    crystal(k,p.x,p.y,13,this.reduced ? 0 : p.age*7);
    k.fillStyle='#143147'; k.beginPath(); k.roundRect(p.x-17,p.y-33,34,16,4); k.fill();
    k.font='bold 10px monospace'; k.textAlign='center'; k.fillStyle='#c4ffe4';
    k.fillText(Math.max(0,C.WEAPONS[prism].fuse-p.age).toFixed(1)+'s',p.x,p.y-22);
    k.restore();
    return true;
  };
  const icon = C.drawWeaponCardIcon;
  C.drawWeaponCardIcon = function(k,id,w,h) {
    if (id !== prism) return icon(k,id,w,h);
    k.clearRect(0,0,w,h); crystal(k,w/2,h/2,Math.min(w,h)*.36,-.3);
  };
  const art = C.createWeaponArt;
  C.createWeaponArt = function(w) {
    if(w.id !== 'prism') return art(w);
    const canvas=document.createElement('canvas');
    canvas.width=240; canvas.height=180; canvas.className='weapon-art'; canvas.setAttribute('aria-label',w.name);
    C.drawWeaponCardIcon(canvas.getContext('2d'),prism,240,180);
    return canvas;
  };

  const patch = document.createElement('dialog');
  patch.id = 'skyPatch';
  patch.setAttribute('aria-labelledby','patchTitle');
  patch.innerHTML = `<header><h2 id="patchTitle">패치노트</h2><form method="dialog"><button aria-label="패치노트 닫기">닫기</button></form></header>
    <article><small>v0.51.0</small><h3>항구 주민의 하루</h3><p>마을 웜이 두 발로 천천히 걷고 목적지에 머물며 장보기와 작업을 합니다.</p></article><article><small>v0.50.0</small><h3>폭풍 오르간</h3><p>46~50화, 신규 보스 칸토와 공명종 전장. 마을에서 즉시 체험할 수 있습니다.</p></article><article><small>v0.43.0</small><h3>항구의 작은 발걸음</h3><p>마을의 웜과 귀환 주민이 몸을 펴고 꼬리를 당겨 기어갑니다. 작업과 인사에도 개별 동작을 적용했습니다.</p></article><article><small>v0.42.0</small><h3>항구의 출격</h3><p>입장 시 펼쳐지는 5초간의 항구 전투와 구름이 걷히는 마을 전환을 추가했습니다.</p></article><article><small>v0.41.0</small><h3>다시 문을 연 선착장</h3><p>구조한 아홉 주민이 항구로 돌아옵니다. 선착장에서 구조하던 날과 마을에서의 하루를 들어 보세요.</p></article><article><small>v0.40.0</small><h3>아홉 번째 귀항 신호</h3><p>영웅 일러스트 4종, 전투 전후 교신 90개, 조난 부표 9개와 항구의 잃어버린 기록을 추가했습니다.</p></article><article><small>v0.39.0</small><h3>별을 읽는 밤</h3><p>항구에 낯선 빛이 나타났습니다. 세 장의 별자리와 비밀 보상이 기다립니다.</p></article><article><small>v0.38.0</small><h3>항구 작전실</h3><p>전초기지 항로 선택, 설정 탭, 전투 일시정지 메뉴와 각 시설 버튼을 개편했습니다.</p></article><article><small>v0.37.0</small><h3>별빛 부두 상점</h3><p>상점 진열대, 상품 상세, 모집 연출과 등급별 확률표를 새롭게 꾸몄습니다.</p></article><article><small>v0.36.0</small><h3>새싹 항구 마을</h3><p>항구 광장과 골목을 중심으로 마을과 메뉴 배치를 개편했습니다.</p></article><article><small>v0.35.0</small><h3>마을 산책</h3><p>원정 장 넘기기, 웜 도감, 움직이는 풍차와 산책로, 웜쌓기 시작 화면을 추가했습니다.</p></article><article><small>v0.34.0</small><h3>꺼진 등대의 신호</h3><p>41–45스테이지, 움직이는 발판과 나룻배, 등대 점등, 지형을 무너뜨리는 수호자 네라, 전술 훈장을 추가했습니다.</p></article><article><small>v0.33.0</small><h3>군도 발판 원정</h3><p>발판 지도 및 웜 모집 전용 화면을 추가하고, 직격·연쇄 명중 연출을 개선했습니다.</p></article><article><small>v0.32.0</small><h3>군도 의뢰소</h3><p>주간 의뢰와 훈장, 좌·우·점프 조작부, 후공 엄호, 발사 반동과 웜 표면 디테일을 추가했습니다.</p></article><article><small>v0.31.0</small><h3>극광 아래의 약속</h3><p>4대4 전투, 스테이지 36–40과 루멘 보스, 신규 웜 2종과 무기 2종, 상위 등급 모집 연출을 추가했습니다. 당나귀 폭격은 지정 지점에서 3번만 뜁니다.</p></article><article><small>v0.30.0</small><h3>군도 연대기</h3><p>35개 스테이지에 이어지는 7장 이야기, 전투 전후 대사와 새 판타지 배경을 추가했습니다.</p></article><article><small>v0.29.0</small><h3>웜 마을</h3><p>건물 간판을 눌러 시설을 이용하세요. 웜들은 장보기, 장비 손질, 관측, 곡식과 보급품 운반을 돌아가며 합니다.</p></article><article><small>v0.28.0</small><h3>포켓 크리터 어벤져스</h3><p>웜 쌓기 전체 화면과 상점 페이지 구성을 개편했습니다.</p></article><article><small>v0.27.0</small><h3>한눈에 보는 목록</h3><p>스테이지, 무기고, 상점, 편성, 강화, 미션과 모집 결과를 이전·다음 버튼으로 넘깁니다.</p></article><article><small>v0.26.0</small><h3>가로 화면 고정</h3><p>휴대폰이 세로 상태여도 게임 화면은 가로 배치로 유지됩니다.</p></article><article><small>v0.25.0</small><h3>살아 움직이는 군도 기지</h3><p>보유한 웜이 기지 곳곳을 돌아다닙니다. 웜을 누르면 인사하거나 장난칩니다.</p></article><article><small>v0.24.0</small><h3>한 화면 로비</h3><p>스크롤 없는 메인 메뉴와 설정을 추가했습니다. 지원 기기에서는 첫 터치로 가로 전체 화면에 입장합니다.</p></article><article><small>v0.23.0</small><h3>가로 화면과 군도 지도</h3><p>모바일 가로 화면 전용 · 배경 위 웜 배치 · 전초기지 탐사 지도 · 전투 조작부 개편</p></article><article><small>v0.22.0</small><h3>군도 전초기지</h3><p>웜을 파견해 코인과 강화 재료를 모으고, 수집 도감에서 완성한 세트의 보상을 받으세요.</p></article><article><small>v0.21.1</small><h3>웜 모집 비용 조정</h3><p>1회 1,000코인 · 10회 10,000코인</p></article><article><small>v0.21.0</small><h3>웜 모집 개편</h3><p>상점에서 웜 모집 1회 또는 10회. 중복 웜은 강화 조각으로 지급되며, 최대 20회 안에 에픽 이상이 등장합니다.</p></article><article><small>v0.20.0</small><h3>오로라 전선</h3><ul>
    <li><b>오로라 파수웜</b> — 첫 적 공격 방어, 자기 차례마다 체력 3 회복</li>
    <li><b>프리즘 도탄탄</b> — 첫 충돌에 크게 튀어 올라 엄폐물 너머로 공격</li>
    <li><b>강화 외형</b> — 결정 장식, 오로라, 입자 효과가 단계별로 변화</li>
    <li><b>로비 및 로딩</b> — 부대 중심 로비와 전장 입장 화면 개편</li>
    </ul></article><article><small>v0.19.0</small><h3>굴착과 추적</h3><p>플라즈마 용접기와 유도미사일 추가, 저격총 상향, 웜 쌓기 결과 및 보상 정산 개편.</p></article>`;
  document.body.append(patch);
  const patchButton = document.createElement('button');
  patchButton.id = 'patchNotesEntry'; patchButton.textContent = '패치노트';
  patchButton.onclick = () => patch.showModal();
  document.querySelector('.home-showcase').append(patchButton);

  const loading = document.createElement('div');
  loading.id = 'skyDeployment'; loading.className = 'sky-loading'; loading.hidden = true;
  loading.setAttribute('role','status');
  loading.innerHTML = '<div><span></span><strong></strong><b>전장 준비 중</b><i aria-hidden="true"></i></div>';
  $('app').append(loading);
  window.PCSkyfront = {
    show(map,mode) {
      loading.querySelector('span').textContent = mode;
      loading.querySelector('strong').textContent = map || '군도 원정';
      loading.hidden = false;
    },
    hide() { loading.hidden = true; }
  };
  document.body.classList.add('skyfront');
  window.dispatchEvent(new Event('pc:wallet-changed'));
})();

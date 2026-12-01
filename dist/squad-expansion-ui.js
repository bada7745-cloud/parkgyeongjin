(function () {
  'use strict';
  const C = Critters;
  const E = WormEconomy;
  const R = CritterRenderer.prototype;
  const overlay = document.createElement('section');
  overlay.id = 'recruitReveal';
  overlay.hidden = true;
  overlay.innerHTML = '<div class="reveal-rays"></div><div class="reveal-ring"></div><div class="reveal-card" aria-live="polite"><small></small><canvas width="300" height="190" aria-hidden="true"></canvas><strong></strong><span></span></div><button type="button">결과 보기</button>';
  document.body.append(overlay);
  let timer;
  let previousFocus;
  function closeReveal() {
    clearTimeout(timer);
    overlay.hidden = true;
    if (previousFocus?.isConnected) previousFocus.focus();
  }
  const skip = overlay.querySelector('button');
  skip.onclick = closeReveal;
  overlay.onkeydown = e => { if (e.key==='Escape') closeReveal(); };
  window.addEventListener('pc:recruit-reveal', e => {
    if (!Array.isArray(e.detail) || !e.detail.length) return;
    const result = e.detail.reduce((best,item)=>item.grade>best.grade?item:best);
    const hero = C.hero(result.id);
    const duration = [1100,1300,2400,3000,3500][result.grade];
    previousFocus = document.activeElement;
    overlay.hidden = true;
    void overlay.offsetWidth;
    overlay.dataset.grade = result.grade;
    overlay.style.setProperty('--reveal-time', duration+'ms');
    overlay.querySelector('small').textContent = E.Recruitment.tiers[result.grade].name;
    overlay.querySelector('strong').textContent = hero.name;
    overlay.querySelector('.reveal-card span').textContent = result.duplicate ? '웜 조각 +' + result.shards : '새 웜 합류';
    const canvas = overlay.querySelector('canvas');
    C.drawHeroPortrait(canvas.getContext('2d'),hero,300,190);
    overlay.hidden = false;
    skip.focus({preventScroll:true});
    clearTimeout(timer);
    timer = setTimeout(closeReveal,duration);
  });

  function special(id) {
    return ['icecomet','amber'].includes(C.WEAPONS[id]?.id);
  }
  function crystal(k,id,x,y,size,angle=0) {
    const ice = C.WEAPONS[id].id==='icecomet';
    k.save();
    k.translate(x,y);
    k.rotate(angle);
    k.scale(size,size);
    const surface = k.createLinearGradient(-16,-14,18,13);
    surface.addColorStop(0,'#fff5de');
    surface.addColorStop(.46,ice?'#8ef3ff':'#ffbc57');
    surface.addColorStop(1,ice?'#237bc8':'#aa405c');
    k.fillStyle = surface;
    k.strokeStyle = '#fef6df';
    k.lineWidth = 1.2;
    k.beginPath();
    k.moveTo(-23,0);
    k.lineTo(-9,-12);
    k.lineTo(ice?16:11,-13);
    k.lineTo(ice?27:19,0);
    k.lineTo(12,13);
    k.lineTo(-9,10);
    k.closePath();
    k.fill();
    k.stroke();
    k.fillStyle = ice?'#385fbe':'#a44c47';
    k.beginPath();
    k.moveTo(-17,1);
    k.lineTo(1,-7);
    k.lineTo(17,1);
    k.lineTo(1,7);
    k.closePath();
    k.fill();
    k.restore();
  }
  const shot = R.drawProjectileSprite;
  R.drawProjectileSprite = function(k,p) {
    if (!special(p.weapon)) return shot.call(this,k,p);
    crystal(k,p.weapon,p.x,p.y,.75,Math.atan2(p.vy,p.vx));
    return true;
  };
  const model = R.weapon;
  R.weapon = function(k,id,x,y,s=1) {
    if (special(id)) return crystal(k,id,x,y,s);
    return model.call(this,k,id,x,y,s);
  };
  const icon = C.drawWeaponCardIcon;
  C.drawWeaponCardIcon = function(k,id,w,h) {
    if (!special(id)) return icon.call(this,k,id,w,h);
    k.clearRect(0,0,w,h);
    crystal(k,id,w/2,h/2,Math.min(w/65,h/45),-.24);
  };
  const event = R.event;
  R.event = function(e) {
    event.call(this,e);
    if (this.reduced || !special(e.weapon) || e.type!=='explosion') return;
    const color=C.WEAPONS[e.weapon].color;
    for (let i=0;i<23;i++) {
      const angle=i/23*Math.PI*2;
      const speed=100+(i%5)*33;
      this.fx.push({x:e.x,y:e.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:.64,max:.64,size:3+i%3,color,type:'spark'});
    }
    this.rings.push({x:e.x,y:e.y,r:116,life:.65,max:.65});
  };
})();

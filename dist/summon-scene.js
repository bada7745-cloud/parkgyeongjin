(function () {
  'use strict';
  const C=Critters;
  const E=WormEconomy;
  const dialog=document.createElement('dialog');
  dialog.id='summonScene';
  dialog.setAttribute('aria-label','웜 모집 결과');
  dialog.innerHTML='<div class="summon-rays"></div><div class="summon-halo"></div><div class="summon-particles"></div><div class="summon-spotlight"><small></small><canvas width="360" height="210" aria-hidden="true"></canvas><strong></strong><span></span></div><div class="summon-results" hidden><h2>이번 모집 결과</h2><div></div></div><button type="button" class="summon-next"></button>';
  document.body.append(dialog);
  const particles=dialog.querySelector('.summon-particles');
  for(let i=0;i<30;i++){
    const p=document.createElement('i');
    p.style.setProperty('--angle',i*137.5+'deg');
    p.style.setProperty('--distance',24+i%8*3+'vmin');
    p.style.setProperty('--delay',i%6*48+'ms');
    particles.append(p);
  }
  const spotlight=dialog.querySelector('.summon-spotlight');
  const results=dialog.querySelector('.summon-results');
  const next=dialog.querySelector('.summon-next');
  let timer;
  function showResults() {
    clearTimeout(timer);
    dialog.dataset.phase='results';
    spotlight.hidden=true;
    results.hidden=false;
    next.textContent='확인';
  }
  next.onclick=()=>dialog.dataset.phase==='results'?dialog.close():showResults();
  dialog.addEventListener('close',()=>clearTimeout(timer));
  window.addEventListener('pc:recruit-reveal',e=>{
    if(!Array.isArray(e.detail)||!e.detail.length)return;
    const items=e.detail;
    const top=items.reduce((a,b)=>a.grade>=b.grade?a:b);
    const hero=C.hero(top.id);
    const duration=[1050,1450,2400,3100,3900][top.grade];
    if(dialog.open)dialog.close();
    spotlight.hidden=false;
    results.hidden=true;
    dialog.dataset.phase='reveal';
    dialog.dataset.grade=top.grade;
    dialog.style.setProperty('--summon-time',duration+'ms');
    spotlight.querySelector('small').textContent=E.Recruitment.tiers[top.grade].name;
    spotlight.querySelector('strong').textContent=hero.name;
    spotlight.querySelector('span').textContent=top.duplicate?'강화 조각 +'+top.shards:'새 웜 영입';
    const canvas=spotlight.querySelector('canvas');
    C.drawHeroPortrait(canvas.getContext('2d'),hero,canvas.width,canvas.height);
    let cardsIndex=0;
    const cards=items.map(item=>{
      const card=document.createElement('article');
      const portrait=document.createElement('canvas');
      portrait.width=110;portrait.height=74;
      portrait.setAttribute('aria-hidden','true');
      const worm=C.hero(item.id);
      C.drawHeroPortrait(portrait.getContext('2d'),worm,110,74);
      const name=document.createElement('b');
      name.textContent=worm.name;
      const reward=document.createElement('small');
      reward.textContent=item.duplicate?'조각 +'+item.shards:'신규';
      card.dataset.grade=item.grade;
      card.style.setProperty('--card-index',cardsIndex++);
      card.append(C.recruitBadge(worm.id),portrait,name,reward);
      return card;
    });
    results.querySelector('div').replaceChildren(...cards);
    next.textContent='결과 바로 보기';
    dialog.showModal();
    timer=setTimeout(showResults,duration);
  });
})();

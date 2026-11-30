(function () {
  'use strict';
  const crew = document.getElementById('homeCrew');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const paths = [
    [[.33,.57],[.43,.62],[.53,.64],[.62,.58],[.65,.47],[.57,.45],[.45,.48],[.36,.49]],
    [[.34,.65],[.43,.69],[.55,.68],[.65,.66],[.63,.59],[.52,.61],[.42,.59],[.37,.61]],
    [[.31,.49],[.37,.42],[.48,.35],[.55,.34],[.65,.39],[.62,.47],[.49,.51],[.39,.53]]
  ];
  let walkers = [], last = 0;
  function populate() {
    let wallet;
    try { wallet = PCWallet.read(); } catch { return; }
    const owned = [...new Set(wallet.heroes)];
    crew.replaceChildren();
    walkers = owned.map((id,index) => {
      const hero = Critters.hero(id);
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'home-worm-slot camp-walker';
      slot.setAttribute('aria-label',`${hero.name} 인사하기`);
      const art = document.createElement('canvas');
      art.width = 210; art.height = 196;
      Critters.drawHeroPortrait(art.getContext('2d'),hero,210,196,wallet.heroLevels?.[id]||0);
      const label=document.createElement('span');
      const name=document.createElement('b');
      name.textContent=hero.name;
      label.append(name);
      slot.append(art,label);
      crew.append(slot);
      return {slot,art,path:paths[index%paths.length],offset:index/owned.length,hold:0};
    });
    crew.dataset.dense = String(owned.length>8);
    place(performance.now());
  }

  function place(now) {
    const bounds=crew.getBoundingClientRect();
    const stage=document.getElementById('app').getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    for (const w of walkers) {
      if (!w.slot.isConnected || now<w.hold) continue;
      const f=((reduce.matches?0:now/54000)+w.offset)%1*w.path.length;
      const i=Math.floor(f), t=f-i;
      const here=w.path[i], next=w.path[(i+1)%w.path.length];
      const x=here[0]+(next[0]-here[0])*t, y=here[1]+(next[1]-here[1])*t;
      w.slot.style.left=`${stage.left + stage.width*x - bounds.left}px`;
      w.slot.style.top=`${stage.top + stage.height*y - bounds.top}px`;
      w.slot.style.zIndex=String(Math.round(y*100));
      w.art.style.setProperty('--camp-facing',next[0]>=here[0]?'1':'-1');
    }
  }
  function tick(now) {
    requestAnimationFrame(tick);
    if (now-last < 50 || document.hidden || document.body.classList.contains('playing')) return;
    last=now;
    place(now);
  }
  crew.addEventListener('pointerdown',event=>{
    const walker=walkers.find(w=>w.slot.contains(event.target));
    if(walker)walker.hold=performance.now()+1300;
  });
  const observe = new MutationObserver(() => {
    if (crew.children.length !== walkers.length || [...crew.children].some(n=>!n.classList.contains('camp-walker'))) populate();
  });
  document.body.classList.add('camp-walk');
  populate();
  observe.observe(crew,{childList:true});
  document.querySelector('#campaignOpen span').textContent='출전';
  requestAnimationFrame(tick);
})();

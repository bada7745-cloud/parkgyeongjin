(function () {
  'use strict';
  const crew = document.getElementById('homeCrew');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const buildings = [
    {id:'market',name:'파도 시장',icon:'🛍',task:'장 보는 중',sign:[.52,.236],door:[.51,.30],road:[[.50,.315],[.445,.349],[.391,.409],[.415,.49]],menu:'shopEntry'},
    {id:'forge',name:'황동 공방',icon:'🔨',task:'장비 손질 중',sign:[.275,.576],door:[.315,.655],road:[[.36,.642],[.39,.57],[.424,.526]],menu:'upgradeEntry'},
    {id:'lookout',name:'별바람 관측소',icon:'🔭',task:'하늘 관측 중',sign:[.259,.246],door:[.302,.307],road:[[.333,.345],[.372,.367],[.391,.409],[.415,.49]],menu:'missionEntry'},
    {id:'mill',name:'새싹 풍차',icon:'🌾',task:'곡식 나르는 중',sign:[.759,.269],door:[.727,.335],road:[[.71,.363],[.635,.392],[.612,.45],[.565,.511]],menu:'partyEntry'},
    {id:'dock',name:'산호 선착장',icon:'⚓',task:'보급 상자 옮기는 중',sign:[.703,.506],door:[.647,.541],road:[[.62,.53],[.594,.492],[.564,.52]],menu:'outpostEntry'}
  ];
  const visitTime = 37, workStart = 26;
  const plaza = [.491,.539];
  const app=document.getElementById('app');
  const signs=document.createElement('div');
  signs.className='village-signs';
  signs.setAttribute('aria-label','웜 마을 건물');
  document.querySelector('.home-showcase').append(signs);
  const markers=buildings.map(building=>{
    const button=document.createElement('button');
    button.type='button'; button.className='village-sign';
    button.dataset.building=building.id;
    button.textContent=building.name;
    button.onclick=()=>document.getElementById(building.menu)?.click();
    signs.append(button);
    return button;
  });
  let walkers = [], last = 0;
  function populate() {
    let wallet;
    try { wallet = PCWallet.read(); } catch { return; }
    const owned = [...new Set(wallet.heroes)];
    crew.replaceChildren();
    const residents=[{id:"engineer",name:"항구 목수"},{id:"moss",name:"정원지기"},{id:"pirate",name:"나루지기"}];
    walkers = [...owned,...residents.map(r=>r.id)].map((id,index) => {
      const resident=residents[index-owned.length];
      const hero = resident?{...Critters.hero(id),name:resident.name}:Critters.hero(id);
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'home-worm-slot camp-walker';
      slot.setAttribute('aria-label',`${hero.name} 인사하기`);
      const art = document.createElement('canvas');
      art.width=160;art.height=140;
      const label=document.createElement('span');
      const name=document.createElement('b');
      name.textContent=hero.name;
      label.append(name);
      const activity=document.createElement('i');
      activity.className='village-activity';
      activity.hidden=true;
      slot.append(art,label,activity);
      crew.append(slot);
      const w={slot,art,activity,hero,index,clock:(7+index*8.3)%visitTime,phase:index*.19,level:wallet.heroLevels?.[id]||0,pose:-1,age:2,lastX:null,activityKey:null};
      slot.onclick=()=>{w.pose=(w.pose+1+Math.floor(Math.random()*3))%4;w.age=0;slot.dataset.pose=String(w.pose);window.dispatchEvent(new CustomEvent('pc:hero-interact',{detail:w.pose}));};
      return w;
    });
    crew.dataset.dense = String(owned.length>8);
    place(performance.now());
  }

  function place(now,dt=0) {
    const bounds=crew.getBoundingClientRect();
    const stage=app.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const position=(node,x,y)=>{
      node.style.left=`${stage.left + stage.width*x - bounds.left}px`;
      node.style.top=`${stage.top + stage.height*y - bounds.top}px`;
    };
    markers.forEach((node,index)=>position(node,...buildings[index].sign));
    for (const w of walkers) {
      if(!w.slot.isConnected)continue;
      w.age+=dt;
      if(w.age>=1.3){delete w.slot.dataset.pose;if(!reduce.matches)w.clock+=dt;}
      const cycle=w.clock;
      const shift=Math.floor(cycle/visitTime);
      const building=buildings[(shift+w.index)%buildings.length];
      const previous=buildings[(shift+w.index+buildings.length-1)%buildings.length];
      const elapsed=reduce.matches?workStart:cycle%visitTime;
      const working=elapsed>=workStart;
      const route=[previous.door,...previous.road,plaza,...[...building.road].reverse(),building.door];
      const lengths=route.slice(1).map((point,i)=>Math.hypot((point[0]-route[i][0])*stage.width,(point[1]-route[i][1])*stage.height));
      const progress=Math.min(1,elapsed/workStart);
      const eased=progress<.1?progress*progress/.18:progress>.9?1-(1-progress)**2/.18:(progress-.05)/.9;
      let distance=eased*lengths.reduce((sum,n)=>sum+n,0),part=0;
      while(part<lengths.length-1&&distance>lengths[part])distance-=lengths[part++];
      const here=route[part],next=route[part+1],t=working?1:Math.min(1,distance/(lengths[part]||1));
      const lane=(Math.floor(w.index/buildings.length)%4-1.5)*.019;
      const x=here[0]+(next[0]-here[0])*t+lane, y=here[1]+(next[1]-here[1])*t+(w.index%3-1)*.012;
      const xx=x*stage.width,yy=y*stage.height;
      if(w.lastX!=null&&!reduce.matches)w.phase+=Math.hypot(xx-w.lastX,yy-w.lastY)*128/(23*Math.max(24,w.slot.offsetWidth)*1.12);
      w.lastX=xx;w.lastY=yy;
      VillageGait.draw(w.art,w.hero,w.phase,reduce.matches?1:now/1000+w.index,working?building.id:'',w.age<1.3?w.pose:-1,reduce.matches?0:Math.min(1,w.age/1.3),w.level,!reduce.matches&&!working);
      position(w.slot,x,y);
      w.slot.style.zIndex=String(Math.round(y*100));
      w.art.style.setProperty('--camp-facing',next[0]>=here[0]?'1':'-1');
      const activityKey=working?building.id:'';
      if(w.activityKey!==activityKey){
        w.activityKey=activityKey;
        w.slot.dataset.job=activityKey;
        w.activity.hidden=!working;
        w.activity.textContent=working?`${building.icon} ${building.task}`:'';
        w.slot.setAttribute('aria-label',working?`${w.hero.name} · ${building.name}에서 ${building.task}`:`${w.hero.name} 이동 중 · 인사하기`);
      }
    }
  }
  function tick(now) {
    requestAnimationFrame(tick);
    if(document.hidden||document.body.classList.contains('playing')||document.querySelector('dialog[open]')||!document.getElementById('modalShade').hidden){last=now;return;}
    if(now-last<32)return;
    const dt=Math.min(.08,(now-last)/1000);last=now;place(now,dt);
    window.PCPierMotion?.(dt,reduce.matches);
  }
  const observe = new MutationObserver(() => {
    if (crew.children.length !== walkers.length || [...crew.children].some(n=>!n.classList.contains('camp-walker'))) populate();
  });
  document.body.classList.add('camp-walk');
  populate();
  observe.observe(crew,{childList:true});
  document.querySelector('#campaignOpen span').textContent='출전';
  requestAnimationFrame(tick);
})();

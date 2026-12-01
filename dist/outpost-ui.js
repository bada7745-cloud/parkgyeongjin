(function () {
  'use strict';
  const config = WormEconomy.Outpost;
  const dialog = document.createElement('dialog');
  dialog.id = 'outpostDialog';
  dialog.className = 'outpost-dialog';
  dialog.innerHTML = `<header><h2>군도 전초기지</h2><form method="dialog"><button>닫기</button></form></header>
    <nav aria-label="전초기지 메뉴"><button value="dispatch">웜 파견</button><button value="collection">수집 도감</button></nav>
    <p role="status" class="outpost-message"></p><section class="outpost-body"></section>`;
  document.body.append(dialog);
  const entry = document.createElement('button');
  entry.id = 'outpostEntry';
  entry.className = 'home-nav-card reinforcement-entry';
  entry.innerHTML = '<i aria-hidden="true">⌖</i><span><b>전초기지</b><small>파견 · 수집 도감</small></span>';
  document.getElementById('homeNavItems').append(entry);
  const body = dialog.querySelector('.outpost-body');
  const status = dialog.querySelector('.outpost-message');
  let collectionPage = 0;
  let tab = 'dispatch', selected, selectedRoute = 'reef', busy = false;

  function append(container, tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    container.append(node);
    return node;
  }
  function button(container,label,disabled,action) {
    const node = append(container,'button',label);
    node.disabled = disabled;
    node.onclick = action;
  }
  async function act(method,args,feedback) {
    if (busy) return;
    busy = true;
    try {
      const result = await PCWallet.run(method,...args);
      status.textContent = feedback(result);
      render();
    } catch (error) {
      status.textContent = error.message;
    } finally { busy = false; }
  }
  function render() {
    const s = PCWallet.read();
    const post = s.outpost || {};
    body.replaceChildren();
    dialog.dataset.view=tab==='collection'?'collection':post.active?'active':'dispatch';
    body.style.setProperty('--route-image',"url('lobby-"+({reef:'day',cloud:'dawn',ruins:'night'}[post.active?.routeId||selectedRoute])+".webp')");
    for (const control of dialog.querySelectorAll('nav button')) control.setAttribute('aria-pressed',String(control.value === tab));
    if (tab === 'collection') {
      const pageSize = matchMedia('(max-height: 480px)').matches ? 2 : 4;
      const pages = Math.max(1, Math.ceil(config.collections.length / pageSize));
      collectionPage = Math.min(collectionPage, pages - 1);
      const cards = append(body, 'div', '');
      cards.className = 'outpost-collection-grid';
      for (const group of config.collections.slice(collectionPage * pageSize, (collectionPage + 1) * pageSize)) {
        const article = append(cards,'article','');
        const owned = group.heroes.filter(id=>s.heroes.includes(id)).length;
        const claimed = post.claimed?.includes(group.id);
        const portraits=append(article,'div','');portraits.className='collection-faces';
        for(const id of group.heroes){
          const art=append(portraits,'canvas','');art.width=88;art.height=68;
          art.classList.toggle('missing',!s.heroes.includes(id));
          Critters.drawHeroPortrait(art.getContext('2d'),Critters.hero(id),88,68);
        }
        append(article,'h3',group.name+' · '+owned+'/'+group.heroes.length);
        append(article,'p',group.heroes.map(id=>`${s.heroes.includes(id)?'✓':'○'} ${Critters.hero(id).name}`).join(' · '));
        append(article,'p',`${group.coins.toLocaleString()} 코인 · 설계도 ${group.parts}개`);
        button(article,claimed?'수령 완료':'세트 보상 받기',claimed||owned!==group.heroes.length,()=>act('claimCollection',[group.id],()=> '세트 보상을 지급했습니다.'));
      }
      if (pages > 1) {
        const pager = append(body, 'div', '');
        pager.className = 'outpost-pager';
        function changePage(delta) {
          collectionPage += delta;
          render();
          const next = body.querySelectorAll('.outpost-pager button:not(:disabled)');
          (delta > 0 ? next[next.length - 1] : next[0])?.focus();
        }
        button(pager, '← 이전', collectionPage === 0, () => changePage(-1));
        append(pager, 'span', (collectionPage + 1) + ' / ' + pages);
        button(pager, '다음 →', collectionPage === pages - 1, () => changePage(1));
      }
      return;
    }
    if (post.active) {
      const mission=post.active, route=config.routes.find(r=>r.id===mission.routeId);
      const article=append(body,'article','');
      append(article,'h3',route.name);
      append(article,'p',`${Critters.hero(mission.heroId).name} · ${mission.coins} 코인 · 설계도 ${mission.parts}개 · 파견 웜 조각 1개`);
      const timer=append(article,'p','');
      timer.className='outpost-timer'; timer.dataset.ends=mission.ends;
      button(article,'탐사 보상 받기',true,()=>act('claimDispatch',[],r=>`${r.coins} 코인 · 설계도 ${r.parts}개 · ${Critters.hero(r.heroId).name} 조각 1개 지급`));
      updateTimer();
      return;
    }
    body.title='웜 강화 +1마다 파견 코인 보상 5% 증가';
    const label=append(body,'label','파견할 웜 ');
    const picker=append(label,'select','');
    if(!s.heroes.includes(selected)) selected=s.heroes[0];
    for (const id of s.heroes) {
      const option=append(picker,'option',`${Critters.hero(id).name} +${s.heroLevels?.[id]||0}`);
      option.value=id;
    }
    picker.value=selected;
    picker.onchange=()=>{ selected=picker.value; render(); body.querySelector('select')?.focus(); };
    const map = append(body,'div','');
    map.className='outpost-map';
    const art = {reef:'day',cloud:'dawn',ruins:'night'};
    for (const route of config.routes) {
      const marker=append(map,'button','');
      const selected=route.id===selectedRoute;
      marker.setAttribute('aria-pressed',String(selected));
      const image=append(marker,'img','');
      image.src='lobby-'+art[route.id]+'.webp'; image.alt='';
      append(marker,'span',route.name);
      if(s.firstClears.length<route.clears) append(marker,'span','🔒 '+route.clears+'개 클리어');
      marker.onclick=()=>{selectedRoute=route.id;render();body.querySelector('[aria-pressed=true]')?.focus();};
    }
    for (const route of config.routes.filter(route=>route.id===selectedRoute)) {
      const article=append(body,'article','');
      const locked=s.firstClears.length<route.clears;
      const portrait=append(article,'canvas','');
      portrait.width=160;portrait.height=120;portrait.className='outpost-portrait';
      Critters.drawHeroPortrait(portrait.getContext('2d'),Critters.hero(selected),160,120,s.heroLevels?.[selected]||0);
      const prize=config.reward(route,s.heroLevels?.[selected]||0);
      append(article,'h3',`${route.name} · ${route.minutes<60?`${route.minutes}분`:`${route.minutes/60}시간`}`);
      append(article,'p',`${prize.coins} 코인 · 설계도 ${prize.parts}개 · 파견 웜 조각 1개`);
      button(article,locked?`스테이지 ${route.clears}개 클리어 후 개방`:'파견 보내기',locked,()=>act('dispatchWorm',[route.id,selected],()=> '탐사를 시작했습니다.'));
    }
  }
  function updateTimer() {
    if(!dialog.open) return;
    const timer=body.querySelector('.outpost-timer');
    if (!timer) return;
    const seconds=Math.max(0,Math.ceil((Number(timer.dataset.ends)-Date.now())/1000));
    const h=Math.floor(seconds/3600), m=Math.floor(seconds%3600/60), s=seconds%60;
    timer.textContent=seconds?`남은 시간 ${h?`${h}시간 `:''}${m}분 ${s}초`:'탐사 완료';
    timer.nextElementSibling.disabled=seconds>0;
  }
  for (const control of dialog.querySelectorAll('nav button')) control.onclick=()=>{tab=control.value;status.textContent='';render();};
  entry.onclick=()=>{status.textContent='';dialog.showModal();render();};
  setInterval(updateTimer,1000);
})();

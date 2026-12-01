(function () {
  'use strict';
  const W = PCWallet;
  const config = WormEconomy.Recruitment;
  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  Critters.recruitBadge = function(id) {
    const grade = config.rarity(id);
    const badge = element('b',config.tiers[grade]?.name || '미분류','recruit-badge');
    badge.dataset.grade = grade;
    return badge;
  };
  Critters.renderRecruitment = function (body,state,action) {
    const section = element('section',null,'recruit-screen');
    const header = element('header',null,'recruit-header');
    header.append(element('h3','웜 모집'),element('p','신규 웜은 편성에 추가되고, 중복 웜은 해당 웜의 강화 조각으로 지급됩니다.'));
    const controls = element('div',null,'recruit-controls');
    for (const count of [1,10]) {
      const cost = config.costs[count];
      const button = element('button',`${count}회 모집 · ${cost.toLocaleString()} 코인`);
      button.disabled = state.coins < cost;
      button.onclick = () => action(async()=>{const results=await W.run('recruit',count);window.dispatchEvent(new CustomEvent('pc:recruit-reveal',{detail:results}));},'모집 완료 · 아래에서 결과를 확인하세요.');
      controls.append(button);
    }
    const streak = config.streak(state);
    const progress = element('progress'); progress.max=config.guarantee; progress.value=streak;
    progress.setAttribute('aria-label','에픽 이상 확정 모집까지 진행');
    header.append(controls,element('p',`에픽 이상 확정까지 최대 ${config.guarantee-streak}회`),progress);
    section.append(header);
    const results = Array.isArray(state.lastRecruit) ? state.lastRecruit.slice(0,10) : [];
    if (results.length) {
      section.append(element('h4','최근 모집 결과'));
      const grid = element('div',null,'recruit-results');
      results.forEach((result,index) => {
        if (!result || config.rarity(result.id)<0) return;
        const hero = Critters.hero(result.id);
        const card = element('article',null,'recruit-result');
        card.dataset.grade = config.rarity(hero.id);
        card.style.setProperty('--reveal-delay',`${index*45}ms`);
        const canvas = document.createElement('canvas'); canvas.width=160; canvas.height=125;
        Critters.drawHeroPortrait(canvas.getContext('2d'),hero,160,125,state.heroLevels?.[hero.id]||0);
        card.append(Critters.recruitBadge(hero.id),canvas,element('strong',hero.name),element('small',result.duplicate?`중복 · 조각 +${result.shards}`:'신규 영입'));
        if(result.guaranteed)card.append(element('small','에픽 이상 확정'));
        grid.append(card);
      });
      section.append(grid);
    }
    document.getElementById('shopOdds')?.remove();
    const rates = element('dialog'); rates.id='shopOdds';
    rates.append(element('h3','등급별·웜별 확률과 중복 보상'),element('p','같은 등급 안에서는 웜마다 등장 확률이 같습니다. 에픽 이상을 뽑으면 확정까지의 횟수가 초기화됩니다.'));
    for(const [i,tier] of config.tiers.entries()) {
      const fixed=i>=2?`${(tier.rate/22*100).toFixed(2)}%`:'0%';
      const line=element('div',null,'recruit-rate');
      line.append(element('b',`${tier.name} · 기본 ${tier.rate}% · 확정 회차 ${fixed} · 중복 조각 ${tier.shards}개`));
      const perHero=(tier.rate/tier.ids.length).toFixed(2);
      const fixedHero=i>=2?(tier.rate/22/tier.ids.length*100).toFixed(2):'0.00';
      line.append(element('p',`각 기본 ${perHero}% / 확정 ${fixedHero}% · ${tier.ids.map(id=>Critters.hero(id).name).join(', ')}`));
      rates.append(line);
    }
    const form=element('form'); form.method='dialog'; const close=element('button','닫기'); form.append(close); rates.prepend(form);
    document.body.append(rates);
    const odds=element('button','등급별·웜별 확률과 중복 보상','recruit-rates-open');
    odds.onclick=()=>rates.showModal();
    header.append(odds); body.append(section);
  };
})();

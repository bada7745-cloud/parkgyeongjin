(function (root) {
  'use strict';
  const E = root.WormEconomy;
  const tiers = [
    {name:'커먼', rate:48, shards:5, ids:['scout','bunny','iron']},
    {name:'레어', rate:30, shards:6, ids:['dragon','guardian','ninja','polar','pirate']},
    {name:'에픽', rate:16, shards:8, ids:['medic','bee','engineer','moss']},
    {name:'슈퍼 에픽', rate:5, shards:10, ids:['twin','parasite','storm','aurora']},
    {name:'레전더리', rate:1, shards:12, ids:['astral','archangel']}
  ];
  const costs = {1:1000,10:10000};
  const guarantee = 20;
  const rarity = id => tiers.findIndex(tier => tier.ids.includes(id));
  const streak = s => Number.isInteger(s.recruitStreak) ? Math.max(0,Math.min(guarantee-1,s.recruitStreak)) : 0;
  function pick(pool) {
    let roll = Math.random() * pool.reduce((sum,tier)=>sum+tier.rate,0);
    for (const tier of pool) {
      roll -= tier.rate;
      if (roll < 0) return tier;
    }
    return pool.at(-1);
  }

  const buy = E.Economy.prototype.buy;
  E.Economy.prototype.buy = function (type,id) {
    if (type === 'hero') throw Error('웜은 상점의 웜 모집에서 영입할 수 있습니다.');
    return buy.call(this,type,id);
  };

  E.Economy.prototype.recruit = function (count) {
    if (count !== 1 && count !== 10) throw Error('1회 또는 10회 모집을 선택해 주세요.');
    return this.commit(s => {
      E.normalizeGrowth(s);
      const cost = costs[count];
      if (s.coins < cost) throw Error('웜 코인이 부족합니다.');
      s.coins -= cost;
      let misses = streak(s);
      const results = [];
      for (let i=0;i<count;i++) {
        const guaranteed = misses >= guarantee-1;
        const tier = pick(guaranteed ? tiers.slice(2) : tiers);
        const grade = tiers.indexOf(tier);
        const id = tier.ids[Math.floor(Math.random()*tier.ids.length)];
        const duplicate = s.heroes.includes(id);
        if (duplicate) s.shards[id] = (s.shards[id] || 0) + tier.shards;
        else s.heroes.push(id);
        results.push({id,grade,duplicate,shards:duplicate ? tier.shards : 0,guaranteed});
        misses = grade >= 2 ? 0 : misses+1;
      }
      s.recruitStreak = misses;
      s.lastRecruit = results;
      return results;
    });
  };
  E.Recruitment = {tiers,costs,guarantee,rarity,streak};
})(globalThis);

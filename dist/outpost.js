(function (root) {
  'use strict';
  const E = root.WormEconomy;
  const routes = [
    {id:'reef',name:'산호초 정찰',minutes:30,clears:0,coins:60,parts:1},
    {id:'cloud',name:'구름 정거장 보급',minutes:180,clears:5,coins:250,parts:2},
    {id:'ruins',name:'심연 유적 탐사',minutes:480,clears:15,coins:540,parts:4}
  ];
  const collections = [
    {id:'defenders',name:'전선의 방패',heroes:['iron','guardian','moss'],coins:650,parts:3},
    {id:'strikers',name:'기습 편대',heroes:['ninja','pirate','bee'],coins:750,parts:3},
    {id:'support',name:'군도 구조대',heroes:['medic','engineer','polar'],coins:800,parts:4},
    {id:'starlight',name:'별빛 수호대',heroes:['aurora','astral','archangel'],coins:1500,parts:6}
  ];
  function record(state) {
    if (!state.outpost || typeof state.outpost !== 'object' || Array.isArray(state.outpost)) state.outpost = {};
    return state.outpost;
  }
  const clock = state => Math.max(Date.now(), state.lastTime || 0);
  const reward = (route,level) => ({coins:route.coins + Math.floor(route.coins * level / 20),parts:route.parts});

  E.Economy.prototype.dispatchWorm = function (routeId,heroId) {
    return this.commit(state => {
      const post = record(state);
      const route = routes.find(item => item.id === routeId);
      if (!route || state.firstClears.length < route.clears) throw Error('아직 개방되지 않은 탐사입니다.');
      if (post.active) throw Error('먼저 기존 탐사 보상을 수령해 주세요.');
      if (!state.heroes.includes(heroId) || !E.HEROES.some(h => h.id === heroId)) throw Error('보유한 웜을 선택해 주세요.');
      E.normalizeGrowth(state);
      const now = clock(state);
      state.lastTime = now;
      post.active = {routeId,heroId,ends:now+route.minutes*60_000,...reward(route,state.heroLevels[heroId]||0)};
      return post.active;
    });
  };
  E.Economy.prototype.claimDispatch = function () {
    return this.commit(state => {
      const post=record(state), mission=post.active, now=clock(state);
      if (!mission || now < mission.ends) throw Error('수령할 탐사 보상이 없습니다.');
      E.normalizeGrowth(state);
      state.lastTime=now;
      state.coins += mission.coins;
      state.blueprints += mission.parts;
      state.shards[mission.heroId] = (state.shards[mission.heroId]||0)+1;
      delete post.active;
      return mission;
    });
  };
  E.Economy.prototype.claimCollection = function (id) {
    return this.commit(state => {
      const post=record(state), group=collections.find(item=>item.id===id);
      post.claimed = Array.isArray(post.claimed) ? post.claimed : [];
      if (!group || post.claimed.includes(id) || !group.heroes.every(hero=>state.heroes.includes(hero))) throw Error('수령할 수집 보상이 없습니다.');
      E.normalizeGrowth(state);
      state.coins += group.coins;
      state.blueprints += group.parts;
      post.claimed.push(id);
      return group;
    });
  };
  E.Outpost = {routes,collections,clock,reward};
})(globalThis);

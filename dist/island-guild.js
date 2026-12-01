(function (root) {
  'use strict';
  const C = root.Critters;
  const E = root.WormEconomy;
  const G = C.Game.prototype;
  const create = C.createBattle;
  C.createBattle = function (options) {
    const g = create(options);
    const second = 1-g.team;
    for (const unit of g.alive(second)) unit.openingCover = true;
    g.emit('openingCover',{team:second});
    return g;
  };
  const damage = G.damage;
  G.damage = function (unit,amount,team,kind) {
    if (unit.openingCover && team===1-unit.team && !['water','fall','hazard','poison'].includes(kind)) amount *= .75;
    return damage.call(this,unit,amount,team,kind);
  };
  const nextTurn = G.nextTurn;
  G.nextTurn = function () {
    nextTurn.call(this);
    if (this.phase==='ended' || this.turn!==2 || !this.alive(this.team).some(u=>u.openingCover)) return;
    for (const unit of this.units) unit.openingCover = false;
    this.fuel += 20;
    this.emit('openingBoost',{team:this.team});
  };

  const cards = [
    {id:'rescue',icon:'✚',name:'귀환 완료',goal:'전원 생존으로 스테이지 승리 2회',total:2,coins:340,marks:1,test:r=>r.survivors===(r.teamSize||3)},
    {id:'boss',icon:'♜',name:'수문장 추적',goal:'보스 스테이지 승리 1회',total:1,coins:400,marks:1,test:r=>r.bossDefeated===true},
    {id:'rope',icon:'⌁',name:'공중 구조대',goal:'로프를 연결한 전투에서 승리 2회',total:2,coins:320,marks:1,test:r=>r.rope>0},
    {id:'speed',icon:'⏱',name:'신속 출동',goal:'기준 턴 이내에 스테이지 승리 2회',total:2,coins:340,marks:1,test:r=>r.turns<=C.STAGES[r.stage]?.par},
    {id:'range',icon:'◎',name:'포격 실험',goal:'피해 400 이상을 입힌 전투에서 승리 2회',total:2,coins:360,marks:1,test:r=>r.damage>=400},
    {id:'bat',icon:'★',name:'홈런 작전',goal:'배트로 적을 맞히고 승리 1회',total:1,coins:360,marks:1,test:r=>r.batHits>0}
  ];
  const albums = [
    {id:'copper',name:'동빛 나침반',needed:3,blueprints:2},
    {id:'silver',name:'은빛 함선',needed:8,blueprints:4},
    {id:'gold',name:'금빛 군도 문장',needed:15,blueprints:6}
  ];
  function board(s,now) {
    const week = E.periods(Math.max(now,s.lastTime||0)).weekly;
    const number = Math.floor(Date.parse(week+'T00:00:00Z')/604800000);
    const saved = s.guild || {};
    const weekly = saved.week===week ? saved.weekly||{} : {};
    return {week,weekly,marks:saved.marks||0,album:saved.album||{},
      cards:[0,1,2].map(i=>cards[((number+i)%cards.length+cards.length)%cards.length])};
  }
  function save(s,b) {
    s.guild={week:b.week,weekly:b.weekly,marks:b.marks,album:b.album};
  }
  E.IslandGuild = {board,albums};
  E.applyGuildBattle = function (s,r,now) {
    const b=board(s,now);
    for (const card of b.cards) {
      if (card.test(r)) {
        const current=b.weekly[card.id]||{count:0,claimed:false};
        current.count=Math.min(card.total,current.count+1);
        b.weekly[card.id]=current;
      }
    }
    save(s,b);
  };
  E.Economy.prototype.claimGuild = function(id,now=Date.now()) {
    return this.commit(s=>{
      const b=board(s,now);
      const card=b.cards.find(c=>c.id===id);
      const current=b.weekly[id];
      if (!card || !current || current.claimed || current.count<card.total) throw Error('아직 받을 수 없는 의뢰입니다.');
      current.claimed=true;
      s.lastTime=Math.max(now,s.lastTime||0);
      s.coins+=card.coins;
      b.marks+=card.marks;
      save(s,b);
      return card.coins;
    });
  };
  E.Economy.prototype.claimGuildAlbum = function(id,now=Date.now()) {
    return this.commit(s=>{
      const b=board(s,now);
      const medal=albums.find(m=>m.id===id);
      if (!medal || b.album[id] || b.marks<medal.needed) throw Error('아직 받을 수 없는 훈장입니다.');
      b.album[id]=true;
      s.lastTime=Math.max(now,s.lastTime||0);
      s.blueprints=(s.blueprints||0)+medal.blueprints;
      save(s,b);
      return medal.blueprints;
    });
  };
})(globalThis);

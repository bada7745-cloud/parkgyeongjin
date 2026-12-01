(function (root) {
  'use strict';
  const C = root.Critters;
  const E = root.WormEconomy;
  const {Game, STAGES, THEMES, WEAPONS} = C;
  C.defaultTeamSize = 4;

  E.HEROES.push(
    {id:'bulwark',name:'철벽 대장',hp:124,attack:.97,guard:1,color:'#a9d9ff',shade:'#35518b',style:'iron',skill:'체력 124 · 적의 첫 공격 1회 방어'},
    {id:'sparkpilot',name:'별불 조종사',hp:102,attack:1.06,fuel:145,regen:4,color:'#ffc979',shade:'#a54177',style:'storm',skill:'이동력 145 · 자기 차례마다 체력 4 회복'}
  );
  E.Recruitment.tiers[2].ids.push('bulwark');
  E.Recruitment.tiers[3].ids.push('sparkpilot');

  for (const weapon of [
    {id:'icecomet',kind:'frost',name:'빙결 혜성탄',price:950,damage:49,radius:72,wind:.24,ammo:2,fuse:0,color:'#77eaff',minTurn:2,short:'팀 2번째 차례부터 · 피격 웜의 다음 차례 이동력을 절반으로 감소'},
    {id:'amber',kind:'sticky',name:'호박 점착탄',price:1100,damage:62,radius:83,wind:.34,ammo:2,fuse:1.7,color:'#ffae55',minTurn:3,short:'팀 3번째 차례부터 · 지형에 붙고 발사 1.7초 뒤 폭발'}
  ]) {
    E.SHOP_WEAPONS.push({...weapon,index:WEAPONS.length});
    WEAPONS.push({...weapon,shop:true});
  }

  const regions = [
    ['유리빛 관측소','#192547','#8d6192','#516ba4','#636095','#e1aaf0','gravity',.8,'발판 사이에서 빙결 혜성탄의 이동 방해를 조심하세요.'],
    ['붉은 모래 정거장','#623851','#f9bb83','#97546d','#a65b4c','#ffd386','wind',18,'강풍이 부는 낮은 지대에서는 점착탄과 로프가 유용합니다.'],
    ['별개울 협곡','#06283e','#4aab9e','#25787e','#3d6871','#98ecc9','regen',3,'매 턴 회복을 활용하고 적 포격에 대비해 흩어지세요.'],
    ['새벽의 계단','#25335d','#f19a9c','#686ba1','#765984','#f2beaf','jump',1.2,'계단과 공중 발판을 타고 방어형 적의 사각으로 이동하세요.'],
    ['극광의 심장','#101833','#4d798e','#244964','#4d577e','#85ffe3','calm',0,'거대 보스의 경고 구역을 벗어나며 호위 웜을 상대하세요.']
  ];
  const fieldLabels = {gravity:'저중력',wind:'강풍',regen:'매 턴 회복',jump:'점프 강화',calm:'보스 전투'};
  for (const [n,[name,sky1,sky2,sea,earth,grass,type,value,tip]] of regions.entries()) {
    const id = STAGES.length;
    const seed = 78037+n*2053;
    THEMES.push({id:'aurora-'+id,name,label:name,sky:[sky1,sky2],sea,earth,grass,seed});
    const stage = {id,name,theme:THEMES.length-1,layout:id,seed,difficulty:'hard',turnTime:45,enemyHP:132+n*3,par:54+n*2,
      unlock:null,rewardText:'코인 + 랜덤 조각',tip,field:{type,value,label:fieldLabels[type]}};
    if (n===4) {
      stage.boss = {name:'극광 수문장 루멘',title:'극광의 심장을 지키는 거대 웜',kind:'storm',hp:465,attack:1.16,color:'#7be1d4',hint:'착탄 경고가 뜨면 발판을 옮기세요.'};
      C.BOSSES.push(stage.boss);
    }
    STAGES.push(stage);
  }

  const enemyGroups = [
    {heroes:['iron','bunny'],signature:'bat'},
    {heroes:['polar','medic'],signature:'frost'},
    {heroes:['guardian','moss'],signature:'prism'},
    {heroes:['engineer','ninja','storm'],signature:'homing'},
    {heroes:['parasite','pirate','aurora'],signature:'carpet'},
    {heroes:['archangel','bulwark','polar'],signature:'icecomet'},
    {heroes:['sparkpilot','moss','engineer'],signature:'amber'},
    {heroes:['storm','bulwark','parasite'],signature:'carpet'}
  ];

  const createBattle = C.createBattle;
  C.createBattle = function (options={}) {
    const g = createBattle({...options,teamSize:4});
    if (!Number.isInteger(g.options.stage)) return g;
    const stage = g.options.stage;
    const group = enemyGroups[Math.floor(stage/5)%enemyGroups.length];
    const specialCount = stage<5?1:stage<15?2:3;
    const enemyUnits = g.units.filter(u=>u.team===1&&!u.isBoss);
    for (const [slot,u] of enemyUnits.slice(0,specialCount).entries()) {
      const hero = C.hero(group.heroes[(slot+stage)%group.heroes.length]);
      const hp = Math.round(u.maxHP*.68+hero.hp*.32);
      Object.assign(u,{character:hero.id,name:hero.name,hp,maxHP:hp,attack:hero.attack,guardCharges:hero.guard||0,skin:hero.color,skinShade:hero.shade});
    }
    const variants = ['prism','amber','icecomet','homing','carpet'];
    const lighthouseGear=['homing','amber','prism','icecomet','carpet'];
    const signatureId = stage>=40 ? lighthouseGear[stage-40] : stage>=35 ? variants[stage-35] : group.signature;
    const signature = WEAPONS.findIndex(w=>w.id===signatureId);
    if (signature>=0) {
      g.options.enemySignature = signature;
      g.ammo[1][signature] = stage<10?1:2;
    }
    return g;
  };

  const aiShoot = Game.prototype.aiShoot;
  Game.prototype.aiShoot = function () {
    const signature = this.options.enemySignature;
    const weapon = WEAPONS[signature];
    if (this.team===1 && C.isTargetedWeapon(weapon) && !this.weaponLock(signature)) {
      const allies = this.alive(this.team);
      const enemies = this.alive(1-this.team);
      const targets = enemies.filter(u=>allies.every(a=>Math.abs(a.x-u.x)>weapon.radius+145));
      if (targets.length) {
        this.input = 0;
        this._aiWalking = false;
        this.weapon = signature;
        this.strikeTarget = {x:targets[0].x,y:targets[0].y};
        if (this.fire(this.angle,65,true)) return true;
        this.strikeTarget = null;
      }
    }
    return aiShoot.call(this);
  };
})(globalThis);

(function(){
  'use strict';
  const C=Critters,G=C.Game.prototype;
  const specs=[
    ['첫 울림','황동 나루','#67d9bc',x=>622+42*Math.sin(x/144)],
    ['물 위의 음계','계단식 수문','#92d3ee',x=>680-34*Math.floor((800-Math.abs(x-800))/145)],
    ['바람이 뒤집힌 다리','쌍둥이 종루','#c5a8ff',x=>650-120*Math.exp(-((x-470)**2)/23000)-120*Math.exp(-((x-1140)**2)/23000)],
    ['메아리의 심연','가라앉은 합창석','#ffaa91',x=>625+46*Math.sin(x/94)+(Math.abs(x-800)<66?160:0)],
    ['침묵의 지휘자','폭풍 오르간','#ffcf80',x=>640-96*Math.exp(-((x-800)**2)/57000)+32*Math.cos(x/81)]
  ];
  const field=['calm','regen','wind','jump','calm'],values=[0,4,20,1.15,0];
  const first=45;
  const tips=['금빛 낙뢰 예고선을 확인하세요.','접지봉에 다가가면 예고된 낙뢰가 꺼집니다.','반대편 공명종 가까이에서 포탄을 터뜨리면 표적이 바뀝니다.','협곡 너머 발판에서 공명종을 노리세요.','보스의 체력이 절반이 되면 낙뢰가 두 갈래로 떨어집니다.'];
  specs.forEach(([title,name,tint],i)=>{
    const id=first+i,theme=C.THEMES.length,seed=850070+971*i;
    C.THEMES.push({id:'organ-'+i,name,label:name,sky:['#343d72',tint],sea:'#375b88',earth:'#625572',grass:tint,seed});
    const stage={id,name:title,theme,layout:id,seed,turnTime:45,difficulty:i<2?'normal':'hard',enemyHP:120+i*4,par:55+i*3,tip:tips[i],rewardText:'코인 · 공명 훈장',unlock:null,field:{type:field[i],value:values[i],label:name}};
    if(i===4){stage.boss={name:'청동 악장 칸토',title:'분노 시 이중 낙뢰를 지휘한다',hp:440,attack:1.14,color:'#edc681',kind:'cantor'};C.BOSSES.push(stage.boss);}
    C.STAGES.push(stage);
  });
  function number(g){return g.options.layout-first;}
  C.isOrgan=g=>Number.isInteger(number(g))&&number(g)>=0&&number(g)<5;
  const terrain=G.makeTerrain;
  G.makeTerrain=function(){
    terrain.call(this);if(!C.isOrgan(this))return;
    const n=number(this);this.mask.fill(0);this.structures=[];
    for(let x=0;x<C.W;x++){const y=Math.round(specs[n][3](x));this.heights[x]=y;for(let j=y;j<C.H;j++)this.mask[j*C.W+x]=1;}
    const platforms=[[[350,460,145],[1030,455,150]],[[280,496,130],[590,423,156],[940,370,125]],[[465,346,150],[1000,346,150],[740,425,110]],[[270,442,125],[595,392,138],[855,420,140],[1230,366,120]],[[280,430,144],[620,370,130],[842,370,130],[1190,430,144]]][n];
    for(const [x,y,w] of platforms){this.structures.push({x,y,w,h:14,material:1});for(let j=y;j<y+14;j++)this.mask.fill(1,j*C.W+x,j*C.W+x+w);}
  };
  // Only the player's aiming turn can arm or change a strike. Save state lives with battle stats.
  const step=G.step;
  G.step=function(dt){
    if(C.isOrgan(this)&&!this.paused&&this.phase==='aim'&&this.team===0&&this.active?.hp>0){
      const s=this.stats.organ??={count:0,cancelled:0,returned:0,last:-1};
      if(!s.pulse&&s.last!==this.turn){
        s.last=this.turn;s.count++;
        const hero=this.active,x=hero.x,side=x<C.W/2?1:-1;
        let rod;
        for(const dx of [90,72,62,-76,-60]){
          const rx=C.clamp(Math.round(x+dx*side),30,C.W-30),ry=this.surface(rx)-17;
          if(ry<this.water-20&&Math.abs(ry-hero.y)<136){rod={x:rx,y:ry};break;}
        }
        rod??={x:C.clamp(x+65*side,24,C.W-24),y:hero.y-15};
        const bx=C.clamp(Math.round(x+side*(260+number(this)*16)),60,C.W-61);
        const targets=[{x,y:hero.y}];
        const boss=this.units[this.chapterState?.bossId];
        if(boss?.bossKind==='cantor'&&boss.bossPhase===2){const ally=this.alive(0).filter(u=>u.id!==hero.id).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];if(ally)targets.push({x:ally.x,y:ally.y});}
        s.pulse={targets,rod,bell:{x:bx,y:Math.min(this.surface(bx)-32,hero.y+25)},mode:'armed'};
        this.emit('message',{text:'낙뢰 예고! 피하거나 접지봉에 접근 · 공명종 타격 시 반격'});
      }
      const p=s.pulse;
      if(p?.mode==='armed'&&Math.hypot(this.active.x-p.rod.x,this.active.y-p.rod.y)<35){p.mode='ground';s.cancelled++;this.emit('message',{text:'접지 성공 · 이번 낙뢰가 소멸했습니다.'});}
    }
    return step.call(this,dt);
  };
  const flight=G.projectileStep;
  G.projectileStep=function(dt){
    const p=this.projectile,bell=this.stats?.organ?.pulse?.bell;
    if(!p||!bell||this.stats.organ.pulse.mode!=='armed'||this.units[p.owner]?.team!==0)return flight.call(this,dt);
    const x=p.x,y=p.y;
    flight.call(this,dt);
    if(this.projectile!==p)return;
    const dx=p.x-x,dy=p.y-y,f=C.clamp(((bell.x-x)*dx+(bell.y-y)*dy)/(dx*dx+dy*dy||1),0,1);
    if(Math.hypot(x+dx*f-bell.x,y+dy*f-bell.y)<=19){p.x=x+dx*f;p.y=y+dy*f;this.explode(p);}
  };
  const explode=G.explode;
  G.explode=function(p){
    const s=this.stats?.organ,pulse=s?.pulse,owner=this.units[p.owner];
    if(pulse?.mode==='armed'&&owner?.team===0&&Math.hypot(p.x-pulse.bell.x,p.y-pulse.bell.y)<=80){
      const enemy=this.alive(1).sort((a,b)=>Math.hypot(a.x-pulse.bell.x,a.y-pulse.bell.y)-Math.hypot(b.x-pulse.bell.x,b.y-pulse.bell.y))[0];
      if(enemy){pulse.mode='counter';pulse.targets=[{x:enemy.x,y:enemy.y}];s.returned++;this.emit('message',{text:'공명 반전! 적 위치로 낙뢰를 돌립니다.'});}
    }
    return explode.call(this,p);
  };
  const next=G.nextTurn;
  G.nextTurn=function(){
    const s=this.stats?.organ,p=s?.pulse;
    if(p&&this.team===0&&!this.paused&&this.phase!=='ended'){
      s.pulse=null;
      if(p.mode!=='ground'){
        for(const target of p.targets){
          for(const u of this.alive()){if(Math.hypot(u.x-target.x,u.y-target.y)<68)this.damage(u,p.mode==='counter'?27:19,p.mode==='counter'?0:1,'hazard');}
          this.emit('organBolt',target);
        }
        this.checkWin();if(this.phase==='ended')return;
      }
    }
    return next.call(this);
  };
  const warn=G.warnStrike;
  G.warnStrike=function(boss){if(boss&&this.units[this.chapterState?.bossId]?.bossKind==='cantor')return;return warn.call(this,boss);};
  const medal=C.lighthouseMedal;C.lighthouseMedal=g=>C.isOrgan(g)?!!(g.stats.organ?.cancelled&&g.stats.organ?.returned):medal(g);
  const trial=C.lighthouseTrial;C.lighthouseTrial=id=>id>=45&&id<=49?'한 전투에서 접지와 공명 반전 모두 성공':trial(id);
})();

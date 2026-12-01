(function(root){
  'use strict';
  const C=root.Critters;
  const {Game,STAGES,THEMES,W,H}=C;
  const first=40;
  const maps=[
    ['부서진 항구','#27445b','#f4a678','#57658f','#4c5d62','#9cb49a','강풍과 움직이는 다리', '움직이는 다리에서 로프로 건너가 직격을 노리세요.','wind',14],
    ['밀물의 선착장','#24416f','#f7cb93','#56799b','#675953','#b7bd91','왕복하는 나룻배', '배가 접안할 때 올라타고 적 둘이 모이는 순간을 노리세요.','calm',0],
    ['안개 등대','#385566','#bccdd7','#647889','#484b69','#91baa9','등대에 접근해 발판 열기', '중앙 등대에 접근한 뒤 드러난 발판에 로프를 거세요.','calm',0],
    ['빛줄기 수로','#223555','#bfb0df','#526c8c','#655777','#a4b4af','등대 점등과 숨은 지름길', '수로 중앙의 등대를 밝히고 공중에서 두 적을 노리세요.','jump',1.15],
    ['마지막 등대','#211d3c','#ed9d8f','#53547d','#67516d','#edb999','등대 수호자 · 예고 구역 붕괴', '붉은 표시 밖으로 이동하세요. 다음 차례에 그 지형이 무너집니다.','calm',0]
  ];
  for(const [n,[name,a,b,sea,earth,grass,label,tip,type,value]] of maps.entries()){
    const id=first+n,seed=98641+n*1931;
    THEMES.push({id:'lighthouse-'+id,name,label:name,sky:[a,b],sea,earth,grass,seed});
    const stage={id,name,theme:THEMES.length-1,layout:id,seed,turnTime:45,difficulty:'hard',enemyHP:137+n*3,par:58+n*2,tip,rewardText:'코인 + 랜덤 조각',unlock:null,field:{type,value,label}};
    if(n===4){
      stage.boss={name:'등대 수호자 네라',title:'경고등이 켜진 지형을 무너뜨리는 수호자',hp:490,attack:1.17,color:'#dbb5ea',kind:'lighthouse'};
      C.BOSSES.push(stage.boss);
    }
    STAGES.push(stage);
  }
  const stageIndex=g=>(g.options.layout??-1)-first;
  const makeTerrain=Game.prototype.makeTerrain;
  Game.prototype.makeTerrain=function(){
    makeTerrain.call(this);
    const n=stageIndex(this);
    if(n<0||n>=maps.length)return;
    for(let x=0;x<W;x++){
      const channel=Math.abs(x-800);
      const base= n===0 ? 602+18*Math.sin(x/97) : n===1 ? 629+20*Math.cos(x/75) : n===2 ? 625+28*Math.cos(x/125) : n===3 ? 656-35*Math.cos(x/125) : 650-48*Math.cos(x/190);
      const y=Math.floor(n<2&&channel<(n===0?121:153)?822:base);
      this.heights[x]=y;
      for(let py=0;py<H;py++)this.mask[py*W+x]=py>=y?1:0;
    }
    this.structures=[];
    const ledges=[[234,386,145],[484,447,154],[1035,424,150],[1290,368,118]];
    for(const [x,y,w]of ledges){
      const s={x,y:y+n%3*15,w,h:15,material:n};
      this.structures.push(s);
      for(let py=s.y;py<s.y+s.h;py++)this.mask.fill(1,py*W+x,py*W+x+w);
    }
  };
  function bridges(g,time=g.elapsed){
    const n=stageIndex(g);
    if(n===0)return [{x:710+100*Math.sin(time*.66),y:565,w:170,h:13}];
    if(n===1)return [{x:616+203*Math.sin(time*.51),y:592,w:140,h:15}];
    if(g.stats.lighthouseLit&&(n===2||n===3))return [{x:615,y:470,w:142,h:12},{x:847,y:390,w:155,h:12}];
    return [];
  }
  const solid=Game.prototype.solid;
  Game.prototype.solid=function(x,y){
    if(solid.call(this,x,y))return true;
    return Boolean(this.lighthousePlatforms?.some(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h));
  };
  const build=C.createBattle;
  C.createBattle=function(options){
    const g=build(options);
    if(stageIndex(g)>=0)g.lighthousePlatforms=bridges(g);
    return g;
  };
  const restore=Game.restore;
  Game.restore=function(data){
    const g=restore(data);
    if(g&&stageIndex(g)>=0)g.lighthousePlatforms=bridges(g);
    return g;
  };
  const step=Game.prototype.step;
  Game.prototype.step=function(dt=C.STEP){
    const n=stageIndex(this);
    if(n<0||this.paused||this.phase==='ended')return step.call(this,dt);
    const before=this.lighthousePlatforms||[];
    if((n===2||n===3)&&!this.stats.lighthouseLit&&this.team===0&&this.phase==='aim'&&this.active.hp>0&&Math.abs(this.active.x-800)<105&&this.active.y>510){
      this.stats.lighthouseLit=true;
      this.emit('message',{text:'등대 점등! 숨은 발판이 열렸습니다.'});
    }
    if(n<2){
      this.lighthousePlatforms=bridges(this,this.elapsed+C.clamp(dt,0,.05));
      for(const u of this.alive()){
        const i=before.findIndex(p=>u.grounded&&u.x>=p.x&&u.x<p.x+p.w&&Math.abs(u.y+18-p.y)<3);
        if(i>=0)u.x+=this.lighthousePlatforms[i].x-before[i].x;
      }
    }else this.lighthousePlatforms=bridges(this);
    return step.call(this,dt);
  };
  const warn=Game.prototype.warnStrike;
  Game.prototype.warnStrike=function(boss){
    const marks=this.chapterState?.marks;
    const count=marks?.length;
    warn.call(this,boss);
    if(!boss||stageIndex(this)!==4)return;
    const added=marks?.slice(count)||[];
    for(const [i,m] of added.entries()){
      if(i===0&&this.active.team===0){
        m.x=this.active.x;
        m.y=this.active.y+18;
      }else if(i===1&&Math.abs(m.x-added[0].x)<90){
        m.x=C.clamp(added[0].x+(added[0].x<800?110:-110),70,W-70);
        m.y=this.surface(m.x);
      }
      m.r=81;
      m.damage=30;
    }
  };
  const resolve=Game.prototype.resolveStrikes;
  Game.prototype.resolveStrikes=function(){
    if(stageIndex(this)===4&&this.units[this.chapterState?.bossId]?.hp>0){
      for(const m of this.chapterState.marks)if(m.kind==='lighthouse'&&m.due<=this.turn){
        this.crater(m.x,m.y,61);
        this.emit('barrelBlast',{x:m.x,y:m.y});
      }
    }
    return resolve.call(this);
  };
  const emit=Game.prototype.emit;
  Game.prototype.emit=function(type,data={}){
    if(type==='ropeAttach'&&this.team===0&&this.stats)this.stats.lighthouseRopeTurn=this.turn;
    return emit.call(this,type,data);
  };
  C.lighthouseTrial=id=>id>=40&&id<45 ? (id%2===0?'로프를 건 차례에 적 직격':'한 발로 적 2마리 명중') : '';
  C.lighthouseMedal=g=>g.options.stage>=40&&g.options.stage<45&&Boolean(g.options.stage%2===0?g.stats.lighthouseRopeHit:g.stats.lighthouseDoubleHit);
})(globalThis);

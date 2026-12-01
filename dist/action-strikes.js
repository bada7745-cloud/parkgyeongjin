(function () {
  'use strict';
  const C=Critters;
  const G=C.Game.prototype;
  const explode=G.explode;
  G.explode=function(projectile) {
    const prior=this.actionProjectile;
    this.actionProjectile=projectile;
    try{return explode.call(this,projectile);}
    finally{this.actionProjectile=prior;}
  };
  const damage=G.damage;
  G.damage=function(unit,amount,team,kind) {
    const before=unit.hp;
    const result=damage.call(this,unit,amount,team,kind);
    const dealt=before-unit.hp;
    if(dealt<=0||team!==1-unit.team||['water','fall','poison','hazard'].includes(kind))return result;
    const p=this.actionProjectile;
    const owner=this.units[p?.owner];
    const direct=p?.directHit===unit.id&&Math.hypot(p.x-unit.x,p.y-unit.y)<53;
    if(p&&team===0&&C.lighthouseTrial?.(this.options.stage)){
      p.lighthouseTargets??=new Set();
      p.lighthouseTargets.add(unit.id);
      if(p.lighthouseTargets.size>=2)this.stats.lighthouseDoubleHit=true;
      if(direct&&this.stats.lighthouseRopeTurn===this.turn)this.stats.lighthouseRopeHit=true;
    }
    const distant=owner&&Math.abs(owner.x-p.x)>530&&dealt>=15;
    const turn=this.actionHits??={turn:this.turn,teams:[new Set(),new Set()]};
    if(turn.turn!==this.turn){turn.turn=this.turn;turn.teams.forEach(hits=>hits.clear());}
    const hits=turn.teams[team];
    const newTarget=!hits.has(unit.id);
    hits.add(unit.id);
    const label=unit.hp<=0?'격파!':newTarget&&hits.size>=2?hits.size+'연쇄 명중!':direct?(p.bounces?'도탄 직격!':'직격!'):distant?'장거리 명중!':'';
    if(label){
      this.stats.actionStrikes??=[0,0];
      this.stats.actionStrikes[team]++;
      this.emit('actionStrike',{team,label,rank:unit.hp<=0||hits.size>=2?2:1,x:unit.x,y:unit.y-12});
    }
    return result;
  };
  const R=CritterRenderer.prototype;
  const event=R.event;
  R.event=function(e) {
    event.call(this,e);
    if(e.type!=='actionStrike')return;
    const color=e.team===0?'#ffe6a2':'#ffb8af';
    this.texts.push({text:e.label,x:e.x,y:e.y-86,life:1.3,color});
    if(this.reduced)return;
    this.rings.push({x:e.x,y:e.y,r:e.rank===2?76:49,life:.43,max:.43});
    for(let i=0;i<(e.rank===2?15:8);i++){
      const a=i*2.39996;
      const speed=85+i%5*30;
      this.fx.push({x:e.x,y:e.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:.43,max:.43,size:2+i%3,color,type:'debris'});
    }
  };
})();

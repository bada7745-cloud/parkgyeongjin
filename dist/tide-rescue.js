(function(){
  'use strict';
  const C=Critters,G=C.Game.prototype,R=CritterRenderer.prototype;
  const step=G.step;
  G.step=function(dt){
    const id=this.options.stage;
    if(Number.isInteger(id)&&id>=0&&id<45&&id%5===1&&this.options.mode==='ai'&&!this.paused&&this.team===0&&this.phase==='aim'&&this.active?.hp>0&&!this.stats.tideRescued){
      let marker=this.stats.tideMarker;
      if(!marker){
        const x0=Math.round(this.active.x),toward=x0<C.W/2?1:-1;
        for(const offset of [100,76,60,-75,-56]){
          const x=Math.max(24,Math.min(C.W-24,x0+toward*offset)),y=this.heights[x]-20;
          if(y>40&&y<C.H-55){marker=this.stats.tideMarker={x,y};break;}
        }
        if(!marker)marker=this.stats.tideMarker={x:x0,y:this.active.y-55};
        this.emit('message',{text:'조난 신호! 금빛 구조 부표에 접근하세요.'});
      }
      if(Math.hypot(marker.x-this.active.x,marker.y-this.active.y)<42){
        this.stats.tideRescued=true;this.emit('pierRescue',{x:marker.x,y:marker.y});this.emit('message',{text:'구조 완료! 이번 전투에서 승리하면 구조 기록이 남습니다.'});
      }
    }
    return step.call(this,dt);
  };
  const event=R.event;
  R.event=function(e){
    event.call(this,e);
    if(e.type!=='pierRescue')return;
    this.texts.push({text:'구조 신호 수신',x:e.x,y:e.y-40,life:1.3,color:'#fff4b1'});
    if(this.reduced)return;
    this.rings.push({x:e.x,y:e.y,r:54,life:.6,max:.6});
    for(let i=0;i<12;i++){const a=i*Math.PI/6;this.fx.push({x:e.x,y:e.y,vx:Math.cos(a)*65,vy:Math.sin(a)*55-42,life:.65,max:.65,size:3,color:i%2?'#ffce7c':'#a5f2e6',type:'debris'});}
  };
  const deco=R.decorations;
  R.decorations=function(k,back){
    deco.call(this,k,back);
    const m=this.game?.stats?.tideMarker;if(this.lobby||back||!m||this.game.stats.tideRescued)return;
    k.save();k.translate(m.x,m.y+(this.reduced?0:Math.sin(this.time*3)*2));
    k.strokeStyle='#fff0a1';k.lineWidth=1.5;k.beginPath();k.arc(0,0,21+(this.reduced?0:Math.sin(this.time*3)*2),0,7);k.stroke();
    k.lineWidth=6;k.strokeStyle='#f88b59';k.beginPath();k.arc(0,0,12,0,7);k.stroke();k.strokeStyle='#fff1c5';for(let j=0;j<4;j++){k.beginPath();k.arc(0,0,12,j*Math.PI/2,j*Math.PI/2+.65);k.stroke();}
    k.fillStyle='#fff6a6';k.beginPath();k.moveTo(0,-18);k.lineTo(-5,-25);k.lineTo(5,-25);k.fill();k.restore();
  };
  WormEconomy.recordTideRescue=function(s,r,rewards){
    if(!r.tideRescued||r.stage>=45||r.stage%5!==1)return;
    s.tideRescues??={};if(s.tideRescues[r.stage])return;
    s.tideRescues[r.stage]=true;s.coins+=90;rewards.push({title:'조난 부표 구조',coins:90,tokens:0});
  };
})();

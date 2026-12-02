(function(){
  'use strict';
  const C=Critters,R=CritterRenderer.prototype;
  const picture=new Image();picture.src='storm-organ.webp';
  const bg=R.background;
  R.background=function(k){
    if(this.lobby||!C.isOrgan(this.game)||!picture.naturalWidth)return bg.call(this,k);
    const w=this.width,h=this.height,scale=Math.max(w/picture.width,h/picture.height);
    k.drawImage(picture,(w-picture.width*scale)/2,(h-picture.height*scale)/2,picture.width*scale,picture.height*scale);
    k.fillStyle='#29365325';k.fillRect(0,0,w,h);
    if(!this.reduced){k.strokeStyle='#d4f8ff66';k.lineWidth=1;k.beginPath();for(let i=0;i<24;i++){const x=(i*317+this.time*37)%w,y=(i*199+this.time*95)%h;k.moveTo(x,y);k.lineTo(x-3,y+8);}k.stroke();}
  };
  const deco=R.decorations;
  R.decorations=function(k,back){
    deco.call(this,k,back);if(back||this.lobby)return;
    const p=this.game.stats?.organ?.pulse;if(!p)return;
    k.save();const time=this.reduced?0:this.time;
    function label(x,y,text){k.font='bold 14px sans-serif';k.textAlign='center';k.strokeStyle='#253046';k.lineWidth=3;k.strokeText(text,x,y);k.fillStyle='#fff4d5';k.fillText(text,x,y);}
    const {rod,bell}=p;
    k.strokeStyle='#b1fff2';k.lineWidth=3;k.beginPath();k.moveTo(rod.x,rod.y+13);k.lineTo(rod.x,rod.y-12);for(const dx of [-7,7]){k.moveTo(rod.x,rod.y-7);k.lineTo(rod.x+dx,rod.y-14);}k.stroke();
    label(rod.x,rod.y-22,p.mode==='ground'?'접지 완료':'접지봉');
    k.translate(bell.x,bell.y);k.rotate(Math.sin(time*2.7)*.12);k.fillStyle='#f3be6f';k.beginPath();k.moveTo(-14,6);k.quadraticCurveTo(-9,3,-9,-5);k.bezierCurveTo(-9,-19,9,-19,9,-5);k.quadraticCurveTo(9,3,14,6);k.closePath();k.fill();k.fillStyle='#fff1b3';k.fillRect(-15,5,30,3);k.beginPath();k.arc(0,11,3,0,7);k.fill();k.rotate(-Math.sin(time*2.7)*.12);label(0,-24,'공명종');k.translate(-bell.x,-bell.y);
    if(p.mode!=='ground')for(const t of p.targets){const color=p.mode==='counter'?'#8bffe4':'#ffb387';k.fillStyle=p.mode==='counter'?'#70ffcc1a':'#ff805d20';k.strokeStyle=color;k.lineWidth=2;k.setLineDash([9,6]);k.beginPath();k.arc(t.x,t.y,68,0,7);k.fill();k.stroke();k.setLineDash([]);label(t.x,t.y-78,p.mode==='counter'?'↯ 반격':'↯ 턴 종료 낙뢰');}
    k.restore();
  };
  const event=R.event;R.event=function(e){event.call(this,e);if(e.type==='organBolt'){this.organArc={x:e.x,y:e.y,until:this.time+.48};this.rings.push({x:e.x,y:e.y,r:68,life:.48,max:.48});}};
  const effects=R.effects;R.effects=function(k,dt){effects.call(this,k,dt);const p=this.organArc;if(this.lobby||!C.isOrgan(this.game)||!p||this.time>=p.until||this.reduced)return;k.save();k.lineJoin='round';k.beginPath();k.moveTo(p.x-50,p.y-290);k.lineTo(p.x+4,p.y-211);k.lineTo(p.x-21,p.y-206);k.lineTo(p.x+16,p.y-120);k.lineTo(p.x-7,p.y-111);k.lineTo(p.x,p.y);k.strokeStyle='#baaaff';k.lineWidth=9;k.stroke();k.strokeStyle='#fff9dc';k.lineWidth=3;k.stroke();k.restore();};
  const scene=document.getElementById('storyScene'),show=C.storyScene.show;
  C.storyScene.show=function(id,...args){scene.classList.toggle('organ-story',id>=45&&id<50);return show.call(this,id,...args);};
  const trial=document.createElement('button');trial.id='organTrial';trial.textContent='폭풍 전장 체험';trial.onclick=()=>window.dispatchEvent(new Event('pc:organ-trial'));
  document.querySelector('.home-play').prepend(trial);
})();

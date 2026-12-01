(function(){
  'use strict';
  const C=Critters,artist=C.drawHeroPortrait;
  const crew=['scout','engineer','bulwark','sparkpilot'];
  const plate=new Image(),pending=new Map();
  function picture(k,h,w,height,level){
    const n=crew.indexOf(h.id);
    if(n<0)return artist.call(C,k,h,w,height,level);
    if(!plate.naturalWidth){
      if(!plate.complete||!plate.src)pending.set(k.canvas,[k,h,w,height,level]);
      return artist.call(C,k,h,w,height,level);
    }
    const side=plate.width/2;
    k.save();k.clearRect(0,0,w,height);k.beginPath();k.roundRect(0,0,w,height,Math.min(w,height)*.13);k.clip();
    const portion=Math.min(side,side*height/w),sw=Math.min(side,side*w/height);
    k.drawImage(plate,(n%2)*side+(side-sw)*.50,Math.floor(n/2)*side+(side-portion)*.28,sw,portion,0,0,w,height);
    if(level>0){k.strokeStyle=level>=3?'#ffe68f':'#90e5db';k.lineWidth=Math.max(2,height*.037);k.stroke();k.fillStyle=k.strokeStyle;
      for(let j=0;j<Math.min(5,level);j++){const x=w-height*.10-j*height*.09,y=height*.89,r=height*.043;k.beginPath();k.moveTo(x,y-r);k.lineTo(x+r*.64,y);k.lineTo(x,y+r);k.lineTo(x-r*.64,y);k.fill();}}
    k.restore();
  }
  C.drawHeroPortrait=function(k,h,w=160,height=110,level=0){if(!crew.includes(h.id)||h.shade==='#714f74'){pending.delete(k.canvas);return artist.apply(this,arguments);}return picture(k,h,w,height,level);};
  plate.onload=()=>{for(const args of pending.values())picture(...args);pending.clear();window.dispatchEvent(new Event('pc:wallet-changed'));};
  plate.onerror=()=>pending.clear();plate.src='tide-portraits.webp';
  const R=CritterRenderer.prototype,draw=R.worm;
  R.worm=function(k,u,s=1,labels=false){
    draw.call(this,k,u,s,labels);
    const n=crew.indexOf(u.character);if(n<0||u.hp<=0||u.landing)return;
    k.save();k.translate(u.x,u.y);k.scale((u.face||1)*s,s);
    const sway=this.reduced?0:Math.sin(this.time*4+u.id)*2;
    if(n===0||n===3){
      k.fillStyle=n===0?'#2dd5bd':'#ac93fe';k.strokeStyle=n===0?'#136d71':'#56459a';k.lineWidth=1.2;k.beginPath();k.moveTo(-7,-13);k.quadraticCurveTo(-16,-9,-24,-12+sway);k.lineTo(-21,-7+sway);k.lineTo(-25,-5+sway);k.quadraticCurveTo(-14,-2,-5,-10);k.fill();k.stroke();
    }
    k.translate(3,-2);k.strokeStyle=['#f7deb8','#ffcf73','#f9e3ac','#d8e0ff'][n];k.lineWidth=1.5;k.beginPath();
    if(n===0){k.moveTo(0,-4);k.lineTo(3,3);k.lineTo(0,1);k.lineTo(-3,3);k.closePath();}
    if(n===1){for(let j=0;j<16;j++){const a=j*Math.PI/8,r=j%2?3:4.8;k[j?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}k.closePath();k.moveTo(1.35,0);k.arc(0,0,1.35,0,7);}
    if(n===2){k.moveTo(-4,-3);k.lineTo(4,-3);k.lineTo(3,1);k.lineTo(0,4);k.lineTo(-3,1);k.closePath();}
    if(n===3){k.moveTo(-4,4);k.lineTo(3,-3);k.moveTo(-4,0);k.lineTo(0,-3);k.moveTo(4,-4);k.arc(3,-4,1.5,0,7);}
    k.stroke();k.restore();
  };
})();

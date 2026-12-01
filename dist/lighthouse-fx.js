(function(){
  'use strict';
  const R=CritterRenderer.prototype;
  const decorations=R.decorations;
  R.decorations=function(k,back){
    decorations.call(this,k,back);
    const g=this.game,n=(g.options.layout??-1)-40;
    if(this.lobby||back||n<0||n>4)return;
    k.save();
    for(const p of g.lighthousePlatforms||[]){
      k.fillStyle=n>=2?'#75d9e7':'#e2b578';
      k.strokeStyle='#503954';
      k.lineWidth=3;
      k.fillRect(p.x,p.y,p.w,p.h);
      k.strokeRect(p.x,p.y,p.w,p.h);
      if(n===1){
        k.fillStyle='#96585e';
        k.beginPath();
        k.moveTo(p.x,p.y+p.h);
        k.lineTo(p.x+p.w,p.y+p.h);
        k.lineTo(p.x+p.w-27,p.y+32);
        k.lineTo(p.x+27,p.y+32);
        k.closePath();
        k.fill();
      }
      k.strokeStyle=n>=2?'#dcfbfc':'#926b63';
      k.lineWidth=1;
      for(let x=p.x+8;x<p.x+p.w;x+=13){
        k.beginPath();k.moveTo(x,p.y+3);k.lineTo(x,p.y+p.h-2);k.stroke();
      }
    }
    if(n>=2){
      const y=g.heights[800]-5;
      k.translate(800,y);
      k.fillStyle='#f6d6ac';
      k.beginPath();k.moveTo(-24,0);k.lineTo(-15,-100);k.lineTo(15,-100);k.lineTo(24,0);k.fill();
      k.fillStyle='#97607a';
      k.fillRect(-18,-74,36,12);
      k.fillRect(-22,-41,44,13);
      k.fillStyle=g.stats.lighthouseLit||n===4?'#ffe39a':'#655675';
      k.fillRect(-15,-114,30,17);
      k.fillStyle='#41385b';
      k.beginPath();k.moveTo(-22,-114);k.lineTo(0,-134);k.lineTo(22,-114);k.fill();
      if(g.stats.lighthouseLit||n===4){
        const light=k.createLinearGradient(12,-106,230,-135);
        light.addColorStop(0,'#ffe79fa0');light.addColorStop(1,'#ffe79f00');
        k.rotate(this.reduced?0:Math.sin(this.time*.8)*.15);
        k.fillStyle=light;
        k.beginPath();k.moveTo(12,-107);k.lineTo(250,-148);k.lineTo(250,-115);k.closePath();k.fill();
      }
    }
    k.restore();
  };
})();

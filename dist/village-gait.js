(function(){
  'use strict';
  const tau=Math.PI*2;
  function smooth(t){t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);}
  const designs={
    scout:['#168b8e','cap'],engineer:['#be873f','goggles'],iron:['#6483a5','helm'],guardian:['#56a99c','helm'],
    dragon:['#d27861','horn'],parasite:['#8bba5c','horn'],archangel:['#f7d887','halo'],astral:['#b58ae6','halo'],
    storm:['#858de8','visor'],twin:['#d79f66','visor'],medic:['#d2efcf','cross'],moss:['#69ad65','leaf'],
    pirate:['#594768','pirate'],ninja:['#645286','visor'],bee:['#eeb946','feelers'],bunny:['#e8a4be','ears'],polar:['#83bcd7','cap']
  };
  function draw(canvas,h,phase,time,job='',pose=-1,reaction=0,level=0){
    const k=canvas.getContext('2d');k.setTransform(canvas.width/128,0,0,canvas.height/112,0,0);k.clearRect(0,0,128,112);
    const [accent,hat]=designs[h.style]||designs.scout,color=h.color||'#efac8e',shade=h.shade||'#a97069';
    function oval(x,y,rx,ry,fill,angle=0){k.beginPath();k.ellipse(x,y,rx,ry,angle,0,tau);k.fillStyle=fill;k.fill();}
    function line(points,c,width){k.beginPath();points.forEach(([x,y],i)=>k[i?'lineTo':'moveTo'](x,y));k.lineJoin=k.lineCap='round';k.strokeStyle=c;k.lineWidth=width;k.stroke();}
    const p=phase%1,tail=23*(smooth(p*2-1)-p),nose=23*(smooth(p*2)-p);
    const stretch=(nose-tail)/23,arch=12*(1-stretch);
    const work=job==='forge'?Math.pow((1+Math.sin(time*5))/2,3):job==='lookout'?Math.sin(time*1.4)*.4:job?.length?Math.sin(time*2)*.25:0;
    const greet=Math.sin(reaction*Math.PI),spring=pose===0?greet*10:0;
    const hx=88+nose+work*3,hy=57-arch*.22+work*5+Math.sin(time*2)*.8-(pose===1?greet*5:0);
    oval(62,92,42-stretch*2,4,'#2e394237');k.translate(0,-spring);
    // Each segment follows its neighbours. The trailing and leading contacts alternate anchoring.
    for(let i=0;i<13;i++){
      const u=i/12,x=17+71*u+tail*(1-u)+nose*u;
      const y=86-29*u**4-arch*Math.sin(Math.PI*u)+work*4*u**4;
      const r=4+8*Math.sin(u*Math.PI*.64);
      const fill=k.createLinearGradient(0,y-r,0,y+r);fill.addColorStop(0,'#ffe7c5');fill.addColorStop(.30,color);fill.addColorStop(.88,shade);fill.addColorStop(1,'#563f51');
      oval(x,y,r*.88,r,fill,-.18);oval(x-1,y-r*.62,r*.37,1.1,'#fff7dc80');
    }
    k.save();k.translate(hx,hy);k.rotate(work*.13+(pose===3?greet*Math.sin(time*16)*.18:0));
    const fill=k.createRadialGradient(-6,-9,2,2,2,22);fill.addColorStop(0,'#ffe5c6');fill.addColorStop(.48,color);fill.addColorStop(1,shade);
    oval(0,0,18,17,fill,-.16);
    const flap=Math.sin(time*4)*2;
    line([[-9,12],[-18,14],[-24,12+flap]],accent,4);line([[-10,12],[3,15]],accent,4);
    const blink=Math.cos(time*1.97)>.993;
    for(const x of [1,11]){oval(x,-2,4.3,blink?1:5.2,'#fff9e9');if(!blink){oval(x+1.4,-1.8,2.2,3.1,'#322c43');oval(x+1,-3,1,1,'white');}}
    line([[6,6],[10,7],[13,5]],'#7e4a50',1.3);
    if(hat==='ears'||hat==='feelers'||hat==='horn'){
      for(const d of [-1,1]){const x=d*7;line([[x,-13],[x+d*3,-22],[x+d*6,-26+flap*.5]],accent,hat==='ears'?6:3);if(hat==='feelers')oval(x+d*6,-26+flap*.5,3,3,'#ffde83');}
    }else if(hat==='halo'){k.beginPath();k.ellipse(0,-25+flap*.4,12,3,-.12,0,tau);k.strokeStyle=accent;k.lineWidth=2.5;k.stroke();for(const d of [-1,1])oval(-13,-2+d*3,10,3,'#fff0c6',d*.6);}
    else if(hat==='leaf'){oval(-3,-17,10,4,accent,-.8);oval(-11,-14,7,3,'#a6cf63',.4);}
    else{
      oval(-1,-13,15,6,accent,-.12);
      if(hat==='goggles'||hat==='visor'){line([[-13,-12],[10,-15]],'#514559',4);for(const x of [-5,5])oval(x,-14,4,3,'#a5f2ed',-.12);}
      else if(hat==='pirate'){line([[-16,-15],[-8,-22],[1,-17],[13,-21],[11,-15]],accent,5);}
      else if(hat==='cross'){line([[-3,-17],[-3,-11]],'#db6a65',2);line([[-6,-14],[0,-14]],'#db6a65',2);}
      else{line([[-8,-15],[1,-17],[10,-15]],'#ffdda2',1.5);}
    }
    if(job==='forge'){line([[1,15],[14,8-work*11]],'#7e563f',3);line([[10,6-work*11],[18,11-work*11]],'#b8cee0',4);}
    if(job==='lookout')line([[10,1],[23,-4]],'#a98246',4);
    if(job==='dock'||job==='mill'||job==='market'){k.fillStyle=job==='mill'?'#e7bf74':'#b67d52';k.fillRect(-28,7,13,11);line([[-28,8],[-16,17]],'#f4d797',1.5);}
    if(level>0||pose===2){const a=time*2;for(let i=0;i<3;i++){const x=Math.cos(a+i*2.1)*23,y=Math.sin(a+i*2.1)*9-10;line([[x-2,y],[x+2,y]],'#ffeabc',1.4);line([[x,y-2],[x,y+2]],'#ffeabc',1.4);}}
    k.restore();
  }
  window.VillageGait={draw};
})();

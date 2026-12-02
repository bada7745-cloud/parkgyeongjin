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
  function draw(canvas,h,phase,time,job='',pose=-1,reaction=0,level=0,moving=true){
    const k=canvas.getContext('2d');k.setTransform(canvas.width/128,0,0,canvas.height/112,0,0);k.clearRect(0,0,128,112);
    const [accent,hat]=designs[h.style]||designs.scout,color=h.color||'#efac8e',shade=h.shade||'#a97069';
    function oval(x,y,rx,ry,fill,angle=0){k.beginPath();k.ellipse(x,y,rx,ry,angle,0,tau);k.fillStyle=fill;k.fill();}
    function line(points,c,width){k.beginPath();points.forEach(([x,y],i)=>k[i?'lineTo':'moveTo'](x,y));k.lineJoin=k.lineCap='round';k.strokeStyle=c;k.lineWidth=width;k.stroke();}
    const walking=moving&&!job&&pose<0;
    const swing=walking?Math.sin(phase*tau):0;
    const work=job==='forge'?(1+Math.sin(time*3.6))*.5:job?(1+Math.sin(time*1.65))*.5:0;
    const greet=Math.sin(reaction*Math.PI),spring=pose===0?greet*8:0;
    const bob=walking?2*Math.abs(swing):.55*Math.sin(time*1.7);
    const hx=65+2*swing+3*work,hy=44-bob+3*work-(pose===1?greet*4:0);
    oval(62,94,17,3,'#28374640');k.translate(0,-spring);
    function leg(side){
      const angle=phase*tau+(side<0?Math.PI:0),lift=walking?Math.max(0,Math.cos(angle))*5:0;
      const foot=62+side*4+(walking?Math.sin(angle)*8:0),ground=92-lift;
      line([[61+side*3,76-bob],[62+side*4+(foot-62)*.55,84-lift*.7],[foot,ground-2]],side<0?shade:color,5);
      oval(foot+2,ground,6.3,3.3,side<0?'#3f3946':'#665044');
      line([[foot-2,ground+2],[foot+6,ground+2]],'#c5aa81',1.3);
    }
    leg(-1);leg(1);
    const belly=k.createLinearGradient(49,0,77,0);belly.addColorStop(0,shade);belly.addColorStop(.42,color);belly.addColorStop(.7,'#ffe0b9');belly.addColorStop(1,shade);
    for(let i=0;i<7;i++){const u=i/6;oval(59+5*u+2*swing*u+work*2*u,77-bob-23*u,9+3*Math.sin(u*Math.PI),7,belly);}
    const handX=job?79+work*5:68-swing*7,handY=job?61-work*5:69-bob;
    line([[64,60-bob],[67,65-bob],[handX,handY]],shade,4.4);oval(handX,handY,3,3.5,color);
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
    if(job==='forge'){line([[12,17],[18,8-work*16]],'#78533e',3);line([[13,7-work*16],[23,10-work*16]],'#b7d6df',5);}
    if(job==='lookout'){line([[8,1],[25,-3-work*3]],'#795d43',5);oval(25,-3-work*3,2,4,'#a0dfea');}
    if(job==='market'){oval(19,15-work*7,5,5,'#ef896f');line([[19,11-work*7],[21,8-work*7]],'#568560',2);k.fillStyle='#be945b';k.fillRect(12,22,16,7);}
    if(job==='mill'){oval(17,20-work*4,8,9,'#d4ae66');line([[13,13-work*4],[21,13-work*4]],'#755039',2);}
    if(job==='dock'){k.fillStyle='#ac7749';k.fillRect(10,17-work*4,17,13);line([[11,18-work*4],[25,28-work*4]],'#ecca89',2);}
    if(level>0||pose===2){const a=time*2;for(let i=0;i<3;i++){const x=Math.cos(a+i*2.1)*23,y=Math.sin(a+i*2.1)*9-10;line([[x-2,y],[x+2,y]],'#ffeabc',1.4);line([[x,y-2],[x,y+2]],'#ffeabc',1.4);}}
    k.restore();
  }
  window.VillageGait={draw};
})();

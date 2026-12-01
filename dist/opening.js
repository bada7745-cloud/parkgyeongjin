(function(){
  'use strict';
  const root=document.getElementById('opening'),app=document.getElementById('app'),button=document.getElementById('openingStart'),status=document.getElementById('openingStatus'),art=root.querySelector('img'),canvas=root.querySelector('canvas');
  const k=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const routes=[[.22,.43,.82,.26,.14],[.77,.13,.34,.49,.94],[.40,.57,.72,.36,1.87],[.81,.29,.26,.51,2.64],[.28,.41,.77,.32,3.54]];
  let phase='film',elapsed=0,last=0,frame=0;
  root.close();root.showModal();root.addEventListener('cancel',e=>e.preventDefault());
  app.inert=true;
  function size(){
    const d=Math.min(devicePixelRatio||1,1.75);
    canvas.width=Math.max(1,Math.round(root.clientWidth*d));canvas.height=Math.max(1,Math.round(root.clientHeight*d));
  }
  function shot(t,r,i,w,h){
    const [sx,sy,ex,ey,start]=r,p=(t-start)/.72;
    if(p<0||p>1.75)return;
    const hue=i%2?'#c2adff':'#ffdc89';
    if(p<1){
      const path=a=>[(sx+(ex-sx)*a)*w,(sy+(ey-sy)*a-.15*Math.sin(a*Math.PI))*h];
      const tail=path(Math.max(0,p-.17)),tip=path(p);
      const trail=k.createLinearGradient(tail[0],tail[1],tip[0]+.01,tip[1]);trail.addColorStop(0,'transparent');trail.addColorStop(1,hue);
      k.strokeStyle=trail;k.lineWidth=Math.max(3,h*.012);k.lineCap='round';k.beginPath();k.moveTo(...tail);k.lineTo(...tip);k.stroke();
      k.fillStyle='#fffbde';k.beginPath();k.arc(...tip,h*.008,0,Math.PI*2);k.fill();
    }else{
      const a=(p-1)/.75,rad=h*.13*a;k.save();k.globalAlpha=1-a;k.strokeStyle=hue;k.lineWidth=h*.006;
      for(let j=0;j<13;j++){const theta=j*2.4+i,dx=Math.cos(theta)*rad,dy=Math.sin(theta)*rad;k.beginPath();k.moveTo(ex*w+dx*.68,ey*h+dy*.68);k.lineTo(ex*w+dx,ey*h+dy);k.stroke();}
      k.restore();
    }
  }
  function glider(t,w,h){
    const p=(t-1.1)/2.5;if(p<0||p>1)return;
    k.save();k.translate(w*(1.08-p*1.2),h*(.25+.13*Math.sin(p*6)));k.scale(h/550,h/550);k.rotate(.15*Math.cos(p*6));
    k.fillStyle='#9768c7';k.strokeStyle='#442f61';k.lineWidth=1.8;k.beginPath();k.ellipse(6,8,15,5,-.15,0,7);k.fill();k.stroke();
    k.beginPath();k.ellipse(-5,0,8,10,-.2,0,7);k.fill();k.stroke();k.fillStyle='#fff5b0';k.fillRect(-12,-4,7,3);
    k.strokeStyle='#ffe9bd';k.beginPath();k.moveTo(-5,4);k.lineTo(-28,-22);k.moveTo(10,6);k.lineTo(28,-22);k.stroke();
    k.fillStyle='#b668be';k.beginPath();k.moveTo(-35,-18);k.quadraticCurveTo(-17,-39,31,-25);k.lineTo(12,-16);k.lineTo(0,-20);k.lineTo(-18,-15);k.closePath();k.fill();k.stroke();k.restore();
  }
  function clouds(t,w,h){
    const p=Math.min(1,t/(reduce.matches?.22:1.1));const ease=p*p*(3-2*p);
    if(reduce.matches){k.fillStyle='rgba(230,244,250,'+(1-ease)+')';k.fillRect(0,0,w,h);return;}
    for(const side of [-1,1]){
      k.save();if(side===1){k.translate(w,0);k.scale(-1,1);}
      k.translate(-ease*(w*.83+h*.35),0);
      const mist=k.createLinearGradient(0,0,w*.67,h*.75);mist.addColorStop(0,'#dbf1f6');mist.addColorStop(.6,'#fdf7e9');mist.addColorStop(1,'#cedce8');
      k.fillStyle=mist;k.fillRect(-5,-5,w*.53+5,h+10);
      for(let j=-1;j<8;j++){const x=w*(.49+.045*Math.sin(j*2.4)),y=h*j/6,r=h*(.14+.028*Math.cos(j));k.fillStyle=mist;k.beginPath();k.arc(x,y,r,0,7);k.fill();}
      k.restore();
    }
  }
  function done(){
    phase='done';cancelAnimationFrame(frame);window.removeEventListener('resize',size);document.removeEventListener('visibilitychange',visible);
    app.inert=false;root.close();root.remove();document.getElementById('campaignOpen')?.focus({preventScroll:true});
  }
  function render(now){
    frame=0;if(document.hidden)return;
    if(!document.getElementById('fatal').hidden){done();return;}
    if(last)elapsed+=Math.max(0,now-last)/1000;last=now;
    const w=canvas.width,h=canvas.height;k.clearRect(0,0,w,h);
    if(phase==='cloud'){clouds(elapsed,w,h);if(elapsed>=(reduce.matches?.22:1.1)){done();return;}}
    else{
      if(!reduce.matches){routes.forEach((r,i)=>shot(elapsed,r,i,w,h));glider(elapsed,w,h);}
      if(elapsed>=5&&document.getElementById('boot').hidden){phase='ready';status.hidden=true;button.hidden=false;button.focus({preventScroll:true});return;}
    }
    frame=requestAnimationFrame(render);
  }
  function visible(){last=0;if(document.hidden){cancelAnimationFrame(frame);frame=0;}else if(!frame&&(phase==='film'||phase==='cloud'))frame=requestAnimationFrame(render);}
  button.onclick=()=>{if(phase!=='ready')return;phase='cloud';button.disabled=true;elapsed=last=0;size();clouds(0,canvas.width,canvas.height);root.classList.add('clearing');frame=requestAnimationFrame(render);};
  size();window.addEventListener('resize',size);document.addEventListener('visibilitychange',visible);
  Promise.race([art.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,900))]).then(()=>{root.classList.add('running');visible();});
})();

(function(){
  'use strict';
  const E=WormEconomy;
  const names=['은빛 나침반','하늘고래','왕관을 쓴 웜'];
  const keys=['compass','whale','crown'];
  const requirements=['바닷바람이 오래된 관측소의 문을 열었다.','로프를 사용한 뒤 AI 스테이지에서 승리하면 두 번째 렌즈가 깨어난다.','AI 스테이지의 보스를 쓰러뜨리면 마지막 렌즈가 빛난다.'];
  const routes=[[0,2,1],[2,0,3,1],[1,3,0,2,3]];
  const stars=['초승달','닻','조개','왕관'];
  const symbols=['☾','⚓','◈','♛'];
  const verses=['초승달 아래 조개 하나, 그 아래 잠든 닻.','조개가 달을 삼킨 밤, 왕관은 닻 아래 가라앉았다.','닻을 올린 왕이 달을 건너 조개 속 왕관을 찾았다.'];
  const coins=[200,350,550];
  const available=(s,i)=>i===0||Boolean(s.starVault?.found?.[keys[i-1]]&&s.starVault?.[keys[i]]);
  E.recordVaultBattle=(s,r)=>{
    const vault=s.starVault??={};
    if(r.rope>0)vault.whale=true;
    if(r.bossDefeated)vault.crown=true;
  };
  E.Economy.prototype.traceStars=function(i,trace){
    return this.commit(s=>{
      if(!Number.isInteger(i)||!routes[i]||!available(s,i)||routes[i].join()!==trace.join())throw Error('별의 기록을 다시 확인해 주세요.');
      const vault=s.starVault??={};
      const found=vault.found??={};
      if(found[keys[i]])return false;
      found[keys[i]]=true;s.coins+=coins[i];if(i===2)s.tokens+=3;
      return true;
    });
  };
  const entry=document.createElement('button');
  entry.id='starLens';entry.setAttribute('aria-label','반짝이는 관측 렌즈 살펴보기');entry.innerHTML='<i>✧</i>';
  document.getElementById('lobby').append(entry);
  const dialog=document.createElement('dialog');
  dialog.id='starVault';
  dialog.innerHTML='<header><div><small>달빛 항구 · 비밀 관측소</small><h2>별을 읽는 밤</h2></div><button aria-label="관측소 닫기">×</button></header><section><div class="star-field"><canvas aria-hidden="true"></canvas><div class="sigils"></div></div><aside><small class="folio"></small><h3></h3><p class="verse"></p><output aria-live="polite"></output><nav><button aria-label="이전 별자리">‹</button><b></b><button aria-label="다음 별자리">›</button></nav></aside></section>';
  document.body.append(dialog);
  const q=s=>dialog.querySelector(s),canvas=q('canvas'),ctx=canvas.getContext('2d');
  let index=0,trace=[],busy=false,ticking=0;
  const positions=[[20,32],[64,69],[36,70],[78,24]];
  const marks=stars.map((name,i)=>{
    const b=document.createElement('button');b.innerHTML='<strong>'+symbols[i]+'</strong><span>'+name+'</span>';b.style.left=positions[i][0]+'%';b.style.top=positions[i][1]+'%';b.onclick=()=>touch(i);q('.sigils').append(b);return b;
  });
  function refresh(){
    const s=PCWallet.read(),found=s.starVault?.found||{},open=available(s,index),done=!!found[keys[index]];
    dialog.dataset.theme=index;dialog.dataset.done=done;
    q('.folio').textContent='항해사의 성도 · '+(index+1)+'장';
    q('h3').textContent=open?names[index]:'봉인된 성도';
    q('.verse').textContent=open?verses[index]:(found[keys[index-1]]?requirements[index]:'앞장의 별자리를 먼저 복원하세요.');
    q('nav b').textContent=(index+1)+' / 3';
    const nav=q('nav').querySelectorAll('button');nav[0].disabled=busy||index===0;nav[1].disabled=busy||index===2;
    marks.forEach((b,i)=>{b.disabled=busy||!open||done;b.classList.toggle('lit',(done?routes[index]:trace).includes(i));});
    q('output').textContent=done?'복원 완료 · '+coins[index]+'코인'+(index===2?' · 3토큰':''):open?'시의 순서대로 별을 이으세요 · '+trace.length+' / '+routes[index].length:'렌즈가 잠들어 있습니다.';
    document.body.classList.toggle('aurora-harbor',!!found.crown);
  }
  async function touch(i){
    if(busy)return;
    if(routes[index][trace.length]!==i){trace=[];refresh();q('output').textContent='별빛이 흩어졌어요. 첫 구절부터 다시!';return;}
    trace.push(i);
    if(trace.length<routes[index].length){refresh();return;}
    busy=true;refresh();
    let error;
    try{await PCWallet.run('traceStars',index,trace.slice());}catch(e){error=e.message;trace=[];}
    busy=false;refresh();if(error)q('output').textContent=error;
  }
  function paint(ms){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const d=Math.min(devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}
    ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
    const t=ms/1000;
    for(let n=1;n<=68;n++){
      const x=((n*.618033)%1)*w,y=((n*n*.41421)%1)*h;
      ctx.fillStyle='rgba(233,250,255,'+(.53+.4*Math.sin(t+n))+')';ctx.fillRect(x,y,n%8===0?3:1.5,1.5);
    }
    window.drawStarCoast(ctx,w,h,t,index,dialog.dataset.done==='true');
    const done=dialog.dataset.done==='true',path=done?routes[index]:trace;
    ctx.beginPath();path.forEach((j,k)=>{let [x,y]=positions[j];ctx[k?'lineTo':'moveTo'](x*w/100,y*h/100);});
    ctx.strokeStyle='#fff0ac';ctx.shadowColor='#65ffe7';ctx.shadowBlur=9;ctx.lineWidth=3;ctx.stroke();ctx.shadowBlur=0;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)ticking=requestAnimationFrame(paint);
  }
  function redraw(){cancelAnimationFrame(ticking);if(dialog.open)ticking=requestAnimationFrame(paint);}
  entry.onclick=()=>{trace=[];refresh();dialog.showModal();redraw();};
  dialog.addEventListener('click',redraw);dialog.addEventListener('close',()=>cancelAnimationFrame(ticking));
  q('header button').onclick=()=>dialog.close();
  q('nav').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{index+=i?1:-1;trace=[];refresh();});
  window.addEventListener('pc:wallet-changed',()=>{refresh();redraw();});
  new ResizeObserver(redraw).observe(canvas);
  refresh();
})();
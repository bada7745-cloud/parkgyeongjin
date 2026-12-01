(function(){
  'use strict';
  const vault=document.getElementById('starVault'),field=vault.querySelector('.star-field');
  const enter=document.createElement('button');enter.className='watch-entry';enter.textContent='유성 관측 도전';
  vault.querySelector('aside nav').before(enter);
  const watch=document.createElement('section');watch.className='watch-panel';watch.hidden=true;
  watch.innerHTML='<header><h3>유성 관측 기록전</h3><button aria-label="별자리로 돌아가기">×</button></header><p>유성이 금빛 관측창을 통과할 때 포착하세요.</p><div class="watch-track"><i></i><b>✦</b></div><output aria-live="polite"></output><button class="capture">포착</button>';
  vault.append(watch);
  WormEconomy.Economy.prototype.recordStarWatch=function(points){
    return this.commit(s=>{
      if(!s.starVault?.found?.crown||!Number.isInteger(points)||points<0||points>300)throw Error('관측 기록을 저장할 수 없습니다.');
      return s.starVault.best=Math.max(points,s.starVault.best||0);
    });
  };
  let round=0,score=0,origin=0,center=0,frame=0,running=false,session=0;
  const note=watch.querySelector('output'),capture=watch.querySelector('.capture'),meteor=watch.querySelector('.watch-track b');
  function position(now){return 1-Math.abs(((now-origin)/(1350-150*round))%2-1);}
  function animate(now){meteor.style.left=(position(now)*100)+'%';frame=requestAnimationFrame(animate);}
  function initiate(){
    cancelAnimationFrame(frame);center=.22+Math.random()*.56;watch.querySelector('.watch-track i').style.left=center*100+'%';
    origin=performance.now();running=true;frame=requestAnimationFrame(animate);
  }
  function start(){
    session++;round=0;score=0;watch.hidden=false;field.parentElement.hidden=true;capture.disabled=false;capture.textContent='포착';
    note.textContent='1 / 3 · 최고 '+(PCWallet.read().starVault?.best||0)+'점';initiate();
  }
  function close(){session++;cancelAnimationFrame(frame);running=false;watch.hidden=true;field.parentElement.hidden=false;}
  enter.onclick=start;watch.querySelector('header button').onclick=close;vault.addEventListener('close',close);
  capture.onclick=async()=>{
    if(!running){start();return;}
    const distance=Math.abs(position(performance.now())-center);
    const points=distance<=.105?Math.max(1,Math.round(100*(1-distance/.105))):0;
    score+=points;round++;cancelAnimationFrame(frame);running=false;
    if(round<3){note.textContent=(round+1)+' / 3 · 직전 '+points+'점 · 합계 '+score+'점';initiate();return;}
    const id=session;capture.disabled=true;
    try{const best=await PCWallet.run('recordStarWatch',score);if(id===session)note.textContent='관측 완료 · '+score+'점 / 최고 '+best+'점';}
    catch(e){if(id===session)note.textContent=e.message;}
    if(id===session){capture.disabled=false;capture.textContent='다시 관측';}
  };
})();
(function () {
  'use strict';
  const E = WormEconomy;
  const C = Critters;
  const R = CritterRenderer.prototype;
  const guild = E.IslandGuild;
  const entry = document.createElement('button');
  entry.id = 'guildEntry';
  entry.className = 'home-nav-card';
  entry.innerHTML = '<i aria-hidden="true">✥</i><span><b>군도 의뢰소</b><small>주간 의뢰와 훈장</small></span><em>›</em>';
  document.getElementById('homeNavItems').append(entry);
  const dialog=document.createElement('dialog');
  dialog.id='guildHall';
  dialog.innerHTML='<header><h2>군도 의뢰소</h2><button type="button" aria-label="닫기">✕</button></header><nav aria-label="의뢰소 메뉴"><button data-tab="contracts">주간 의뢰</button><button data-tab="album">훈장 도감</button></nav><p role="status"></p><div class="guild-cards"></div>';
  document.body.append(dialog);
  const status=dialog.querySelector('[role="status"]');
  let tab='contracts';
  let busy=false;
  function render(message='') {
    const board=guild.board(PCWallet.read(),Date.now());
    status.textContent=message||(tab==='contracts'?'매주 월요일 0시 갱신 · 한국 시간':'획득한 훈장 도장 '+board.marks+'개');
    for (const button of dialog.querySelectorAll('[data-tab]')) button.setAttribute('aria-pressed',button.dataset.tab===tab);
    const cards=tab==='contracts'?board.cards:guild.albums;
    const container=dialog.querySelector('.guild-cards');
    container.replaceChildren();
    for (const item of cards) {
      const card=document.createElement('article');
      const icon=document.createElement('i');
      icon.textContent=item.icon||'✦';
      icon.setAttribute('aria-hidden','true');
      const title=document.createElement('h3');
      title.textContent=item.name;
      const goal=document.createElement('p');
      const detail=document.createElement('small');
      const progress=board.weekly[item.id];
      const contract=tab==='contracts';
      const claimed=contract?progress?.claimed:board.album[item.id];
      const count=contract?progress?.count||0:board.marks;
      const total=contract?item.total:item.needed;
      goal.textContent=contract?item.goal:'훈장 도장 '+item.needed+'개 모으기';
      detail.textContent=Math.min(count,total)+' / '+total+' · '+(contract?item.coins+' 코인 + 도장 1개':'무기 설계도 '+item.blueprints+'개');
      const button=document.createElement('button');
      button.textContent=claimed?'수령 완료':'보상 받기';
      button.disabled=claimed||count<total;
      button.onclick=async()=>{
        if(busy)return;
        busy=true;
        try{
          await PCWallet.run(contract?'claimGuild':'claimGuildAlbum',item.id);
          render('보상을 받았습니다.');
        }catch(e){status.textContent=e.message;}
        finally{busy=false;}
      };
      card.append(icon,title,goal,detail,button);
      container.append(card);
    }
  }
  entry.onclick=()=>{tab='contracts';render();dialog.showModal();};
  dialog.querySelector('header button').onclick=()=>dialog.close();
  for (const button of dialog.querySelectorAll('[data-tab]')) button.onclick=()=>{tab=button.dataset.tab;render();};

  // Draw compact, staggered scales along the illuminated side of the body.
  C.drawWormScales=function(k,x,y,w,h,size,shade) {
    k.save();
    k.translate(x,y);
    k.beginPath();
    k.ellipse(w*.5,h*.5,w*.5,h*.53,0,0,Math.PI*2);
    k.clip();
    k.lineWidth=.55;
    for(let row=0;row<h/size;row++){
      for(let col=-1;col<w/(size*1.65);col++){
        const px=(col+(row%2)*.5)*size*1.65;
        const py=row*size;
        k.strokeStyle=shade+'90';
        k.beginPath();
        k.moveTo(px,py);
        k.quadraticCurveTo(px+size*.7,py+size*1.28,px+size*1.4,py);
        k.stroke();
        k.strokeStyle='#fff1d38c';
        k.beginPath();
        k.moveTo(px+.45,py-.5);
        k.quadraticCurveTo(px+size*.7,py+size*.6,px+size*1.35,py-.5);
        k.stroke();
      }
    }
    k.restore();
  };

  const decoration=R.decorations;
  R.decorations=function(k,back) {
    decoration.call(this,k,back);
    if(back||this.lobby)return;
    const g=this.game;
    k.save();
    k.strokeStyle='#ffe7b333';
    k.lineWidth=1.2;
    k.beginPath();
    for(let x=16;x<C.W;x+=18){
      const y=g.heights[x]+4;
      if(y>=g.water || !g.solid(x,y))continue;
      const offset=(x*17+g.options.seed)%8;
      k.moveTo(x,y+offset);
      k.lineTo(x+4,y+offset+2);
      if(g.solid(x+9,y+10)){k.moveTo(x+9,y+10);k.lineTo(x+14,y+12);}
    }
    k.stroke();
    k.restore();
  };
})();

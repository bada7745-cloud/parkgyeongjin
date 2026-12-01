(function(){
  const C=Critters;
  const ids=['shopEntry','arcadeEntry','outpostEntry','missionEntry','guildEntry','partyEntry','armoryEntry','upgradeEntry','wormBookEntry'];
  ids.forEach((id,i)=>{
    const icon=document.querySelector('#'+id+' i');
    if(!icon)return;
    icon.replaceChildren();
    icon.classList.add('painted-icon');
    icon.setAttribute('aria-hidden','true');
    icon.style.setProperty('--tile-x',(i%3)*50+'%');
    icon.style.setProperty('--tile-y',Math.floor(i/3)*50+'%');
  });
  const sheet=document.createElement('dialog');
  sheet.id='marketItem';
  sheet.setAttribute('aria-labelledby','marketName');
  sheet.innerHTML='<header><h2 id="marketName"></h2><button aria-label="닫기">×</button></header><section><div class="market-art"></div><div><p></p><small></small></div></section><footer><span></span><button>구매하기</button></footer>';
  document.body.append(sheet);
  sheet.querySelector('header button').onclick=()=>sheet.close();
  C.inspectMarketWeapon=function(w,action){
    const wallet=PCWallet.read();
    sheet.querySelector('h2').textContent=w.name;
    sheet.querySelector('.market-art').replaceChildren(C.createWeaponArt(w));
    sheet.querySelector('p').textContent=w.short;
    sheet.querySelector('small').textContent='경기당 '+w.ammo+'회 · '+(w.damage?'기본 피해 '+w.damage:'회복 도구');
    sheet.querySelector('footer span').textContent=w.price.toLocaleString()+' 코인'+(w.tokens?' + '+w.tokens+' 토큰':'');
    const buy=sheet.querySelector('footer button');
    buy.disabled=wallet.coins<w.price||wallet.tokens<(w.tokens||0);
    buy.textContent=buy.disabled?'재화 부족':'구매하기';
    buy.onclick=()=>{sheet.close();action(()=>PCWallet.run('buy','weapon',w.id),w.name+' 구매 완료');};
    sheet.showModal();
  };
})();

(function(){
  const byId=id=>document.getElementById(id);
  const town=byId('lobby');
  const navigation=byId('homeNavItems');
  function group(className,ids){
    const bar=document.createElement('nav');
    bar.className='town-tools '+className;
    for(const id of ids)bar.append(byId(id));
    navigation.append(bar);
  }
  group('town-left',['shopEntry','arcadeEntry','outpostEntry']);
  group('town-right',['missionEntry','guildEntry']);
  group('town-bottom',['partyEntry','armoryEntry','upgradeEntry','wormBookEntry']);
  const badge=document.createElement('div');
  badge.id='townProfile';
  const portrait=document.createElement('canvas');portrait.width=90;portrait.height=72;
  const info=document.createElement('span');
  badge.append(portrait,info);
  byId('top').prepend(badge);
  function refresh(){
    const s=PCWallet.read();
    Critters.drawHeroPortrait(portrait.getContext('2d'),Critters.hero(s.party[0]),90,72);
    info.textContent='새싹 항구 마을';
  }
  refresh();
  window.addEventListener('pc:wallet-changed',refresh);
  const quick=town.querySelector('#battleOptions');
  if(quick){
    const dialog=document.createElement('dialog');
    dialog.className='town-options';
    const close=document.createElement('button');close.textContent='닫기';close.onclick=()=>dialog.close();
    dialog.append(close,quick);document.body.append(dialog);
    const open=document.createElement('button');open.className='town-quick';open.textContent='자유 대전';
    open.onclick=()=>{quick.open=true;dialog.showModal();};
    dialog.addEventListener('click',e=>{if(e.target.closest('#start'))dialog.close();});
    document.querySelector('.home-play').append(open);
  }
  document.body.classList.add('harbor-town');
})();

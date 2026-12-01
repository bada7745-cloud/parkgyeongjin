(function(){
  const C=Critters,E=WormEconomy;
  const backdrop=document.getElementById('heroBackdrop');
  const mill=document.createElement('div');
  mill.className='mill-sails';
  mill.setAttribute('aria-hidden','true');
  for(let i=0;i<4;i++){const blade=document.createElement('i');blade.style.rotate=i*90+'deg';mill.append(blade);}
  backdrop.append(mill);
  const entry=document.createElement('button');
  entry.id='wormBookEntry';
  entry.className='home-nav-card';
  entry.innerHTML='<i>✿</i><span><b>웜 도감</b></span>';
  document.getElementById('homeNavItems').append(entry);
  const book=document.createElement('dialog');
  book.id='wormBook';
  book.innerHTML='<header><h2>웜 도감</h2><span></span><button aria-label="도감 닫기">닫기</button></header><section></section><footer><button aria-label="이전 페이지">‹</button><b></b><button aria-label="다음 페이지">›</button></footer>';
  document.body.append(book);
  const [close,prev,next]=book.querySelectorAll('button');
  let page=0;
  function draw(){
    const s=PCWallet.read(), heroes=E.HEROES, pages=Math.ceil(heroes.length/3);
    book.querySelector('header span').textContent='보유 '+s.heroes.length+' / '+heroes.length;
    book.querySelector('footer b').textContent=(page+1)+' / '+pages;
    prev.disabled=page===0;next.disabled=page+1>=pages;
    const cards=heroes.slice(page*3,page*3+3).map(h=>{
      const card=document.createElement('article'),art=document.createElement('canvas'),title=document.createElement('strong'),skill=document.createElement('p'),status=document.createElement('small');
      art.width=180;art.height=115;C.drawHeroPortrait(art.getContext('2d'),h,180,115,s.heroLevels?.[h.id]||0);
      title.textContent=h.name;skill.textContent=h.skill;status.textContent=s.heroes.includes(h.id)?'보유 · 체력 '+h.hp:'미보유 · 체력 '+h.hp;
      card.append(C.recruitBadge(h.id),art,title,status,skill);return card;
    });
    book.querySelector('section').replaceChildren(...cards);
  }
  entry.onclick=()=>{page=0;draw();book.showModal();};
  close.onclick=()=>book.close();
  prev.onclick=()=>{page--;draw();};next.onclick=()=>{page++;draw();};
  const preview=document.createElement('div');preview.className='tower-preview';
  for(let i=0;i<3;i++){
    const c=document.createElement('canvas');c.width=180;c.height=120;
    C.drawHeroPortrait(c.getContext('2d'),E.HEROES[[0,2,1][i]],180,120);preview.append(c);
  }
  document.querySelector('#stackArena .stack-arena-layout').prepend(preview);
})();

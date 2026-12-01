(function () {
  'use strict';
  const C=Critters;
  const scene=document.createElement('section');
  scene.id='storyScene'; scene.className='panel'; scene.hidden=true;
  scene.setAttribute('aria-labelledby','storyTitle');
  scene.innerHTML=`<div class="story-overlay">
    <header><small id="storyChapter"></small><button id="storyBack" type="button">돌아가기</button></header>
    <h2 id="storyTitle"></h2>
    <div class="story-dialogue"><canvas id="storyPortrait" width="160" height="130" aria-hidden="true"></canvas>
    <div><b id="storySpeaker"></b><p id="storyLine"></p></div></div>
    <footer><button id="storyContinue" type="button"></button></footer>
  </div>`;
  document.getElementById('modalShade').append(scene);
  const art = new Image();
  art.src='story-skies.webp';
  const get=id=>document.getElementById(id);
  const palettes=[['#f9ba8c','#535680'],['#ffcb7b','#8d5b75'],['#e4f9ff','#658dd4'],['#c4adff','#414b84'],['#ffe8a4','#45988e'],['#ffb9de','#4a436c'],['#dbbcff','#51496d'],['#fff4c8','#4f9d7c']];

  function crop(k,index,x,y,w,h) {
    if (!art.naturalWidth) return false;
    const cellWidth=art.naturalWidth/2,cellHeight=art.naturalHeight/4;
    const scale=Math.max(w/cellWidth,h/cellHeight);
    const sw=w/scale,sh=h/scale;
    k.drawImage(art,(index%2)*cellWidth+(cellWidth-sw)/2,Math.floor(index/2)*cellHeight+(cellHeight-sh)/2,sw,sh,x,y,w,h);
    return true;
  }
  function paint(k,index,w,h){
    if(crop(k,index,0,0,w,h))return;
    const gradient=k.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,palettes[index][0]);gradient.addColorStop(1,palettes[index][1]);
    k.fillStyle=gradient;k.fillRect(0,0,w,h);
  }
  function show(id,kind,complete,back) {
    const episode=C.storyEpisodes[id],chapter=C.storyChapters[episode?.chapter];
    if(!episode||!chapter)return false;
    const ending=kind==='after';
    const index=ending&&id===C.storyEpisodes.length-1?7:episode.art;
    scene.style.setProperty('--story-position',`${index%2*100}% ${Math.floor(index/2)*100/3}%`);
    scene.dataset.mode=kind;
    get('storyChapter').textContent=`${ending?'전투 후':'전투 전'} · ${episode.chapter+1}장 ${chapter.title} · ${id+1}화`;
    get('storyTitle').textContent=episode.title;
    get('storySpeaker').textContent=ending?'군도 연대기':episode.speaker;
    const trial=C.lighthouseTrial?.(id);
    get('storyLine').textContent=ending?episode.closing:episode.opening+(trial?' · 전술 훈장: '+trial:'');
    const old=get('storyPortrait');
    const portrait=old.getContext('2d');portrait.clearRect(0,0,old.width,old.height);
    if(!ending){
      const hero=WormEconomy.HEROES.find(h=>h.name===episode.speaker)||C.hero('scout');
      const boss=C.STAGES[id].boss;
      C.drawHeroPortrait(portrait,boss?.name===episode.speaker?{...hero,color:boss.color,shade:'#714f74'}:hero,old.width,old.height);
    }
    get('storyContinue').textContent=ending?'결과 보기':'전투 시작';
    get('storyContinue').onclick=complete;
    get('storyBack').onclick=back;
    return true;
  }

  const chapterPicker=document.createElement('select');
  chapterPicker.id='storyChapterPicker';
  chapterPicker.setAttribute('aria-label','이야기 장 선택');
  const campaign=document.getElementById('campaignPanel');
  const grid=document.getElementById('stageGrid');
  const chapterCaption=document.createElement('p');
  chapterCaption.id='storyChapterCaption';
  C.storyChapters.forEach((chapter,index)=>{
    const option=document.createElement('option');
    option.value=String(index);option.textContent=`${index+1}장 · ${chapter.title}`;
    chapterPicker.append(option);
  });
  const chapterBar=document.createElement('div');
  chapterBar.id='storyChapterBar';
  const previous=document.createElement('button'),forward=document.createElement('button'),title=document.createElement('strong');
  previous.textContent='‹';forward.textContent='›';
  previous.setAttribute('aria-label','이전 장');forward.setAttribute('aria-label','다음 장');
  chapterPicker.hidden=true;
  chapterBar.append(previous,title,forward,chapterPicker,chapterCaption);
  function page(delta){chapterPicker.selectedIndex+=delta;filterChapters();}
  previous.onclick=()=>page(-1);forward.onclick=()=>page(1);
  grid.before(chapterBar);
  function filterChapters() {
    const selected=Number(chapterPicker.value);
    title.textContent=(selected+1)+'장 · '+C.storyChapters[selected].title;
    previous.disabled=selected===0;forward.disabled=selected===C.storyChapters.length-1;
    chapterCaption.textContent=C.storyChapters[selected].summary;
    C.stageTrail?.render(selected);
  }
  chapterPicker.onchange=filterChapters;
  function selectChapter(cleared) {
    const next=C.STAGES.find(stage=>!cleared.includes(stage.id));
    chapterPicker.value=String(C.storyEpisodes[next?.id??C.STAGES.length-1].chapter);
    filterChapters();
  }
  campaign.querySelector('h2').textContent='군도 연대기';
  C.storyScene={show,paint,selectChapter};
  const R=CritterRenderer.prototype, background=R.background, distant=R.distant;
  R.background=function(k){
    const id=this.game?.options.stage;
    if(this.lobby||!Number.isInteger(id)||!C.storyEpisodes[id])return background.call(this,k);
    const index=C.storyEpisodes[id].art;
    paint(k,index,this.width,this.height);
    const haze=k.createLinearGradient(0,0,0,this.height);
    haze.addColorStop(0,'#17223f30');haze.addColorStop(.45,'#ffffff03');haze.addColorStop(1,'#79c7cd22');
    k.fillStyle=haze;k.fillRect(0,0,this.width,this.height);
    if(!this.reduced){
      k.fillStyle='#fff4c9ae';
      for(let i=0;i<15;i++){
        const x=(i*193+this.time*(6+i%3))%this.width;
        const y=(i*109)%Math.max(1,this.height*.75)+Math.sin(this.time+i)*5;
        k.beginPath();k.arc(x,y,1+i%2*.45,0,Math.PI*2);k.fill();
      }
    }
  };
  R.distant=function(k){
    if(!this.lobby&&art.naturalWidth&&C.storyEpisodes[this.game?.options.stage])return;
    return distant.call(this,k);
  };
})();

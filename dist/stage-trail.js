(function () {
  'use strict';
  const C=Critters;
  const grid=document.getElementById('stageGrid');
  const panel=document.getElementById('campaignPanel');
  const picker=document.getElementById('storyChapterPicker');
  const detail=document.createElement('p');
  detail.className='trail-detail';
  detail.setAttribute('aria-live','polite');
  grid.after(detail);
  const positions=[[11,68],[30,33],[50,67],[70,30],[89,63]];
  let progress;
  let launch;
  function render(chapter) {
    if (!progress) return;
    const stages=C.STAGES.filter(s=>C.storyEpisodes[s.id]?.chapter===chapter);
    const next=C.STAGES.find(s=>!progress.cleared.includes(s.id))?.id;
    const art=C.storyChapters[chapter].art;
    grid.style.setProperty('--trail-art',art%2*100+'% '+Math.floor(art/2)*100/3+'%');
    grid.className='stage-trail';
    grid.setAttribute('aria-label','스테이지 발판 지도');
    grid.replaceChildren();
    const canvas=document.createElement('canvas');
    canvas.className='trail-track';
    canvas.width=600;
    canvas.height=200;
    canvas.setAttribute('aria-hidden','true');
    grid.append(canvas);
    const k=canvas.getContext('2d');
    k.lineCap='round';
    for(let i=1;i<stages.length;i++){
      const [x1,y1]=positions[i-1], [x2,y2]=positions[i];
      k.beginPath();
      k.moveTo(x1*6,y1*2);
      k.bezierCurveTo((x1+x2)*3,y1*2,(x1+x2)*3,y2*2,x2*6,y2*2);
      k.setLineDash([]);
      k.strokeStyle='#231b35b8';
      k.lineWidth=8;
      k.stroke();
      k.setLineDash([5,7]);
      k.lineWidth=3;
      k.strokeStyle=progress.cleared.includes(stages[i-1].id)?'#ffdf87':'#dae4ecaa';
      k.stroke();
    }
    const current=stages.find(s=>s.id===next) || stages.findLast(s=>progress.cleared.includes(s.id));
    detail.textContent=current ? (current.id===next?'다음 발판 · ':'완료한 발판 · ')+(current.id+1)+' '+current.name : '이전 장의 마지막 발판을 클리어하면 열립니다.';
    stages.forEach((stage,i)=>{
      const done=progress.cleared.includes(stage.id);
      const locked=!done&&stage.id>0&&!progress.cleared.includes(stage.id-1);
      const stars=Math.min(3,Math.max(0,progress.stars[stage.id]||0));
      const b=document.createElement('button');
      b.type='button';
      b.className='trail-step';
      b.dataset.stage=stage.id;
      b.dataset.state=done?'cleared':locked?'locked':'next';
      b.classList.toggle('boss-stage',Boolean(stage.boss));
      b.disabled=locked;
      b.style.left=positions[i][0]+'%';
      b.style.top=positions[i][1]+'%';
      b.setAttribute('aria-label',(stage.id+1)+' '+stage.name+' · '+(locked?'잠김':done?'별 '+stars+'개':'도전 가능')+(stage.boss?' · 보스':''));
      if(stage.id===next)b.setAttribute('aria-current','step');
      const disc=document.createElement('span');
      disc.className='trail-disc';
      disc.textContent=stage.id+1;
      const label=document.createElement('small');
      label.textContent=stage.boss?'보스 · '+stage.name:stage.name;
      const rating=document.createElement('span');
      rating.className='trail-stars';
      rating.textContent=done?'★'.repeat(stars)+'☆'.repeat(3-stars):locked?'잠김':'출발';
      if(progress.medals?.[stage.id]){
        rating.textContent+=' ✦';
        b.setAttribute('aria-label',b.getAttribute('aria-label')+' · 전술 훈장 획득');
      }
      if(stage.id<45&&stage.id%5===1){
        const rescue=PCWallet.read().tideRescues?.[stage.id]?'귀환 완료':'구조 부표';
        rating.textContent+=' · '+rescue;b.setAttribute('aria-label',b.getAttribute('aria-label')+' · '+rescue);
      }
      b.append(disc,label,rating);
      b.addEventListener('focus',()=>{detail.textContent=(stage.id+1)+' '+stage.name+' · '+(stage.tip||'')+(C.lighthouseTrial?.(stage.id)?' · 훈장: '+C.lighthouseTrial(stage.id):'');});
      b.onclick=()=>launch(stage.id);
      if (stage.id===next) {
        const marker=document.createElement('span');
        marker.className='trail-worm';
        marker.setAttribute('aria-hidden','true');
        marker.textContent='⚑';
        if(i>0&&progress.cleared.includes(stages[i-1].id)){
          const [x,y]=positions[i], [px,py]=positions[i-1];
          marker.style.setProperty('--from-x',(px-x)+'cqw');
          marker.style.setProperty('--from-y',(py-y)+'cqh');
          marker.classList.add('trail-hop');
        }
        b.append(marker);
      }
      grid.append(b);
    });
  }
  C.stageTrail={
    render,
    open(state,enter){
      progress=state;
      launch=enter;
      panel.classList.add('trail-panel');
      C.storyScene.selectChapter(state.cleared);
    }
  };
})();

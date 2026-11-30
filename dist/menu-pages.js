(function () {
  'use strict';
  const selector = '#stageGrid,#weaponCards,.meta-grid,.mission-grid,.reinforce-grid,.recruit-results';
  const states = new WeakMap();
  let pending = false;

  function update(grid, reset = false) {
    let state = states.get(grid);
    if (!state) {
      const nav = document.createElement('nav');
      nav.className = 'menu-pager';
      nav.setAttribute('aria-label','목록 페이지');
      const prev=document.createElement('button'), next=document.createElement('button'), label=document.createElement('span');
      prev.type=next.type='button'; prev.textContent='‹ 이전'; next.textContent='다음 ›';
      label.setAttribute('aria-live','polite');
      nav.append(prev,label,next);
      grid.after(nav);
      state={nav,prev,next,label,page:0,items:[]};
      prev.onclick=()=>{state.page--;update(grid);};
      next.onclick=()=>{state.page++;update(grid);};
      states.set(grid,state);
    }
    const items=[...grid.children].filter(item=>!item.hidden);
    if(reset || items.some((item,i)=>item!==state.items[i]) || items.length!==state.items.length) state.page=0;
    state.items=items;
    const width=grid.clientWidth;
    if(!width)return;
    const columns=Math.min(6,Math.max(1,Math.floor(width/(grid.matches('.mission-grid')?165:117))));
    const count=columns, total=Math.max(1,Math.ceil(items.length/count));
    state.page=Math.max(0,Math.min(total-1,state.page));
    grid.style.setProperty('--page-columns',Math.min(columns,Math.max(1,items.length)));
    grid.classList.add('menu-paged');
    items.forEach((item,i)=>item.toggleAttribute('data-off-page',i<state.page*count||i>=(state.page+1)*count));
    state.nav.hidden=total<2;
    state.prev.disabled=state.page===0;state.next.disabled=state.page===total-1;
    state.label.textContent=`${state.page+1} / ${total}`;
  }
  function schedule() {
    if(pending)return;
    pending=true;
    requestAnimationFrame(()=>{pending=false;document.querySelectorAll(selector).forEach(grid=>update(grid));});
  }
  new MutationObserver(records=>{
    if(records.some(({target})=>!target.closest?.('.menu-pager')&&!target.closest?.('#homeCrew,.settings-controls,#controlDock')))schedule();
  }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
  window.addEventListener('resize',schedule);
  schedule();
})();

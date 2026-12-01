(function(){
  'use strict';
  const settings=document.getElementById('gameSettings');
  const fields=[...settings.querySelectorAll('fieldset')];
  const nav=document.createElement('nav');
  nav.className='settings-tabs';
  nav.setAttribute('aria-label','설정 분류');
  function select(index){
    fields.forEach((field,i)=>field.hidden=i!==index);
    [...nav.children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  }
  ['소리','화면·조작','업데이트'].forEach((name,i)=>{
    const b=document.createElement('button');b.textContent=name;b.onclick=()=>select(i);nav.append(b);
  });
  settings.querySelector('header').after(nav);select(0);
  for(const [key,title] of [['large-combat-keys','전투 이동 버튼 확대'],['quiet-town-labels','주민 활동 말풍선 숨기기']]){
    const label=document.createElement('label'),input=document.createElement('input');
    input.type='checkbox';
    try{input.checked=localStorage.getItem(key)==='true';}catch{}
    document.body.classList.toggle(key,input.checked);
    input.onchange=()=>{
      document.body.classList.toggle(key,input.checked);
      try{localStorage.setItem(key,String(input.checked));}catch{}
    };
    label.append(input,' '+title);fields[1].append(label);
  }
  const pause=document.getElementById('pauseMenu');
  const commands=document.createElement('div');
  commands.className='pause-commands';
  for(const id of ['continue','pauseSettings','metaBattleEntry','restart','toLobby'])commands.append(document.getElementById(id));
  pause.querySelector('h2').after(commands);
  for(const id of ['settingMusic','settingEffects']){
    const input=document.getElementById(id),value=document.createElement('output');
    input.after(value);
    function update(){value.value=input.value+'%';}
    input.addEventListener('input',update);
    settings.addEventListener('toggle',update);update();
  }
})();

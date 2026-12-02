(function(){
  'use strict';
  const residents=[
    ['단추','재봉사','#e99880','#287f83','천막을 꿰매다가 파도에 떠밀렸어. 돌아오면 남은 천으로 뭘 할지 줄곧 생각했지.','오늘은 구조대 목도리에 주머니를 달았어. 이제 비상용 단추를 안 잃어버릴 거야.','✿'],
    ['보리','제빵사','#e8b382','#a35c45','배가 기울어도 빵 반죽은 꼭 끌어안았어. 여기 손 대 봐. 아직 따뜻해.','네가 제일 먼저 먹어. 이 빵은 한 번 바다를 건너온 반죽으로 구웠거든.','♨'],
    ['도르','종지기','#96c7dd','#4b547e','종이 없어서 빈 양동이를 두드렸어. 누군가 듣고 와 줄 거라고 생각했지.','아침 종을 한 번 늦게 울렸어. 구조대가 조금 더 자면 좋겠더라고.','♫'],
    ['여울','뱃사공','#d997ad','#4d708f','내 나룻배가 나보다 먼저 집에 갔다지? 이번만큼은 내가 승객이었네.','오늘 첫 손님은 빈 바구니 세 개야. 건너편에서 딸기를 채워 보낸대.','⚓'],
    ['포리','우편배달부','#e9c581','#6d8753','젖은 편지는 펼치면 찢어져. 내 등 위에서 마를 때까지 같이 걸어 줄래?','번진 주소도 알아봤어. 집마다 굴뚝 모양이 다르거든.','✉'],
    ['채비','유리공','#a8cba6','#376779','유리병에 바닷물을 담아 왔어. 오늘 본 파란색을 잊고 싶지 않아서.','관측소에 작은 푸른 창을 끼웠어. 낮에도 별빛처럼 반짝일 거야.','◇'],
    ['느티','목수','#cba9cd','#88613e','떠다니는 식탁 다리가 날 받쳐 줬어. 다리를 하나 더 만들 이유가 생겼지.','새 의자는 조금 낮게 만들었어. 어린 웜도 혼자 올라올 수 있게.','✦'],
    ['마루','별자리 화가','#afa6e4','#535487','구름 때문에 별이 하나도 안 보였어. 그런데 네 부표가 꼭 작은 달 같더라.','밤하늘 지도 한쪽에 네 부표를 그렸어. 길을 잃은 날에도 찾을 수 있게.','☾'],
    ['모아','등대 정비사','#ee9a88','#545d85','등불 뒤쪽은 늘 그늘이었어. 거기 있는 나까지 봐 줬구나.','등명기 뒤에 거울을 하나 더 달았어. 이제 안에서도 바깥 불빛이 보여.','☀']
  ];
  const qs=s=>document.querySelector(s);
  const town=qs('#lobby'),entry=document.createElement('button');
  entry.id='homecomingPier';entry.type='button';entry.innerHTML='<i aria-hidden="true">⚓</i><span>귀항 선착장</span>';town.append(entry);
  const walker=document.createElement('button');walker.id='pierResident';walker.type='button';town.append(walker);
  function appearance(node,r){
    node.style.setProperty('--skin',r[2]);node.style.setProperty('--cloth',r[3]);
    node.innerHTML='<i class="pier-tail"></i><i class="pier-body"></i><i class="pier-face"><em></em><b>'+r[6]+'</b></i>';
  }
  const dialog=document.createElement('dialog');dialog.id='pierBook';dialog.setAttribute('aria-labelledby','pierName');
  dialog.innerHTML='<header><strong>귀항 선착장</strong><small></small><button aria-label="선착장 닫기">×</button></header><section><div class="pier-stage"><div class="pier-moon"></div><div class="pier-sea"></div><div class="pier-figure" aria-hidden="true"></div><div class="pier-rail"></div></div><article><small></small><h2 id="pierName"></h2><p aria-live="polite"></p><button class="pier-talk"></button></article></section><footer><button aria-label="이전 주민">‹</button><b></b><button aria-label="다음 주민">›</button></footer>';
  document.body.append(dialog);
  let page=0,spoken=false,walking=0,returned={};
  function saved(){return PCWallet.read().tideRescues||{};}
  function draw(){
    const r=residents[page],stage=page*5+1,home=!!returned[stage];
    dialog.dataset.home=String(home);
    dialog.querySelector('header small').textContent='귀환 '+residents.filter((_,i)=>returned[i*5+1]).length+' / 9';
    dialog.querySelector('article small').textContent=home?r[1]+' · 귀환 완료':(stage+1)+'화 · 구조 대기';
    dialog.querySelector('h2').textContent=home?r[0]:'바다 건너의 '+r[1];
    dialog.querySelector('p').textContent=home?r[spoken?5:4]:'금빛 부표에 다가간 뒤 이 스테이지에서 승리하면, 이웃이 마을로 돌아옵니다.';
    const talk=dialog.querySelector('.pier-talk');talk.hidden=!home;talk.textContent=spoken?'구조하던 날':'마을에서의 하루';
    appearance(dialog.querySelector('.pier-figure'),r);
    dialog.querySelector('footer b').textContent=page+1+' / 9';
    const [prev,next]=dialog.querySelectorAll('footer button');prev.disabled=page===0;next.disabled=page===8;
  }
  function open(i){page=i;spoken=false;returned=saved();draw();dialog.showModal();}
  const figure=document.createElement('canvas');figure.width=128;figure.height=112;walker.append(figure);
  let guest,travel=0,stride=0,oldX=null;
  window.PCPierMotion=(dt,reduced)=>{
    if(!guest||walker.hidden)return;
    if(!reduced)travel+=dt;
    if(travel>=32){travel%=32;showWalker(true);}
    const back=travel>=16,p=(travel%16)/16;
    const u=Math.min(1,p/.68),fraction=back?1-u:u;
    const x=fraction*walker.parentElement.clientWidth*.09;
    if(oldX!==null)stride+=Math.abs(x-oldX)*128/(23*Math.max(24,walker.offsetWidth));
    oldX=x;walker.style.transform='translate('+x+'px,'+(-fraction*walker.parentElement.clientHeight*.026)+'px)';
    figure.style.transform=back?'scaleX(-1)':'none';VillageGait.draw(figure,guest,stride,reduced?1:travel,p>=.68?'dock':'',-1,0,0,!reduced&&p<.68);
  };
  function showWalker(advance){
    const ready=residents.map((_,i)=>i).filter(i=>returned[i*5+1]);walker.hidden=!ready.length;
    if(!ready.length)return;
    walking=(walking+(advance?1:0))%ready.length;
    const i=ready[walking],r=residents[i];guest={color:r[2],shade:r[3],style:['scout','medic','iron','pirate','bee','engineer','guardian','astral','storm'][i]};walker.setAttribute('aria-label',r[0]+'에게 말 걸기');walker.onclick=()=>open(i);
  }
  entry.onclick=()=>open(0);dialog.querySelector('header button').onclick=()=>dialog.close();
  dialog.querySelector('.pier-talk').onclick=()=>{spoken=!spoken;draw();};
  dialog.querySelectorAll('footer button').forEach((b,i)=>b.onclick=()=>{page+=i?1:-1;spoken=false;draw();});
  function refresh(){returned=saved();showWalker(false);if(dialog.open)draw();}
  refresh();window.addEventListener('pc:wallet-changed',refresh);
  window.PCPierMotion(0,true);
})();

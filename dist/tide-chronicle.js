(function(){
  'use strict';
  const C=Critters,E=WormEconomy;
  const fragments=[
    ['황동 수신침','어린 네라','아버지는 집으로 오는 배에만 종을 울렸다. 떠나는 배들은 그래서 매번 조용했다.'],
    ['빈 금고의 홈','부두 회계원','통행세 장부에서 아홉 집을 지웠다. 빈 금고에 목소리를 숨기는 비용은 적지 않았다.'],
    ['얼음 밀랍','겨울 여왕','침대가 비었다는 말을 믿지 않았다. 아이가 돌아오면 자장가의 다음 소절부터 불러 주고 싶었다.'],
    ['구조줄의 매듭','어린 네라','줄을 놓치면 내 이름을 부르라고 했다. 파도가 더 커서 나는 내 이름 대신 부표를 던졌다.'],
    ['지도 탁자의 못','퇴역 제독','그 부표 덕에 아홉 집이 살았다. 장부에서 사라진 사람들은 죽은 사람이 아니었다.'],
    ['심지에 감긴 실','등대지기','우리는 빛을 가는 길에만 비췄다. 돌아오기를 망설이는 사람에게도 신호가 필요했다.'],
    ['식탁의 나뭇결','어린 네라','나도 저녁 식탁에 앉고 싶었다. 내 의자가 어느 집에 있는지 몰랐을 뿐이다.'],
    ['극광 유리','관측소 당직자','네라의 배를 보았다. 고향을 지나칠 때마다 선실 불을 한 번씩 껐다 켰다.'],
    ['아홉 번째 종','네라','내가 기다린 건 배가 아니었어. 이제 들어와도 좋다는 단 한 번의 대답이었어.']
  ];
  E.Economy.prototype.keepTideRecord=function(i){
    if(!Number.isInteger(i)||!fragments[i])throw Error('알 수 없는 주파수입니다.');
    return this.commit(s=>{const t=s.tideChronicle??={records:{}};if(t.records[i])return false;t.records[i]=true;return true;});
  };
  const answers=['같이 밥 먹자','불을 켜 둘게'];
  const replies=['네라가 빈 의자를 끌어당겼다. 그날 저녁, 항구 식당은 종을 아홉 번 울렸다.','네라가 자신의 배에도 작은 등을 걸었다. 그날부터 바깥 섬의 아이들도 귀갓길을 찾았다.'];
  E.Economy.prototype.sendTideReply=function(choice){
    if(!Number.isInteger(choice)||!answers[choice])throw Error('응답을 선택해 주세요.');
    return this.commit(s=>{const t=s.tideChronicle;if(!t||Object.keys(t.records).length!==9)throw Error('기록을 모두 복원하세요.');if(t.reply!=null)return false;t.reply=choice;s.coins+=900;s.tokens+=3;return true;});
  };
  const $=id=>document.getElementById(id),scene=$('storyScene'),footer=scene.querySelector('footer'),pager=document.createElement('button'),receive=document.createElement('button');
  pager.id='tideTalk';receive.id='tideReceive';receive.textContent='⌁ 잡음 조사';footer.prepend(receive,pager);
  const archive=document.createElement('dialog');archive.id='tideArchive';
  archive.innerHTML='<header><small>군도 전초기지 · 음성 기록실</small><button aria-label="기록실 닫기">×</button></header><section><div class="tide-disc"><i></i></div><article><small></small><h2></h2><p aria-live="polite"></p></article></section><footer><button aria-label="이전 기록">‹</button><span></span><button aria-label="다음 기록">›</button></footer>';
  document.body.append(archive);
  const entry=document.createElement('button');entry.textContent='음성 기록실';entry.className='tide-archive-entry';$('outpostDialog').querySelector('header form').before(entry);
  let page=0,locked=false;
  const article=archive.querySelector('article'),[prev,next]=archive.querySelectorAll('footer button');
  const synth=window.speechSynthesis;
  let narration=null;
  function silence(){if(narration){synth.cancel();narration=null;}}
  archive.addEventListener('close',silence);
  function render(){
    silence();
    const t=PCWallet.read().tideChronicle||{records:{}},count=Object.keys(t.records).length;
    const full=page===9,found=full?count===9:t.records[page],file=fragments[page];
    article.querySelectorAll('button').forEach(b=>b.remove());
    archive.dataset.tuned=!!found;
    article.querySelector('small').textContent=full?'최종 교신':('제 '+(page+1)+' 주파수 · '+(found?file[1]:'미수신'));
    article.querySelector('h2').textContent=full?'네라에게 보내는 답장':found?file[0]:'끊긴 기록';
    article.querySelector('p').textContent=full?(count<9?'아홉 목소리가 모이면 항구 밖으로 답장을 보낼 수 있다.':t.reply!=null?replies[t.reply]:'무전기 너머에서 빈 의자가 바닥을 긁는다. 무슨 말을 건넬까?'):found?file[2]:((page+1)*5)+'화 승리 후, 교신 화면에 섞인 잡음을 조사하세요.';
    const voice=synth?.getVoices().find(v=>/^ko(-|_|$)/i.test(v.lang));
    if(found&&voice&&(!full||t.reply!=null)){
      const listen=document.createElement('button');listen.textContent='기록 듣기';
      listen.onclick=()=>{silence();const speech=new SpeechSynthesisUtterance(article.querySelector('p').textContent);speech.voice=voice;speech.lang=voice.lang;speech.rate=.94;narration=speech;speech.onend=()=>{if(narration===speech)narration=null;};synth.speak(speech);};article.append(listen);
    }
    if(full&&count===9&&t.reply==null)answers.forEach((label,i)=>{const b=document.createElement('button');b.textContent=label;b.onclick=async()=>{if(locked)return;locked=true;try{await PCWallet.run('sendTideReply',i);render();}catch(e){article.querySelector('p').textContent=e.message;}finally{locked=false;}};article.append(b);});
    archive.querySelector('footer span').textContent=(page+1)+' / 10 · 복원 '+count+'/9';prev.disabled=page===0;next.disabled=page===9;
  }
  function open(i){page=i;render();archive.showModal();}
  entry.onclick=()=>open(0);prev.onclick=()=>{page--;render();};next.onclick=()=>{page++;render();};archive.querySelector('header button').onclick=()=>archive.close();
  const show=C.storyScene.show;
  C.storyScene.show=function(id,kind,complete,back){
    if(!show.call(this,id,kind,complete,back))return false;
    const after=kind==='after',ep=C.storyEpisodes[id],signal=after&&ep.chapter<fragments.length&&(id+1)%5===0;
    const line=$('storyLine'),speaker=$('storySpeaker'),original=line.textContent,name=speaker.textContent;
    const canvas=$('storyPortrait'),k=canvas.getContext('2d');
    const baseImage=k.getImageData(0,0,canvas.width,canvas.height);
    const radio=C.tideRadio[id][after?1:0],actor=Number(radio[0]);
    let alt=false;
    function tune(){
      scene.dataset.radio=String(alt);
      if(alt){
        speaker.textContent=C.tideVoices[actor];line.textContent=radio.slice(1);C.drawHeroPortrait(k,C.hero(['scout','engineer','bulwark','sparkpilot'][actor]),canvas.width,canvas.height);
      }else{speaker.textContent=name;line.textContent=original;k.putImageData(baseImage,0,0);}
      pager.textContent=alt?'‹ 첫 대사':'다음 대사 ›';pager.setAttribute('aria-label',alt?'첫 대사 다시 읽기':'다음 교신 대사 읽기');
    }
    tune();pager.onclick=()=>{alt=!alt;tune();};
    receive.hidden=!signal;
    if(signal){const i=ep.chapter;receive.disabled=false;receive.onclick=async()=>{receive.disabled=true;try{await PCWallet.run('keepTideRecord',i);open(i);}catch(e){line.textContent=e.message;}finally{receive.disabled=false;}};}
    return true;
  };
})();

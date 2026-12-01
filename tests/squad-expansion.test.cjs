const test=require('node:test');
const assert=require('node:assert/strict');
for (const file of ['engine','campaign','combat','traversal','economy','progression','content-pack','adventure','chapters','endgame','heroes','reinforcements','worm-stack','living-arsenal','skyfront','recruitment','outpost','squad-expansion','lighthouse','story-campaign']) require('../dist/'+file+'.js');
const C=globalThis.Critters;
const E=globalThis.WormEconomy;

test('4v4 rotates all four units and restores new and legacy matches',()=>{
  const g=C.createBattle({mode:'local',firstTeam:0,seed:52});
  assert.equal(g.alive(0).length,4);
  assert.equal(g.alive(1).length,4);
  const order=[];
  for(let i=0;i<8;i++){order.push(g.activeId);g.nextTurn();}
  assert.deepEqual(order,[0,4,1,5,2,6,3,7]);
  assert.equal(C.Game.restore(g.snapshot()).units.length,8);
  assert.equal(C.Game.restore(new C.Game({seed:7}).snapshot()).units.length,6);
});

test('all forty-five campaign stages have stories and designated enemy gear',()=>{
  assert.equal(C.storyEpisodes.length,45);
  assert.equal(C.storyChapters.length,9);
  for(let stage=0;stage<45;stage++){
    const g=C.createBattle({stage});
    assert.equal(g.units.length,8);
    assert(g.units.some(u=>u.team===1&&u.character!=='scout'));
    assert(g.ammo[1][g.options.enemySignature]>0,'missing enemy gear for '+stage);
    if((stage+1)%5===0)assert.equal(g.units[g.chapterState.bossId].team,1);
  }
});

test('three-slot wallets gain a fourth slot while keeping their lineup',()=>{
  const storage={value:JSON.stringify({version:1,heroes:['scout','bulwark'],party:['scout','bulwark','scout']}),getItem(){return this.value;},setItem(k,v){this.value=v;}};
  const wallet=new E.Economy(storage);
  assert.deepEqual(wallet.read().party,['scout','bulwark','scout','scout']);
  assert.deepEqual(wallet.equip(3,'bulwark').party,['scout','scout','scout','bulwark']);
});

test('AI calls in air support on isolated targets',()=>{
  const g=C.createBattle({stage:39,seed:42});
  g.nextTurn();
  g.phase='aim';
  g.turn=12;
  g.stats.teamTurns[1]=6;
  g.units.forEach(u=>{u.x=u.team===1?300:1190+u.id*60;u.y=420;});
  g.aiShoot();
  assert.equal(g.pendingStrike?.weapon,g.options.enemySignature);
});

test('lighthouse platforms move, carry riders, and remain solid after restore',()=>{
  const g=C.createBattle({stage:40});
  const before=g.lighthousePlatforms[0];
  const u=g.active;
  Object.assign(u,{x:before.x+40,y:before.y-18,grounded:true,vx:0,vy:0});
  g.step(.05);
  const after=g.lighthousePlatforms[0];
  assert(after.x>before.x);
  assert(Math.abs(u.x-after.x-40)<.1);
  const restored=C.Game.restore(g.snapshot());
  assert(restored.solid(after.x+30,after.y+1));
});
test('approaching the lighthouse reveals ledges and the final boss craters a warned zone',()=>{
  const fog=C.createBattle({stage:42});
  assert.equal(fog.lighthousePlatforms.length,0);
  fog.phase='aim';
  Object.assign(fog.active,{x:800,y:fog.heights[800]-18});
  fog.step(.01);
  assert.equal(fog.lighthousePlatforms.length,2);
  const boss=C.createBattle({stage:44});
  Object.assign(boss.active,{x:800,y:boss.heights[800]-18});
  boss.warnStrike(true);
  const mark=boss.chapterState.marks[0];
  assert.equal(mark.x,800);
  assert(boss.solid(mark.x,mark.y+5));
  boss.active.x=600;
  boss.turn=mark.due;
  boss.resolveStrikes();
  assert(!boss.solid(mark.x,mark.y+5));
});

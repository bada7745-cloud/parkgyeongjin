const test=require('node:test');
const assert=require('node:assert/strict');
for (const file of ['engine','campaign','combat','traversal','economy','progression','content-pack','adventure','chapters','endgame','heroes','reinforcements','worm-stack','living-arsenal','skyfront','recruitment','outpost','squad-expansion','story-campaign']) require('../dist/'+file+'.js');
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

test('all forty campaign stages have stories and designated enemy gear',()=>{
  assert.equal(C.storyEpisodes.length,40);
  assert.equal(C.storyChapters.length,8);
  for(let stage=0;stage<40;stage++){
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

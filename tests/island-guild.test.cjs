const test=require('node:test');
const assert=require('node:assert/strict');
for(const f of ['engine','campaign','economy','progression','island-guild']) require('../dist/'+f+'.js');
const C=globalThis.Critters;
const E=globalThis.WormEconomy;
test('the second team gets temporary protection and a single response boost',()=>{
  for(const firstTeam of [0,1]){
    const g=C.createBattle({mode:'local',firstTeam});
    const second=1-firstTeam;
    const unit=g.alive(second)[0];
    assert.equal(g.team,firstTeam);
    const initial=unit.hp;
    g.damage(unit,40,firstTeam,'blast');
    assert.equal(unit.hp,initial-30);
    g.damage(unit,20,firstTeam,'fall');
    assert.equal(unit.hp,initial-50);
    const restored=C.Game.restore(g.snapshot());
    assert(restored.units[unit.id].openingCover);
    restored.nextTurn();
    assert.equal(restored.team,second);
    assert.equal(restored.fuel,120);
    const target=restored.units[unit.id];
    restored.damage(target,20,firstTeam,'blast');
    assert.equal(target.hp,initial-70);
    restored.nextTurn();
    restored.nextTurn();
    assert.equal(restored.fuel,100);
  }
});
test('guild claims are credited once and medals persist through weekly rotation',()=>{
  const wallet=new E.Economy(null);
  const monday=Date.parse('2026-11-30T00:00:00+09:00');
  const board=E.IslandGuild.board(wallet.read(),monday);
  const report={mode:'ai',stage:4,winner:0,survivors:4,teamSize:4,rope:1,bossDefeated:true,turns:3,damage:500,batHits:1};
  wallet.completeBattle({...report,id:'one'},monday);
  wallet.completeBattle({...report,id:'one'},monday);
  wallet.completeBattle({...report,id:'two'},monday);
  for(const card of board.cards){
    assert.equal(wallet.claimGuild(card.id,monday),card.coins);
    assert.throws(()=>wallet.claimGuild(card.id,monday));
  }
  assert.equal(wallet.claimGuildAlbum('copper',monday),2);
  assert.throws(()=>wallet.claimGuildAlbum('copper',monday));
  const next=E.IslandGuild.board(wallet.read(),monday+7*86400000);
  assert.notEqual(next.week,board.week);
  assert.deepEqual(next.weekly,{});
  assert.equal(next.marks,3);
  assert.equal(next.album.copper,true);
});

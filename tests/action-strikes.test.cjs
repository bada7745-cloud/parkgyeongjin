const assert=require('node:assert/strict');
const test=require('node:test');
require('../dist/engine.js');
globalThis.CritterRenderer=function(){};
require('../dist/action-strikes.js');
const {Game}=globalThis.Critters;

test('action strike labels reflect actual damage, and chain resets on a new turn',()=>{
  const game=new Game({firstTeam:0,seed:42,teamSize:4});
  const [target,other,third]=game.alive(1);
  game.actionProjectile={owner:0,directHit:target.id,x:target.x,y:target.y,bounces:1};
  game.damage(target,14,0,'blast');
  assert.equal(game.drain().find(e=>e.type==='actionStrike')?.label,'도탄 직격!');
  game.actionProjectile=null;
  game.damage(other,16,0,'blast');
  assert.equal(game.drain().find(e=>e.type==='actionStrike')?.label,'2연쇄 명중!');
  game.damage(third,180,0,'blast');
  assert.equal(game.drain().find(e=>e.type==='actionStrike')?.label,'격파!');
  game.nextTurn();
  game.damage(target,12,0,'blast');
  assert.equal(game.drain().some(e=>e.type==='actionStrike'),false);
});

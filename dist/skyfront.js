(function (root) {
  'use strict';
  const C = root.Critters;
  const E = root.WormEconomy;
  E.HEROES.push({
    id: 'aurora', name: '오로라 파수웜', price: 1200, tokens: 1,
    hp: 104, attack: 1.04, guard: 1, regen: 3,
    color: '#93e3d3', shade: '#4874a8', style: 'aurora',
    skill: '첫 적 공격 1회 방어 · 자기 차례마다 체력 3 회복'
  });

  const weapon = {
    id: 'prism', kind: 'prism', name: '프리즘 도탄탄', price: 740,
    damage: 70, radius: 69, wind: .18, ammo: 2, fuse: 2.8,
    color: '#a8f4f4', minTurn: 2, index: C.WEAPONS.length,
    short: '내 팀 2번째 차례부터 · 첫 충돌에 크게 튀어 오른 뒤 2.8초에 폭발'
  };
  E.SHOP_WEAPONS.push(weapon);
  C.WEAPONS.push({ ...weapon, shop: true });

  const advance = C.Game.prototype.advanceProjectile;
  C.Game.prototype.advanceProjectile = function (projectile, dt, predict = false) {
    const bounces = projectile.bounces || 0;
    const result = advance.call(this, projectile, dt, predict);
    if (!result && projectile.weapon === weapon.index && !bounces && projectile.bounces) {
      projectile.vx *= 1.2;
      projectile.vy = -Math.max(180, Math.abs(projectile.vy) * 1.35);
    }
    return result;
  };
})(globalThis);

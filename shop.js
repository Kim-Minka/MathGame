/* 골드·상점·봉인 아이템: 바닥 골드(1~50), 계단과 출구 방의 NPC 상점, 부적(10초)·십자가(2분)로 엔티티 봉인 */
const SHOP = [
  { k: 'speed', price: 25 },
  { k: 'amulet', price: 150 },
  { k: 'cmap', price: 100 },
  { k: 'cross', price: 150 }
];
Object.assign(ITEMS, {
  amulet: { name: '부적', icon: '📜', desc: '쫓아오는 엔티티를 봉인해서 10초 동안 사라지게 해요. 1m 안에 오면 저절로 써져요' },
  cross: { name: '십자가', icon: '✝️', desc: '쫓아오는 엔티티를 2분 동안 사라지게 해요. 부적이 없을 때 1m 안에 오면 저절로 써져요' },
  cmap: { name: '상자 지도', icon: '📍', desc: '30초 동안 이 층의 모든 상자 위치가 지도에 보여요' }
});
['amulet', 'cross', 'cmap'].forEach(k => { if (P.items[k] === undefined) P.items[k] = 0; });
if (P.buff.cmap === undefined) P.buff.cmap = 0;
if (typeof S.gold !== 'number') S.gold = 0;
if (S.inv) Object.keys(P.items).forEach(k => { if (typeof S.inv[k] === 'number') P.items[k] = S.inv[k]; }); // 산 아이템은 껐다 켜도 남음
const saveInv = () => { S.inv = Object.assign({}, P.items); persist(); };
let golds = [], shops = [], shopNear = null, shopSeen = new Set();

function goldHud() {
  let e = $('goldHud');
  if (!e) { e = document.createElement('div'); e.id = 'goldHud'; e.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:6;background:rgba(0,0,0,.55);color:#ffd23a;font:700 18px/1 Jua,sans-serif;padding:7px 12px;border-radius:12px;pointer-events:none'; document.body.appendChild(e); }
  e.style.display = $('hud').classList.contains('on') && L.id !== 'hub' ? 'block' : 'none'; e.textContent = `💰 ${S.gold}`;
}
function coinPile(amt) {
  const g = new THREE.Group(), m = new THREE.MeshPhongMaterial({ color: '#ffcc33', emissive: '#7a5200', shininess: 90, specular: '#fff3b0' });
  const n = Math.min(6, 1 + Math.floor(amt / 9));
  for (let i = 0; i < n; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.045, 12), m); c.position.set((i % 3 - 1) * 0.12 * (i > 2 ? 1 : 0.6), 0.03 + i * 0.05, (i % 2 ? 0.05 : -0.05)); c.rotation.z = (i % 2 ? 0.12 : -0.08); g.add(c); }
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: typeof haloTex !== 'undefined' ? haloTex : null, color: '#ffd23a', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  sp.scale.set(0.9, 0.9, 1); sp.position.y = 0.2; g.add(sp); g.userData.sp = sp;
  return g;
}
function shopNpc(x, z, face) {
  const y = groundAt(x, z), o = makeAvatar({ skin: 2, hairStyle: 'curly', hairC: 4, hat: 'beanie', outfit: 1, bottom: 'pants', scarf: true });
  o.scale.setScalar(0.85); o.position.set(x, y, z); o.rotation.y = face; root.add(o);
  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.8, 0.5), mat('#6a4a2a')); desk.position.set(x + Math.sin(face) * 0.7, y + 0.4, z + Math.cos(face) * 0.7); desk.rotation.y = face; root.add(desk);
  const lamp = new THREE.PointLight('#ffd890', 0.9, 6, 1.6); lamp.position.set(x, y + 2.6, z); root.add(lamp);
  const sg = signSprite(x, y + 2.75, z, 2.2, 0.6); sg.userData.set('🛒 상점', '#2f8a4a');
  shops.push({ x, y, z, o });
}
function shopSetup() { // 층이 만들어진 뒤: 골드 뿌리기 + 상점 주인 두기
  golds = []; shops = []; shopNear = null; shopSeen = new Set(); goldTaken = [];
  if (L.id === 'hub' || !L.mazes || !L.mazes.length) { goldHud(); return; }
  const R = rng(((typeof mpSeed === 'function' && mpSeed(L.id + ':gold')) || (Date.now() ^ (Math.random() * 1e9))) >>> 0);
  L.mazes.forEach(mz => {
    const cells = []; for (let i = 0; i < mz.nx; i++) for (let j = 1; j < mz.nz; j++) cells.push([i, j]);
    for (let k = 0; k < 6 && cells.length; k++) { // 층마다 6곳 (Kay: 조금 줄임)
      const [i, j] = cells.splice(Math.floor(R() * cells.length), 1)[0];
      const x = mz.cx(i) + (R() - 0.5) * mz.cs * 0.5, z = mz.cz(j) + (R() - 0.5) * mz.cs * 0.5, amt = 1 + Math.floor(R() * 50);
      const o = coinPile(amt); o.position.set(x, mz.y + 0.02, z); root.add(o); golds.push({ o, x, z, y: mz.y, amt, id: golds.length });
    }
  });
  if (L.stair) shopNpc(1.55, (L.stair.zs + L.stair.ze) / 2, -Math.PI / 2); // 1층 → 2층 계단 중간
  if (L.exit) shopNpc(4.2, L.exit.z + 4.2, -Math.PI / 2); // 출구 방
  goldHud();
}
function shopTick(dt) {
  if (L.id === 'hub') { if ($('bShop')) $('bShop').style.display = 'none'; return; }
  for (const g of golds) {
    if (!g.o.parent) continue; g.o.rotation.y += dt * 1.5; g.o.userData.sp.material.opacity = 0.4 + Math.sin(time * 4 + g.x) * 0.2;
    if (mode === 'play' && Math.abs(P.pos.y - g.y) < 1.3 && Math.hypot(P.pos.x - g.x, P.pos.z - g.z) < 1.0) {
      root.remove(g.o); S.gold += g.amt; persist(); goldHud(); goldTaken.push(g.id); // 같은 방 친구 화면에서도 없어짐
      popNum(new V3(g.x, g.y + 1.2, g.z), `+${g.amt} 💰`, '#ffd23a');
      [1320, 1760, 2210].forEach((f, i) => tone(f, i * 0.05, 0.12, 'square', 0.05));
    }
  }
  let near = null; for (const s of shops) if (Math.abs(P.pos.y - s.y) < 1.6 && Math.hypot(P.pos.x - s.x, P.pos.z - s.z) < 2.6) near = s;
  shopNear = near; const b = $('bShop'); if (b) b.style.display = near && mode === 'play' ? '' : 'none';
  if (near && mode === 'play' && !shopSeen.has(near)) { shopSeen.add(near); toast('🛒 상점 주인: "어서 와! 골드로 물건을 살 수 있어."<br><small>🛒 버튼(키보드 B)을 눌러요</small>', 2600); }
  goldT -= dt; if (goldT <= 0) { goldT = 0.5; goldHud(); }
  if (P.buff.cmap > 0) { cmapT -= dt; if (cmapT <= 0) { cmapT = 0.5; if (typeof drawMini === 'function') drawMini(); } }
}
let cmapT = 0, goldT = 0, goldTaken = [];
function goldGone(ids) { // 친구가 먼저 주운 골드는 내 화면에서도 사라짐
  if (!Array.isArray(ids)) return; for (const id of ids) { const g = golds[id]; if (g && g.o.parent) { root.remove(g.o); burst(new V3(g.x, g.y + 0.4, g.z), '#ffd23a', 6); } }
}
function resetLoot() { // 던전 하나가 끝나면 골드와 아이템을 모두 없앰
  S.gold = 0; Object.keys(P.items).forEach(k => P.items[k] = 0); Object.keys(P.buff).forEach(k => P.buff[k] = 0); saveInv(); if (typeof itemBar === 'function') itemBar(); goldHud();
}
function openShop() {
  if (!shopNear || mode !== 'play') return; mode = 'msg'; sfx.tap();
  const render = () => {
    const rows = SHOP.map(s => { const it = ITEMS[s.k], can = S.gold >= s.price;
      return `<div style="display:flex;align-items:center;gap:10px;padding:8px;border-bottom:1px solid rgba(0,0,0,.12)"><span style="font-size:34px">${it.icon}</span><div style="flex:1;text-align:left"><b>${it.name}</b> <small>(가진 것 ${P.items[s.k] || 0}개)</small><br><small>${it.desc}</small></div><button data-buy="${s.k}" class="${can ? 'red' : ''}" ${can ? '' : 'disabled'} style="min-width:92px">${s.price} 💰</button></div>`; }).join('');
    $('msgCard').querySelector('#shopRows').innerHTML = rows; $('msgCard').querySelector('#shopGold').textContent = S.gold;
    $('msgCard').querySelectorAll('[data-buy]').forEach(b => b.onclick = () => buy(b.dataset.buy));
  };
  const buy = k => { const s = SHOP.find(x => x.k === k); if (!s || S.gold < s.price) return; S.gold -= s.price; P.items[k] = (P.items[k] || 0) + 1; saveInv(); goldHud(); itemBar();
    [880, 1320].forEach((f, i) => tone(f, i * 0.07, 0.14, 'triangle', 0.08)); toast(`${ITEMS[k].icon} ${ITEMS[k].name}을(를) 샀어요!`, 1400); render(); };
  modal(`<h2>🛒 백룸 상점</h2><p>상점 주인: "무서운 녀석들이 오면 이걸 써!" &nbsp; 내 골드: <b>💰 <span id="shopGold"></span></b></p><div id="shopRows"></div><p style="font-size:.8em;opacity:.8">산 물건은 화면 오른쪽 아이템 버튼에 생겨요. 부적과 십자가는 들고만 있어도 엔티티가 1m 안에 오면 저절로 봉인해요.</p>`,
    [{ t: '닫기', cls: 'red', f: () => { mode = 'play'; show(null); } }], true);
  render();
}
/* 봉인: 엔티티를 잠시 없앴다가 랜덤한 곳에 다시 나오게 */
function sealEnt(c, sec, k) {
  if (!c || c.gone > 0 || c.cam) return false;
  c.gone = sec; c.dur += sec; root.remove(c.o); burst(c.o.position.clone().setY(c.o.position.y + 1), k === 'cross' ? '#fff6c0' : '#ff5a5a', 22);
  tone(660, 0, 0.5, 'sine', 0.12, 1320); tone(990, 0.08, 0.6, 'triangle', 0.08, 1980); noise(0, 0.4, 0.12, 3000, 'highpass');
  const name = ENT_INFO[c.kind] ? ENT_INFO[c.kind].name : '엔티티';
  toast(`${ITEMS[k].icon} ${name}을(를) 봉인했어요! ${k === 'cross' ? '2분' : '10초'} 뒤 어딘가에 다시 나타나지만, 다시 마주치기 전에는 쫓아오지 않아요`, 3000);
  return true;
}
function entReturn(c) { // 봉인이 풀리면 이 층의 랜덤한 곳에 다시 나옴
  const mz = mazeOf(c.area); if (!mz) return endChase();
  const want = 6 + Math.floor(Math.random() * 10), cell = spawnCell(mz, want) || [Math.floor(Math.random() * mz.nx), Math.floor(Math.random() * mz.nz)];
  c.o.position.set(mz.cx(cell[0]), mz.y, mz.cz(cell[1])); root.add(c.o); c.gone = 0;
  if (c.kind === 'scp096') { // 096은 봉인이 풀리면 화가 풀려서 다시 조용히 돌아다님 (얼굴을 또 보면 다시 화남)
    CH = null; entCool = 25; const o = c.o; (o.userData.arms || []).forEach(a => { a.rotation.x = 0; a.rotation.z = 0; });
    S96 = { o, mz, phase: 'idle', t: 0, goal: o.position.clone(), wt: 0, sob: 2 };
    toast('😢 SCP-096이 진정해서 다시 조용히 돌아다녀요. 얼굴은 보지 마세요!', 2600); return;
  }
  c.dormant = true; // 봉인이 풀려도 다시 마주치기(가까이 가기) 전에는 가만히 있음
  noise(0, 0.6, 0.1, 160); toast(`⚠️ ${ENT_INFO[c.kind] ? ENT_INFO[c.kind].name : '엔티티'}의 봉인이 풀렸어요. 어딘가에 숨어 있어요… 마주치지 않게 조심!`, 2400);
}
function autoSeal(c) { // 부적·십자가를 들고 있으면 1m 안에 왔을 때 저절로
  const k = P.items.amulet > 0 ? 'amulet' : P.items.cross > 0 ? 'cross' : null; if (!k) return false;
  if (sealEnt(c, k === 'cross' ? 120 : 10, k)) { P.items[k]--; saveInv(); itemBar(); return true; } return false;
}
function useSealItem(k) { // 버튼으로 직접 쓸 때
  if (!CH || CH.gone > 0) { toast('지금은 쫓아오는 엔티티가 없어요. 아껴 둘게요', 1600); return false; }
  return sealEnt(CH, k === 'cross' ? 120 : 10, k);
}
(function () { // 상점 버튼
  const acts = $('acts'); if (!acts || $('bShop')) return;
  const b = document.createElement('button'); b.id = 'bShop'; b.textContent = '🛒 상점'; b.style.cssText = 'display:none;position:absolute;right:0;bottom:258px;white-space:nowrap;font-size:20px;padding:10px 16px;border-radius:14px;background:#2f8a4a;color:#fff;border:3px solid rgba(255,255,255,.6);pointer-events:auto';
  acts.appendChild(b); b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); openShop(); };
  addEventListener('keydown', e => { if (e.code === 'KeyB') openShop(); });
})();

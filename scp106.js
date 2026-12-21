/* SCP-106 (특징만 참고, CC BY-SA 3.0): 썩은 듯 검게 녹아내린 노인. 바닥의 검은 웅덩이에서 손이 나와 사람을 "주머니 차원"으로 끌고 감.
   웅덩이를 밟으면 5% 확률로 끌려감 → 회색 콘크리트 미로에서 15초 버티면 원래 자리로 돌아옴 → 거기서 잡히면 같은 방 모두 그 던전을 처음부터 */
const PUD_CHANCE = 0.05, PD_TIME = 15;
let puddles = [], PD = null, pdCool = 0;

ENT_MODEL.scp106 = () => {
  const g = new THREE.Group(), legs = [];
  const skinTex = canvasTex(128, 128, (x, w) => { x.fillStyle = '#2a2018'; x.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { const v = 10 + Math.random() * 40; x.fillStyle = `rgba(${v},${v * 0.8},${v * 0.6},${0.4 + Math.random() * 0.5})`; x.beginPath(); x.arc(Math.random() * w, Math.random() * w, 1 + Math.random() * 6, 0, 7); x.fill(); } for (let i = 0; i < 30; i++) { x.strokeStyle = 'rgba(0,0,0,.7)'; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); const sx = Math.random() * w; x.moveTo(sx, Math.random() * w * 0.4); x.lineTo(sx + (Math.random() - 0.5) * 8, w); x.stroke(); } });
  const sk = new THREE.MeshPhongMaterial({ map: skinTex, color: '#6a5a48', shininess: 60, specular: '#3a3020' }), goo = new THREE.MeshPhongMaterial({ color: '#050403', shininess: 120, specular: '#555' });
  [-0.13, 0.13].forEach(x => { const l = new THREE.Group(); l.position.set(x, 0.95, 0); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.95, 8), sk); m.position.y = -0.47; l.add(m); g.add(l); legs.push(l); });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.85, 10), sk); torso.position.set(0, 1.38, 0.08); torso.rotation.x = 0.35; g.add(torso); // 구부정한 노인 몸
  const head = new THREE.Group(); head.position.set(0, 1.92, 0.3); g.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), sk); skull.scale.set(0.9, 1.1, 0.95); head.add(skull); // 대머리, 주름진 얼굴
  const face = canvasTex(128, 128, (x, w) => { x.clearRect(0, 0, w, w); x.fillStyle = '#e8e0c0'; [[44, 52], [84, 52]].forEach(([a, b]) => { x.beginPath(); x.ellipse(a, b, 7, 5, 0, 0, 7); x.fill(); }); x.fillStyle = '#000'; [[44, 52], [84, 52]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 2.5, 0, 7); x.fill(); });
    x.fillStyle = '#0a0604'; x.beginPath(); x.moveTo(34, 82); x.quadraticCurveTo(64, 104, 94, 82); x.quadraticCurveTo(64, 92, 34, 82); x.fill(); x.fillStyle = '#c8b890'; for (let i = 0; i < 9; i++) x.fillRect(40 + i * 5.5, 84 + Math.sin(i / 8 * Math.PI) * 4, 3, 4); // 하얀 눈과 히죽 웃는 입
    x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 1.5; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(30 + i * 12, 30); x.lineTo(34 + i * 12, 40); x.stroke(); } });
  const fm = new THREE.Mesh(new THREE.SphereGeometry(0.197, 16, 12, Math.PI / 2 - 0.9, 1.8, 0.75, 1.3), new THREE.MeshBasicMaterial({ map: face, transparent: true })); fm.scale.copy(skull.scale); head.add(fm); // 얼굴 그림을 머리에 붙임
  const arms = []; [-1, 1].forEach(sx => { const a = new THREE.Group(); a.position.set(sx * 0.27, 1.7, 0.12); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.95, 7), sk); m.position.y = -0.47; a.add(m); for (let f = 0; f < 4; f++) { const fi = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.18, 4), goo); fi.position.set((f - 1.5) * 0.025, -1.02, 0.02); a.add(fi); } a.rotation.x = -0.5; a.rotation.z = sx * 0.12; g.add(a); arms.push(a); });
  for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.03 + Math.random() * 0.03, 6, 5), goo); d.scale.y = 2.2; d.position.set((Math.random() - 0.5) * 0.45, 0.6 + Math.random() * 1.3, 0.12 + Math.random() * 0.15); g.add(d); } // 몸에서 흘러내리는 검은 액체
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.75, 20), goo); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.02; g.add(pool); // 발밑의 검은 웅덩이
  g.userData = { legs, head, arms, gait: 'walk' }; return g;
};
ENT_INFO.scp106 = { name: 'SCP-106', where: '모든 백룸의 검은 웅덩이', when: '바닥의 검은 웅덩이를 밟으면 가끔(5%) 손이 나와 주머니 차원으로 끌고 가요. 거기서 15초 버티면 돌아와요. 잡히면 같은 방 모두 그 던전을 처음부터 해요.', look: '검게 썩어 녹아내린 듯한 노인. 하얀 눈과 히죽 웃는 입, 몸에서 검은 액체가 흘러요.', act: '주머니 차원에서 벽을 그냥 뚫고 천천히 다가와요. 잡히면 같은 방 친구들 모두 그 던전을 처음부터 해야 해요.', tip: '15초만 버티면 돼요. 벽을 뚫고 오니까 멀리 도망치고, 웅덩이는 피해 다니는 게 좋아요.', danger: '아주 위험 (모두 처음부터)' };
JS_D.scp106 = 1.6; JS_Y.scp106 = -1.75;
{ const _js = sfx.jscare; sfx.jscare = k => { _js(k); if (k === 'scp106' && AC) { ping(45, 0, 1.4, 0.35, 25); hit(0.05, 0.6, 0.25, 'lowpass', 300, 1); sfx.roar(0.25); } }; }
{ const _ei = entIcon; entIcon = function (k) { if (k !== 'scp106') return _ei(k); const c = document.createElement('canvas'); c.width = c.height = 120; const g = c.getContext('2d'); g.fillStyle = '#1a1612'; g.fillRect(0, 0, 120, 120); g.fillStyle = '#050403'; g.beginPath(); g.ellipse(60, 108, 46, 9, 0, 0, 7); g.fill(); g.fillStyle = '#4a3a2a'; g.fillRect(50, 48, 20, 36); g.fillRect(50, 84, 7, 24); g.fillRect(63, 84, 7, 24); g.beginPath(); g.ellipse(60, 34, 14, 16, 0, 0, 7); g.fill(); g.fillStyle = '#e8e0c0'; g.fillRect(53, 30, 4, 3); g.fillRect(63, 30, 4, 3); g.fillStyle = '#000'; g.fillRect(53, 40, 14, 2); return c.toDataURL(); }; }

function sfxSquelch() { if (!AC) return; hit(0, 0.4, 0.22, 'lowpass', 260, 2, 90); hit(0.12, 0.3, 0.14, 'bandpass', 500, 3, 150); ping(70, 0, 0.9, 0.25, 30); }
function puddleSetup() {
  puddles = []; PD = null; pdCool = 3; pdHud(null);
  if (L.id === 'hub' || !L.mazes || !L.mazes.length) return;
  const R = rng(((typeof mpSeed === 'function' && mpSeed(L.id + ':pud')) || (Date.now() ^ (Math.random() * 1e9))) >>> 0);
  const gm = new THREE.MeshPhongMaterial({ color: '#77787a', emissive: '#1c1c1e', shininess: 140, specular: '#9a9a9a' }); // Kay: 회색 웅덩이
  L.mazes.forEach(mz => {
    for (let k = 0; k < 5; k++) {
      const i = Math.floor(R() * mz.nx), j = 1 + Math.floor(R() * (mz.nz - 1)), x = mz.cx(i) + (R() - 0.5) * 1.2, z = mz.cz(j) + (R() - 0.5) * 1.2;
      const g = new THREE.Group(); g.position.set(x, mz.y + 0.012, z); root.add(g);
      for (let b = 0; b < 4; b++) { const m = new THREE.Mesh(new THREE.CircleGeometry(b ? 0.3 + R() * 0.25 : 0.8, 18), gm); m.rotation.x = -Math.PI / 2; m.position.set(b ? (R() - 0.5) * 1.1 : 0, b * 0.001, b ? (R() - 0.5) * 1.1 : 0); g.add(m); }
      puddles.push({ g, x, z, y: mz.y, inside: false });
    }
  });
}
function pdHud(t) {
  let e = $('pdHud'); if (!e) { e = document.createElement('div'); e.id = 'pdHud'; e.style.cssText = 'position:fixed;left:50%;top:52px;transform:translateX(-50%);z-index:8;background:rgba(40,0,0,.75);color:#fff;font:700 22px/1.3 Jua,sans-serif;padding:8px 18px;border-radius:14px;text-align:center;pointer-events:none;display:none;border:2px solid #a33'; document.body.appendChild(e); }
  e.style.display = t ? 'block' : 'none'; if (t) e.innerHTML = t; const mini = $('mini'); if (mini) mini.style.visibility = t ? 'hidden' : '';
}
function puddleTick(dt) {
  pdCool = Math.max(0, pdCool - dt); if (PD || mode !== 'play') return;
  for (const p of puddles) {
    const inn = Math.abs(P.pos.y - p.y) < 1 && Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 0.85;
    if (inn && !p.inside) { // 웅덩이에 새로 들어갈 때마다 한 번 굴림
      if (Math.random() < 0.5) hit(0, 0.15, 0.08, 'lowpass', 300, 2); // 질척
      if (pdCool <= 0 && (window.PD_FORCE || Math.random() < PUD_CHANCE)) { window.PD_FORCE = false; p.inside = true; return pdGrab(p); }
    }
    p.inside = inn;
  }
}
function pdGrab(p) { // 웅덩이에서 검은 손이 올라와 붙잡음
  mode = 'msg'; hold.atk = false; seeEnt('scp106'); sfxSquelch(); shake = 0.6;
  const hands = []; const gm = new THREE.MeshPhongMaterial({ color: '#070504', shininess: 90 });
  for (let i = 0; i < 4; i++) { const a = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 1.2, 7), gm); m.position.y = 0.6; a.add(m); for (let f = 0; f < 4; f++) { const fi = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.22, 4), gm); fi.position.set((f - 1.5) * 0.03, 1.28, 0); fi.rotation.x = 0.4; a.add(fi); }
    const ang = P.rot + (i - 1.5) * 0.5; a.position.set(P.pos.x + Math.sin(ang) * 0.55, P.pos.y - 1.3, P.pos.z + Math.cos(ang) * 0.55); a.rotation.set(-0.35 * Math.cos(ang - P.rot), 0, 0); a.lookAt(P.pos.x, P.pos.y - 1.3, P.pos.z); a.rotateX(Math.PI / 2 - 0.4); root.add(a); hands.push(a); }
  toast('😱 웅덩이에서 검은 손이...!', 1600);
  const t0 = performance.now(); const rise = () => { const k = (performance.now() - t0) / 900; hands.forEach((h, i) => h.position.y = P.pos.y - 1.3 + Math.min(1, k) * 1.5 + Math.sin(k * 20 + i) * 0.03); pitch = Math.max(-0.75, pitch - 0.02); if (k < 1.2) requestAnimationFrame(rise); }; rise();
  setTimeout(() => { sfxSquelch(); fade(() => { hands.forEach(h => root.remove(h)); pdEnter(p); }); }, 1250);
}
function pdBuild() { // 대충 만든 회색 콘크리트 미로 (멀리 떨어진 곳)
  const nx = 7, nz = 7, cs = 4.2, ox = -nx * cs / 2, z0 = 900, t = 0.25, H = 3.4, R = Math.random;
  const m = genMaze(nx, nz, R, 0.3, 2), wallsBefore = L.walls.length, objs = [];
  const wm = new THREE.MeshLambertMaterial({ color: '#8c8b87' }), fm = new THREE.MeshLambertMaterial({ color: '#5c5b58' }), cm = new THREE.MeshLambertMaterial({ color: '#3e3d3b' });
  const W = (x1, z1, x2, z2) => { const c = block(x1, z1, x2, z2, H, wm); objs.push(c.o); };
  const f = mesh(new THREE.PlaneGeometry(nx * cs, nz * cs), fm, ox + nx * cs / 2, 0.003, z0 - nz * cs / 2); f.rotation.x = -Math.PI / 2; objs.push(f);
  const c = mesh(new THREE.PlaneGeometry(nx * cs, nz * cs), cm, ox + nx * cs / 2, H, z0 - nz * cs / 2); c.rotation.x = Math.PI / 2; objs.push(c);
  for (let j = 0; j <= nz; j++) for (let i = 0; i < nx; i++) if (j === 0 || j === nz || m.S[i][j - 1]) W(ox + i * cs - t, z0 - j * cs + t, ox + (i + 1) * cs + t, z0 - j * cs - t);
  for (let i = 0; i <= nx; i++) for (let j = 0; j < nz; j++) if (i === 0 || i === nx || m.E[i - 1][j]) W(ox + i * cs - t, z0 - j * cs + t, ox + i * cs + t, z0 - (j + 1) * cs - t);
  for (let k = 0; k < 10; k++) { const s = mesh(new THREE.CircleGeometry(0.4 + Math.random() * 0.6, 14), new THREE.MeshBasicMaterial({ color: '#0a0806' }), ox + Math.random() * nx * cs, 0.006, z0 - Math.random() * nz * cs); s.rotation.x = -Math.PI / 2; objs.push(s); } // 검은 얼룩
  return { objs, walls: L.walls.slice(wallsBefore), start: new V3(ox + (3 + 0.5) * cs, 0, z0 - (3 + 0.5) * cs), corner: () => { const cc = [[0, 0], [nx - 1, 0], [0, nz - 1], [nx - 1, nz - 1]][Math.floor(Math.random() * 4)]; return new V3(ox + (cc[0] + 0.5) * cs, 0, z0 - (cc[1] + 0.5) * cs); } };
}
function pdClean() { if (!PD) return; PD.b.objs.forEach(o => root.remove(o)); const set = new Set(PD.b.walls); L.walls = L.walls.filter(w => !set.has(w)); if (PD.o) { root.remove(PD.o); camera.remove(PD.o); } PD = null; pdHud(null); scene.fog.near = PD_FOG[0]; scene.fog.far = PD_FOG[1]; }
let PD_FOG = [3, 30];
function pdEnter(p) {
  const b = pdBuild(), back = new V3(p.x, p.y, p.z); // 돌아올 자리: 웅덩이 바로 옆
  const mz = L.mazes.find(m => Math.abs(m.y - p.y) < 0.5); let ret = back.clone();
  if (mz) { const cl = mz.cell(p.x, p.z); if (cl) ret.set(mz.cx(cl[0]), mz.y, mz.cz(cl[1])); if (Math.hypot(ret.x - p.x, ret.z - p.z) < 1.2) ret.x += 1.3; }
  PD = { b, t: 0, left: PD_TIME, ret, retArea: curArea, o: null, spawn: 1.6 };
  PD_FOG = [scene.fog.near, scene.fog.far]; scene.fog.near = 2; scene.fog.far = 20;
  P.pos.copy(b.start); P.vel.set(0, 0, 0); P.vy = 0; yaw = Math.random() * 6.28; pitch = 0.05; mode = 'play'; show(null);
  { const inf = $('info'); if (inf) inf.innerHTML = '주머니 차원<small>SCP-106에게서 15초 버티기</small>'; }
  noise(0, 1.2, 0.12, 120); toast('🕳️ 주머니 차원으로 끌려왔어요!<br><small>15초 동안 SCP-106에게서 도망쳐요</small>', 2600);
}
function pdTick(dt) {
  if (!PD) return; if (mode !== 'play') return;
  PD.left -= dt; pdHud(`🕳️ 주머니 차원 · <b>${Math.max(0, Math.ceil(PD.left))}</b>초 버텨요`);
  if (Math.random() < dt * 0.6) ping(40 + Math.random() * 20, 0, 1.2, 0.08, 30); // 낮게 우는 소리
  if (!PD.o) { PD.spawn -= dt; if (PD.spawn <= 0) { const o = ENT_MODEL.scp106(); const c = PD.b.corner(); o.position.set(c.x, -2.2, c.z); root.add(o); PD.o = o; PD.rise = 0; sfxSquelch(); toast('바닥에서 무언가 올라와요...', 1400); } }
  else {
    const o = PD.o, p = o.position; if (PD.rise < 1) { PD.rise = Math.min(1, PD.rise + dt / 1.4); p.y = -2.2 + PD.rise * 2.2; }
    const dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = Math.hypot(dx, dz) || 1, sp = CLASSES[cls].speed * 0.72 * (PD.rise >= 1 ? 1 : 0.3);
    p.x += dx / d * sp * dt; p.z += dz / d * sp * dt; o.rotation.y = Math.atan2(dx, dz); animEnt(o, true, 2.2); // 벽을 그냥 뚫고 천천히 옴
    bgmDanger = Math.max(bgmDanger, 1 - d / 14);
    if (Math.random() < dt * 0.4) hit(0, 0.3, 0.06, 'lowpass', 200, 2);
    if (d < 1.25) return pdCatch();
  }
  if (PD.left <= 0) pdExit();
}
function pdExit() { // 15초 버팀 → 원래 세계로
  mode = 'msg'; const ret = PD.ret;
  fade(() => { pdClean(); P.pos.copy(ret); P.vel.set(0, 0, 0); P.vy = 0; curArea = ''; pdCool = 8; mode = 'play'; show(null); toast('😮‍💨 살아남았어요! 원래 세계로 돌아왔어요', 2400); });
}
function pdCatch() { // 주머니 차원에서 잡힘 → 점프스케어 → 같은 방 모두 처음부터
  if (typeof MP !== 'undefined') { MP.caught++; MP.lastEnt = 'scp106'; MP.rs = [L.id, ((MP.rs && MP.rs[1]) || 0) + 1]; }
  mode = 'msg'; hold.atk = false; if (run) run.deaths++; blackout(320); sfx.jsPre();
  const o = PD.o; root.remove(o); camera.add(o); o.rotation.set(0, 0, 0); o.position.y = 0; o.visible = false; const t0 = performance.now(); let hitDone = false;
  const lunge = () => { const k = (performance.now() - t0) / 1000 - 0.32; if (k > 1.25 || !PD) return; requestAnimationFrame(lunge); if (k < 0) return;
    if (!hitDone) { hitDone = true; o.visible = true; sfx.jscare('scp106'); shake = 1.0; scareFlash(); screenGlitch(140); }
    o.position.set(Math.sin(k * 70) * 0.06, JS_Y.scp106 + Math.sin(k * 53) * 0.05, k < 0.09 ? -6 + k / 0.09 * (6 - JS_D.scp106) : -JS_D.scp106 + Math.sin(k * 11) * 0.08); };
  lunge();
  setTimeout(() => { camera.remove(o); pdClean(); pdRestart('SCP-106에게 잡혔어요!'); }, 1550);
}
function pdRestart(why) { // 이 던전을 처음부터 (열쇠·상자 모두 다시)
  if (PD) pdClean(); if (typeof CH !== 'undefined' && CH) { (CH.cam ? camera : root).remove(CH.o); CH = null; }
  const id = L.id; enter(id);
  setTimeout(() => toast(`💀 ${why}<br><small style="font-size:.7em">${typeof MP !== 'undefined' && MP.room ? '같은 방 친구들 모두' : ''} 이 던전을 처음부터 다시 해요</small>`, 3200), 900);
}
{ const _ss = shopSetup; shopSetup = function () { _ss(); puddleSetup(); }; }
{ const _st = shopTick; shopTick = function (dt) { _st(dt); puddleTick(dt); pdTick(dt); }; }

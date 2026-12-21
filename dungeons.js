/* 던전 2~6: 공통 뼈대(입구 → 1층 → 계단 → 2층 → 보스 방) 위에 던전마다 다른 지형·장식·몬스터 */

/* ---------- 새 무늬 ---------- */
const tile2 = (a, b, line = 'rgba(0,0,0,.3)') => canvasTex(256, 256, g => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 128, y * 128, 128, 128); } g.strokeStyle = line; g.lineWidth = 4; g.strokeRect(0, 0, 256, 256); });
const bricks = (bg, cs) => canvasTex(256, 128, g => { g.fillStyle = bg; g.fillRect(0, 0, 256, 128); for (let r = 0; r < 4; r++) for (let c = -1; c < 5; c++) { g.fillStyle = cs[(r * 3 + c + 9) % 3]; g.fillRect(c * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26); } });
Object.assign(TEX, {
  toyTile: tile2('#2d5fb8', '#f4c34e'),
  toyWall: canvasTex(256, 128, g => { g.fillStyle = '#1d3566'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#f4c34e'; for (let x = 16; x < 256; x += 48) for (let y = 16; y < 128; y += 48) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 4 : 10; g.lineTo(x + Math.cos(a) * r + (y % 96 ? 24 : 0), y + Math.sin(a) * r); } g.fill(); } }),
  plank: canvasTex(256, 256, g => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#8a6238', '#7d5832', '#93693d'][i % 3]; g.fillRect(0, i * 32, 256, 31); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect((i * 71) % 256, i * 32, 3, 32); } }),
  gift: canvasTex(128, 128, g => { g.fillStyle = '#b8282f'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#f4c34e'; g.fillRect(54, 0, 20, 128); g.fillRect(0, 54, 128, 20); }),
  gift2: canvasTex(128, 128, g => { g.fillStyle = '#2f7a46'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#f6f3ea'; g.fillRect(54, 0, 20, 128); g.fillRect(0, 54, 128, 20); }),
  attic: canvasTex(256, 256, g => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#3b2a22', '#33241d', '#402e25'][i % 3]; g.fillRect(i * 32, 0, 31, 256); } }),
  starWall: canvasTex(256, 128, g => { g.fillStyle = '#1a1433'; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 40; i++) { g.fillStyle = i % 5 ? '#c9c2ff' : '#f4c34e'; g.fillRect((i * 97) % 256, (i * 53) % 128, 2 + (i % 3), 2 + (i % 3)); } }),
  marble: tile2('#dfe8f2', '#b9cadd', 'rgba(60,90,130,.35)'),
  ice: canvasTex(256, 256, g => { g.fillStyle = '#9fd3f0'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo((i * 61) % 256, 0); g.lineTo((i * 61 + 90) % 256, 256); g.stroke(); } }),
  iceWall: bricks('#5a7f9e', ['#a9cfe6', '#93bedb', '#bcdcef']),
  coal: canvasTex(256, 256, g => { g.fillStyle = '#1b1715'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { g.fillStyle = i % 9 ? '#2c2522' : '#ff6a1a'; g.fillRect((i * 83) % 256, (i * 47) % 256, 10, 8); } }),
  chimney: bricks('#2a120c', ['#7a2e1e', '#6a2618', '#86361f']),
  belt: canvasTex(128, 128, g => { g.fillStyle = '#2a2a30'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#f4c34e'; for (let y = 0; y < 128; y += 32) { g.beginPath(); g.moveTo(40, y + 24); g.lineTo(64, y + 6); g.lineTo(88, y + 24); g.lineTo(76, y + 24); g.lineTo(64, y + 15); g.lineTo(52, y + 24); g.fill(); } })
});

/* ---------- 새 몬스터 ---------- */
const eyes = (b, y, z, col = '#ff2a2a', s = 0.07, gap = 0.12) => [-gap, gap].forEach(x => mesh(new THREE.IcosahedronGeometry(s, 0), mat(col, col), x, y, z, b));
const wingPair = (b, y, col, w = 0.7, x = 0.25) => [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * x, y, 0); b.add(p); const m = mesh(new THREE.ConeGeometry(0.28, w, 3), mat(col), s * w / 2, 0, 0, p); m.rotation.z = s * Math.PI / 2; m.scale.z = 0.25; return p; });
const bossArms = (b, y, x, len, m) => [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * x, y, 0); b.add(p); mesh(new THREE.CylinderGeometry(0.18, 0.2, len, 7), m, 0, -len / 2, 0, p); p.rotation.z = s * 0.5; return p; });
function mk(build, walk, shadow = 0.9) { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); const ud = build(b) || {}; addShadow(g, shadow); g.userData = Object.assign({ b, walk }, ud); return g; }
Object.assign(MONSTERS, {
  soldier: () => mk(b => { // 태엽 병정
    const red = mat('#b8282f'), blue = mat('#1f3a78'), gold = mat('#f4c34e', '#6a4a08');
    const lL = limb(b, 0.18, 0.55, 0.2, blue, -0.13, 0.6), lR = limb(b, 0.18, 0.55, 0.2, blue, 0.13, 0.6);
    mesh(new THREE.BoxGeometry(0.5, 0.55, 0.32), red, 0, 0.88, 0, b); mesh(new THREE.BoxGeometry(0.52, 0.06, 0.34), mat('#f6f3ea'), 0, 0.7, 0, b);
    [-0.1, 0.1].forEach(x => mesh(new THREE.BoxGeometry(0.05, 0.05, 0.03), gold, x, 0.9, 0.17, b));
    mesh(new THREE.BoxGeometry(0.36, 0.34, 0.32), mat('#e8c4a0'), 0, 1.33, 0, b); eyes(b, 1.36, 0.17, '#ff3030', 0.05, 0.08);
    mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 8), mat('#16161c'), 0, 1.75, 0, b); mesh(new THREE.BoxGeometry(0.42, 0.04, 0.36), mat('#16161c'), 0, 1.5, 0, b);
    const key = new THREE.Group(); key.position.set(0, 0.95, -0.22); b.add(key); mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 5), gold, 0, 0, -0.08, key).rotation.x = Math.PI / 2; mesh(new THREE.TorusGeometry(0.1, 0.03, 4, 8), gold, -0.08, 0, -0.18, key); mesh(new THREE.TorusGeometry(0.1, 0.03, 4, 8), gold, 0.08, 0, -0.18, key);
    const arm = limb(b, 0.14, 0.5, 0.16, red, 0.33, 1.1); mesh(new THREE.BoxGeometry(0.04, 0.5, 0.04), mat('#c9c2b4'), 0, -0.6, 0.12, arm);
    return { lL, lR, flame: key, hand: arm, handBase: 0 };
  }, 'waddle'),
  robot: () => mk(b => { // 깡통 로봇
    const tin = mat('#9aa3ad'), dark = mat('#4a515a');
    mesh(new THREE.BoxGeometry(0.7, 0.65, 0.5), tin, 0, 0.55, 0, b); mesh(new THREE.BoxGeometry(0.3, 0.2, 0.05), mat('#d42b33', '#601010'), 0, 0.6, 0.26, b);
    mesh(new THREE.BoxGeometry(0.5, 0.4, 0.42), tin, 0, 1.1, 0, b); mesh(new THREE.BoxGeometry(0.42, 0.12, 0.05), dark, 0, 1.12, 0.22, b); eyes(b, 1.12, 0.25, '#4ff0ff', 0.055, 0.1);
    [-0.45, 0.45].forEach(x => mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 5), dark, x, 0.6, 0, b).rotation.z = 0.3 * Math.sign(x));
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 4), dark, 0, 1.45, 0, b);
    const flame = mesh(new THREE.IcosahedronGeometry(0.08, 0), mat('#ffde4a', '#ffb000'), 0, 1.62, 0, b);
    return { flame };
  }, 'hop'),
  nutcracker: () => mk(b => { // 거대 호두까기 인형 (보스)
    const red = mat('#a8222a'), blue = mat('#1f3a78'), gold = mat('#f4c34e', '#6a4a08');
    [-0.5, 0.5].forEach(x => mesh(new THREE.BoxGeometry(0.55, 1.4, 0.6), blue, x, 0.7, 0, b));
    mesh(new THREE.BoxGeometry(1.7, 1.6, 1.0), red, 0, 2.2, 0, b); mesh(new THREE.BoxGeometry(1.75, 0.14, 1.05), gold, 0, 1.5, 0, b);
    mesh(new THREE.BoxGeometry(1.2, 1.0, 0.95), mat('#e8c4a0'), 0, 3.5, 0, b); eyes(b, 3.65, 0.5, '#ff2020', 0.13, 0.25);
    mesh(new THREE.BoxGeometry(0.9, 0.3, 0.2), mat('#f6f3ea'), 0, 3.15, 0.5, b); for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(0.1, 0.12, 0.05), mat('#16161c'), -0.3 + i * 0.12, 3.15, 0.61, b);
    mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.0, 9), mat('#16161c'), 0, 4.5, 0, b);
    const flame = mesh(new THREE.ConeGeometry(0.2, 0.7, 6), mat('#d42b33'), 0, 5.3, 0, b);
    return { arms: bossArms(b, 2.8, 1.05, 1.5, red), flame };
  }, 'boss', 3.0),
  mimic: () => mk(b => { // 미믹 선물상자
    const box = new THREE.MeshPhongMaterial({ map: TEX.gift, flatShading: true });
    mesh(new THREE.BoxGeometry(0.85, 0.6, 0.85), box, 0, 0.35, 0, b);
    const lid = new THREE.Group(); lid.position.set(0, 0.65, -0.43); b.add(lid); mesh(new THREE.BoxGeometry(0.92, 0.18, 0.92), box, 0, 0.09, 0.43, lid); lid.rotation.x = -0.6;
    for (let i = 0; i < 5; i++) { mesh(new THREE.ConeGeometry(0.06, 0.16, 4), mat('#f6f3ea'), -0.3 + i * 0.15, 0.6, 0.38, b).rotation.x = Math.PI; }
    mesh(new THREE.BoxGeometry(0.4, 0.06, 0.4), mat('#d6455a'), 0, 0.62, 0.1, b); eyes(b, 0.85, 0.3, '#ffd23a', 0.08, 0.2);
    const flame = mesh(new THREE.TorusGeometry(0.14, 0.05, 4, 8), mat('#f4c34e'), 0, 0.95, 0.2, lid); return { flame, jaw: lid, jawBase: -0.6 };
  }, 'hop'),
  snake: () => mk(b => { // 리본 뱀
    const cs = ['#d42b33', '#f6f3ea']; for (let i = 0; i < 7; i++) { const a = i * 0.9; mesh(new THREE.IcosahedronGeometry(0.2 - i * 0.012, 0), mat(cs[i % 2]), Math.sin(a) * 0.35, 0.2, 0.3 - i * 0.18, b); }
    const jaw = new THREE.Group(); jaw.position.set(0, 0.42, 0.32); b.add(jaw); mesh(new THREE.BoxGeometry(0.4, 0.1, 0.42), mat('#a8222a'), 0, 0, 0.2, jaw); for (let i = 0; i < 3; i++) mesh(new THREE.ConeGeometry(0.04, 0.1, 4), mat('#f6f3ea'), -0.12 + i * 0.12, 0.08, 0.36, jaw);
    const head = mesh(new THREE.BoxGeometry(0.42, 0.3, 0.45), mat('#d42b33'), 0, 0.6, 0.5, b); eyes(b, 0.7, 0.74, '#ffe14a', 0.06, 0.12);
    mesh(new THREE.BoxGeometry(0.04, 0.02, 0.2), mat('#ff6a8a'), 0, 0.46, 0.8, b);
    [-1, 1].forEach(s => { const bow = mesh(new THREE.ConeGeometry(0.14, 0.3, 4), mat('#f4c34e'), s * 0.18, 0.88, 0.4, b); bow.rotation.z = s * 1.3; });
    return { jaw, jawBase: 0 };
  }, 'waddle'),
  giftGiant: () => mk(b => { // 포장지 거인 (보스)
    const m1 = new THREE.MeshPhongMaterial({ map: TEX.gift, flatShading: true }), m2 = new THREE.MeshPhongMaterial({ map: TEX.gift2, flatShading: true });
    mesh(new THREE.BoxGeometry(2.2, 1.6, 1.6), m2, 0, 0.8, 0, b); mesh(new THREE.BoxGeometry(1.8, 1.4, 1.4), m1, 0, 2.3, 0, b); mesh(new THREE.BoxGeometry(1.2, 1.0, 1.1), m2, 0, 3.5, 0, b);
    eyes(b, 3.6, 0.57, '#ff2020', 0.14, 0.26); mesh(new THREE.BoxGeometry(0.7, 0.18, 0.05), mat('#16161c'), 0, 3.2, 0.57, b);
    const flame = new THREE.Group(); flame.position.set(0, 4.15, 0); b.add(flame); [-1, 1].forEach(s => { const c = mesh(new THREE.ConeGeometry(0.28, 0.6, 4), mat('#f4c34e'), s * 0.3, 0, 0, flame); c.rotation.z = s * 1.4; });
    return { arms: bossArms(b, 2.7, 1.1, 1.6, m1), flame };
  }, 'boss', 3.0),
  bat: () => mk(b => { // 전구 박쥐
    mesh(new THREE.SphereGeometry(0.3, 8, 6), mat('#ffe28a', '#c08a10'), 0, 1.1, 0, b); mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.18, 6), mat('#8a8a95'), 0, 1.45, 0, b);
    eyes(b, 1.15, 0.26, '#d42b33', 0.06, 0.1); [-1, 1].forEach(s => mesh(new THREE.ConeGeometry(0.06, 0.18, 3), mat('#3a2a50'), s * 0.15, 1.38, 0.05, b));
    return { wings: wingPair(b, 1.12, '#3a2a50', 0.75, 0.25) };
  }, 'float', 0.6),
  shade: () => mk(b => { // 그림자 요정
    mesh(new THREE.ConeGeometry(0.4, 1.0, 7), mat('#1b1530'), 0, 0.7, 0, b); mesh(new THREE.IcosahedronGeometry(0.27, 0), mat('#241c40'), 0, 1.3, 0, b);
    eyes(b, 1.33, 0.22, '#e8e4ff', 0.06, 0.1); mesh(new THREE.OctahedronGeometry(0.08), mat('#c9c2ff', '#8a80ff'), 0, 1.7, 0, b);
    return { wings: wingPair(b, 1.0, '#5a4a9a', 0.6, 0.2) };
  }, 'float', 0.6),
  owl: () => mk(b => { // 별똥 부엉이 (보스)
    const body = mat('#3b2a66'); const o = mesh(new THREE.IcosahedronGeometry(1.5, 1), body, 0, 2.0, 0, b); o.scale.set(1, 1.2, 0.9);
    mesh(new THREE.IcosahedronGeometry(1.0, 1), mat('#c9b8e8'), 0, 1.7, 0.6, b).scale.set(0.9, 1, 0.4);
    [-0.55, 0.55].forEach(x => { mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.1, 10), mat('#f4c34e', '#7a5a10'), x, 3.0, 1.15, b).rotation.x = Math.PI / 2; mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 8), mat('#16161c'), x, 3.0, 1.2, b).rotation.x = Math.PI / 2; });
    mesh(new THREE.ConeGeometry(0.16, 0.4, 4), mat('#f4a23a'), 0, 2.6, 1.25, b).rotation.x = Math.PI / 2;
    [-1, 1].forEach(s => { const e = mesh(new THREE.ConeGeometry(0.25, 0.7, 4), body, s * 0.8, 3.75, 0, b); e.rotation.z = -s * 0.3; });
    const flame = mesh(new THREE.OctahedronGeometry(0.3), mat('#fff3a0', '#ffd23a'), 0, 4.4, 0, b);
    const wings = wingPair(b, 2.4, '#2a1d4c', 1.8, 1.2); return { arms: wings, wings, flame };
  }, 'boss', 3.0),
  slime: () => mk(b => { // 눈덩이 슬라임
    const s = mesh(new THREE.IcosahedronGeometry(0.55, 1), mat('#f2f7ff'), 0, 0.5, 0, b); s.scale.y = 0.8;
    eyes(b, 0.65, 0.45, '#2d7fe0', 0.08, 0.17); mesh(new THREE.BoxGeometry(0.25, 0.05, 0.03), mat('#2a3550'), 0, 0.45, 0.5, b);
    const flame = new THREE.Group(); flame.position.set(0, 0.95, 0); b.add(flame); for (let i = 0; i < 4; i++) { const c = mesh(new THREE.ConeGeometry(0.06, 0.25, 4), mat('#9fd3f0', '#3a7fb0'), Math.cos(i * 1.57) * 0.18, 0, Math.sin(i * 1.57) * 0.18, flame); }
    return { flame };
  }, 'hop'),
  iceKnight: () => mk(b => { // 얼음 기사
    const ice = mat('#a9d6f2'), deep = mat('#4a7fb0');
    const lL = limb(b, 0.2, 0.55, 0.22, deep, -0.14, 0.6), lR = limb(b, 0.2, 0.55, 0.22, deep, 0.14, 0.6);
    mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.6, 6), ice, 0, 0.9, 0, b); mesh(new THREE.IcosahedronGeometry(0.28, 0), ice, 0, 1.4, 0, b);
    mesh(new THREE.BoxGeometry(0.36, 0.06, 0.05), mat('#9ff6ff', '#4ff0ff'), 0, 1.42, 0.25, b);
    mesh(new THREE.ConeGeometry(0.1, 0.35, 4), deep, 0, 1.75, 0, b);
    const sw = new THREE.Group(); sw.position.set(0.42, 0.95, 0.1); b.add(sw); mesh(new THREE.BoxGeometry(0.06, 0.9, 0.12), mat('#e6f6ff', '#5ab0ff'), 0, 0.35, 0, sw); sw.rotation.x = -0.4;
    return { lL, lR, hand: sw, handBase: -0.4 };
  }, 'waddle'),
  snowGiant: () => mk(b => { // 눈보라 거인 (보스)
    const snow = mat('#f2f7ff');
    mesh(new THREE.IcosahedronGeometry(1.4, 1), snow, 0, 1.3, 0, b); mesh(new THREE.IcosahedronGeometry(1.05, 1), snow, 0, 3.0, 0, b); mesh(new THREE.IcosahedronGeometry(0.75, 1), snow, 0, 4.3, 0, b);
    eyes(b, 4.45, 0.66, '#2d7fe0', 0.13, 0.25); mesh(new THREE.ConeGeometry(0.12, 0.6, 5), mat('#f08a2a'), 0, 4.25, 0.9, b).rotation.x = Math.PI / 2;
    [0, 1, 2].forEach(i => mesh(new THREE.IcosahedronGeometry(0.1, 0), mat('#16161c'), 0, 3.4 - i * 0.4, 1.02 - i * 0.02, b));
    const flame = new THREE.Group(); flame.position.set(0, 5.05, 0); b.add(flame); for (let i = 0; i < 5; i++) mesh(new THREE.ConeGeometry(0.1, 0.45, 4), mat('#9fd3f0', '#3a7fb0'), Math.cos(i * 1.26) * 0.35, 0, Math.sin(i * 1.26) * 0.35, flame);
    return { arms: bossArms(b, 3.2, 1.0, 1.7, mat('#5a3a20')), flame };
  }, 'boss', 3.0),
  ovenBeast: () => mk(b => { // 화난 오븐 괴물 (부엌 보스)
    const iron = mat('#2b2b33'), rim = mat('#55555f');
    mesh(new THREE.BoxGeometry(3.0, 3.0, 2.2), iron, 0, 1.9, 0, b); mesh(new THREE.BoxGeometry(3.2, 0.25, 2.4), rim, 0, 3.5, 0, b);
    [-1.1, 1.1].forEach(x => [-0.8, 0.8].forEach(z => mesh(new THREE.CylinderGeometry(0.18, 0.25, 0.5, 6), rim, x, 0.25, z, b)));
    mesh(new THREE.BoxGeometry(2.0, 1.1, 0.1), mat('#ff6a1a', '#ff4a00'), 0, 1.6, 1.11, b);
    for (let i = 0; i < 6; i++) { mesh(new THREE.ConeGeometry(0.12, 0.3, 4), mat('#c9c2b4'), -0.8 + i * 0.32, 2.05, 1.16, b).rotation.x = Math.PI; mesh(new THREE.ConeGeometry(0.12, 0.3, 4), mat('#c9c2b4'), -0.8 + i * 0.32, 1.15, 1.16, b); }
    [-0.7, 0.7].forEach((x, i) => { mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 10), mat('#ffd23a', '#ff9a00'), x, 2.85, 1.12, b).rotation.x = Math.PI / 2; const br = mesh(new THREE.BoxGeometry(0.7, 0.1, 0.06), mat('#16161c'), x, 3.2, 1.14, b); br.rotation.z = i ? -0.4 : 0.4; });
    mesh(new THREE.CylinderGeometry(0.35, 0.4, 1.4, 8), rim, 0.8, 4.3, -0.4, b);
    const flame = mesh(new THREE.ConeGeometry(0.35, 0.9, 6), mat('#ff8a1a', '#ff5a00'), 0.8, 5.4, -0.4, b);
    return { arms: bossArms(b, 3.0, 1.75, 1.6, rim), flame };
  }, 'boss', 3.4),
  musicBox: () => mk(b => { // 고장 난 오르골 (공방 보스)
    const wood = mat('#6a2f6a'), gold = mat('#f4c34e', '#7a5a10');
    mesh(new THREE.BoxGeometry(3.0, 1.6, 2.2), wood, 0, 0.8, 0, b); mesh(new THREE.BoxGeometry(3.1, 0.15, 2.3), gold, 0, 1.65, 0, b);
    const lid = new THREE.Group(); lid.position.set(0, 1.7, -1.1); b.add(lid); mesh(new THREE.BoxGeometry(3.0, 0.3, 2.2), wood, 0, 0.15, 1.1, lid); lid.rotation.x = -1.2;
    const gear = (x, y, r) => { const g = mesh(new THREE.CylinderGeometry(r, r, 0.15, 12), gold, x, y, 1.12, b); g.rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; mesh(new THREE.BoxGeometry(0.14, 0.14, 0.15), gold, x + Math.cos(a) * r, y + Math.sin(a) * r, 1.12, b); } };
    gear(-0.8, 0.8, 0.4); gear(0.6, 0.9, 0.3);
    const dancer = new THREE.Group(); dancer.position.set(0, 1.75, 0); b.add(dancer);
    mesh(new THREE.ConeGeometry(0.6, 0.7, 10), mat('#f6c6d8'), 0, 0.9, 0, dancer); mesh(new THREE.CylinderGeometry(0.12, 0.15, 1.0, 6), mat('#f6c6d8'), 0, 1.5, 0, dancer); mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 4), mat('#e8c4a0'), 0, 0.3, 0, dancer);
    mesh(new THREE.IcosahedronGeometry(0.28, 0), mat('#e8c4a0'), 0, 2.2, 0, dancer); eyes(dancer, 2.25, 0.24, '#d42b33', 0.07, 0.1);
    const flame = mesh(new THREE.OctahedronGeometry(0.2), mat('#f4c34e', '#c08a10'), 0, 2.6, 0, dancer);
    const arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.15, 1.9, 0); dancer.add(p); mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 4), mat('#e8c4a0'), 0, -0.4, 0, p); p.rotation.z = s * 2.4; return p; });
    return { arms, flame, spin: dancer };
  }, 'boss', 3.2),
  sackMonster: () => mk(b => { // 산타 자루 괴물 (창고 보스)
    const sack = mat('#8a6a42'), dark = mat('#5b4428');
    const body = mesh(new THREE.IcosahedronGeometry(1.7, 1), sack, 0, 1.8, 0, b); body.scale.set(1, 1.15, 0.9);
    mesh(new THREE.CylinderGeometry(0.6, 1.0, 0.8, 8), sack, 0, 3.8, 0, b); mesh(new THREE.TorusGeometry(0.65, 0.12, 5, 10), mat('#d42b33'), 0, 3.5, 0, b).rotation.x = Math.PI / 2;
    for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(0.5, 0.06, 0.06), dark, (i % 2 ? 0.6 : -0.7), 1.0 + i * 0.35, 1.45, b).rotation.z = i * 0.7;
    eyes(b, 2.5, 1.45, '#ffd23a', 0.16, 0.45); mesh(new THREE.BoxGeometry(1.0, 0.35, 0.1), mat('#1a0b05'), 0, 1.8, 1.52, b);
    for (let i = 0; i < 4; i++) mesh(new THREE.ConeGeometry(0.08, 0.2, 4), mat('#f6f3ea'), -0.35 + i * 0.23, 1.95, 1.56, b).rotation.x = Math.PI;
    const flame = new THREE.Group(); flame.position.set(0, 4.3, 0); b.add(flame); [['#2d5fb8', -0.3], ['#2f8a4a', 0.3], ['#f4c34e', 0]].forEach(([c, x], i) => mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), mat(c), x, i * 0.25, 0, flame));
    return { arms: bossArms(b, 2.6, 1.55, 1.7, mat('#d42b33')), flame };
  }, 'boss', 3.2),
  chandelier: () => mk(b => { // 얼음 샹들리에 (연회장 보스): 공중에 떠 있음
    const ice = new THREE.MeshPhongMaterial({ color: '#cdeeff', transparent: true, opacity: 0.85, shininess: 90, flatShading: true }), gold = mat('#e6f6ff', '#3a7fb0');
    mesh(new THREE.CylinderGeometry(0.05, 0.05, 4, 4), mat('#8a8a95'), 0, 6.0, 0, b);
    mesh(new THREE.TorusGeometry(1.8, 0.12, 6, 18), gold, 0, 3.2, 0, b).rotation.x = Math.PI / 2; mesh(new THREE.TorusGeometry(1.1, 0.1, 6, 14), gold, 0, 3.9, 0, b).rotation.x = Math.PI / 2;
    mesh(new THREE.OctahedronGeometry(0.9, 0), ice, 0, 3.5, 0, b).scale.y = 1.5;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const ic = mesh(new THREE.ConeGeometry(0.13, 0.9, 5), ice, Math.cos(a) * 1.8, 2.6, Math.sin(a) * 1.8, b); ic.rotation.x = Math.PI; mesh(new THREE.ConeGeometry(0.07, 0.2, 4), mat('#9ff6ff', '#4ff0ff'), Math.cos(a) * 1.8, 3.45, Math.sin(a) * 1.8, b); }
    eyes(b, 3.6, 0.75, '#4ff0ff', 0.14, 0.3);
    const flame = mesh(new THREE.OctahedronGeometry(0.35), mat('#9ff6ff', '#4ff0ff'), 0, 2.3, 0, b);
    return { arms: bossArms(b, 3.2, 1.9, 1.4, ice), flame, hover: 0.6 };
  }, 'boss', 3.0),
  sootSprite: () => mk(b => { // 그을음 요정
    const o = mesh(new THREE.IcosahedronGeometry(0.42, 0), mat('#1a1614'), 0, 1.0, 0, b);
    for (let i = 0; i < 8; i++) mesh(new THREE.TetrahedronGeometry(0.15), mat('#2a2420'), Math.cos(i) * 0.38, 1.0 + Math.sin(i * 2) * 0.3, Math.sin(i) * 0.38, b);
    eyes(b, 1.05, 0.37, '#ff8a1a', 0.08, 0.15); const flame = mesh(new THREE.IcosahedronGeometry(0.06, 0), mat('#ff6a1a', '#ff4a00'), 0.2, 1.5, 0, b);
    return { flame };
  }, 'float', 0.6),
  crow: () => mk(b => { // 굴뚝 까마귀
    const blk = mat('#1d1b24'); const o = mesh(new THREE.IcosahedronGeometry(0.4, 0), blk, 0, 0.7, 0, b); o.scale.set(0.9, 0.9, 1.3);
    mesh(new THREE.IcosahedronGeometry(0.26, 0), blk, 0, 1.15, 0.3, b); mesh(new THREE.ConeGeometry(0.08, 0.3, 4), mat('#f4a23a'), 0, 1.12, 0.6, b).rotation.x = Math.PI / 2;
    eyes(b, 1.22, 0.48, '#ffd23a', 0.05, 0.1); mesh(new THREE.ConeGeometry(0.2, 0.4, 3), blk, 0, 0.75, -0.55, b).rotation.x = -Math.PI / 2;
    return { wings: wingPair(b, 0.8, '#2a2833', 0.6, 0.3) };
  }, 'hop'),
  chimneyDragon: () => mk(b => { // 굴뚝 용 (마지막 보스)
    const brick = new THREE.MeshPhongMaterial({ map: rep(TEX.chimney, 1, 2), flatShading: true }), coal = mat('#2a2420');
    mesh(new THREE.CylinderGeometry(1.1, 1.4, 2.6, 8), brick, 0, 1.3, 0, b); mesh(new THREE.CylinderGeometry(0.75, 1.0, 1.4, 8), brick, 0, 3.2, 0.2, b);
    const head = new THREE.Group(); head.position.set(0, 4.3, 0.5); b.add(head);
    mesh(new THREE.BoxGeometry(1.2, 0.9, 1.4), coal, 0, 0, 0, head); mesh(new THREE.BoxGeometry(1.0, 0.35, 0.8), coal, 0, -0.35, 0.8, head);
    eyes(head, 0.2, 0.71, '#ff4a1a', 0.13, 0.3); [-1, 1].forEach(s => { const h = mesh(new THREE.ConeGeometry(0.14, 0.7, 5), mat('#c9c2b4'), s * 0.4, 0.7, -0.3, head); h.rotation.x = -0.5; });
    const flame = mesh(new THREE.ConeGeometry(0.3, 0.9, 6), mat('#ff8a1a', '#ff4a00'), 0, -0.35, 1.5, head); flame.rotation.x = Math.PI / 2;
    const wings = wingPair(b, 3.0, '#4a1d14', 2.0, 0.9); return { arms: wings, wings, flame };
  }, 'boss', 3.2)
});


/* ---------- 백룸 무늬 ---------- */
const paperTex = (bg, ln) => canvasTex(256, 256, g => { g.fillStyle = bg; g.fillRect(0, 0, 256, 256); g.strokeStyle = ln; g.lineWidth = 3; for (let x = 8; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } g.fillStyle = 'rgba(90,70,20,.18)'; for (let i = 0; i < 30; i++) g.fillRect((i * 83) % 256, (i * 47) % 256, 14, 22); g.fillStyle = 'rgba(160,30,30,.25)'; for (let y = 20; y < 256; y += 64) for (let x = 24; x < 256; x += 64) { g.fillRect(x, y, 3, 14); } });
Object.assign(TEX, {
  yellowPaper: paperTex('#b8a35a', 'rgba(120,100,40,.45)'), yellowPaper2: paperTex('#9c8a4a', 'rgba(90,75,30,.5)'),
  ceilTile: canvasTex(64, 64, g => { g.fillStyle = '#d9cf9a'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(90,80,40,.35)'; g.fillRect(0, 0, 64, 2); g.fillRect(0, 0, 2, 64); for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(120,105,60,.25)'; g.fillRect((i * 29) % 64, (i * 47) % 64, 1, 1); } g.fillStyle = 'rgba(110,90,40,.2)'; g.beginPath(); g.arc(44, 20, 9, 0, 7); g.fill(); }),
  ...(() => {
    const noiseFill = (g, w, h, n, cols) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const s = 1 + (i % 3); g.fillRect((i * 37 + (i >> 3) * 11) % w, (i * 61 + (i >> 2) * 7) % h, s, s); } };
    const stain = (g, n, col, w) => { for (let i = 0; i < n; i++) { g.fillStyle = col; g.beginPath(); g.ellipse((i * 83) % w, (i * 47 + 30) % w, 8 + (i * 13) % 22, 5 + (i * 7) % 14, 0, 0, 7); g.fill(); } };
    const conc = (bg, joints) => canvasTex(128, 128, (g, w) => { g.fillStyle = bg; g.fillRect(0, 0, w, w); noiseFill(g, w, w, 700, ['rgba(0,0,0,.08)', 'rgba(255,255,255,.07)']); stain(g, 4, 'rgba(60,55,45,.12)', w); if (joints) { g.fillStyle = 'rgba(40,40,40,.35)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, w); } });
    const tiles = (bg, line, n) => canvasTex(128, 128, (g, w) => { g.fillStyle = bg; g.fillRect(0, 0, w, w); g.fillStyle = line; const s = w / n; for (let i = 0; i < n; i++) { g.fillRect(i * s, 0, 2, w); g.fillRect(0, i * s, w, 2); } noiseFill(g, w, w, 120, ['rgba(0,0,0,.04)']); });
    return {
      concreteF: conc('#8a8a86', true), concreteF2: conc('#7a7a76', true), concreteW: conc('#a8a8a2', false), concreteW2: conc('#98988f', false), concreteC: conc('#c8c8c2', true),
      officeF: canvasTex(128, 128, (g, w) => { g.fillStyle = '#5a6272'; g.fillRect(0, 0, w, w); noiseFill(g, w, w, 900, ['rgba(20,24,34,.35)', 'rgba(140,150,170,.25)']); }),
      officeW: canvasTex(128, 128, (g, w) => { g.fillStyle = '#8f98a6'; g.fillRect(0, 0, w, w); noiseFill(g, w, w, 600, ['rgba(40,46,60,.25)', 'rgba(200,210,225,.2)']); g.fillStyle = '#5a606a'; g.fillRect(0, 0, w, 6); g.fillRect(0, 0, 4, w); g.fillStyle = 'rgba(30,34,40,.25)'; g.fillRect(0, w - 18, w, 18); }),
      hotelF: canvasTex(128, 128, (g, w) => { g.fillStyle = '#7a1e22'; g.fillRect(0, 0, w, w); g.strokeStyle = '#c89a40'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(i * 32 + 16, 0); g.lineTo(i * 32 + 32, 16); g.lineTo(i * 32 + 16, 32); g.lineTo(i * 32, 16); g.closePath(); g.stroke(); } g.fillStyle = '#5a1418'; g.fillRect(0, 40, w, 88); noiseFill(g, w, w, 500, ['rgba(0,0,0,.2)']); }),
      hotelW: canvasTex(128, 128, (g, w) => { g.fillStyle = '#d8c8a0'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(150,110,60,.35)'; for (let x = 0; x < w; x += 32) for (let y = 0; y < w; y += 32) { g.beginPath(); g.ellipse(x + 16, y + 16, 6, 10, 0, 0, 7); g.fill(); } g.fillStyle = '#6a3a22'; g.fillRect(0, w - 24, w, 24); stain(g, 3, 'rgba(90,70,40,.15)', w); }),
      ceilWhite: tiles('#e8eaec', 'rgba(120,124,130,.45)', 2),
      grate: canvasTex(64, 64, (g, w) => { g.fillStyle = '#3a3c40'; g.fillRect(0, 0, w, w); g.fillStyle = '#6a6e74'; for (let i = 0; i < 8; i++) { g.fillRect(i * 8, 0, 3, w); g.fillRect(0, i * 8, w, 3); } }),
      pipeW: canvasTex(128, 128, (g, w) => { g.fillStyle = '#6a665e'; g.fillRect(0, 0, w, w); noiseFill(g, w, w, 500, ['rgba(0,0,0,.12)']); [[20, 10, '#8a8e94'], [44, 7, '#9a6a44'], [96, 12, '#7a7e84']].forEach(([y, r, c]) => { g.fillStyle = c; g.fillRect(0, y - r, w, r * 2); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, y - r + 2, w, 2); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, y + r - 3, w, 3); }); stain(g, 3, 'rgba(90,60,30,.25)', w); }),
      pipeW2: canvasTex(128, 128, (g, w) => { g.fillStyle = '#5a564e'; g.fillRect(0, 0, w, w); noiseFill(g, w, w, 500, ['rgba(0,0,0,.14)']); [[30, 14, '#7a7e84'], [70, 6, '#a8703e'], [104, 9, '#8a8e94']].forEach(([y, r, c]) => { g.fillStyle = c; g.fillRect(0, y - r, w, r * 2); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(0, y - r + 2, w, 2); }); g.fillStyle = '#c8a020'; for (let x = 0; x < w; x += 32) g.fillRect(x, 120, 16, 8); }),
      poolTile: tiles('#eef4f6', 'rgba(140,170,180,.5)', 8), poolWall: tiles('#e4f0f4', 'rgba(120,160,175,.5)', 8),
      elecF: canvasTex(64, 64, (g, w) => { g.fillStyle = '#5a5e64'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) g.fillRect(i * 8 + 2, j * 8 + 3, 5, 2); }),
      elecW: canvasTex(128, 128, (g, w) => { g.fillStyle = '#8a9096'; g.fillRect(0, 0, w, w); g.fillStyle = '#6a7076'; g.fillRect(14, 20, 44, 64); g.fillRect(70, 20, 44, 64); g.fillStyle = '#3a3e44'; [20, 30, 40, 50].forEach(y => { g.fillRect(20, y, 30, 3); g.fillRect(76, y, 30, 3); }); g.fillStyle = '#e8c020'; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 128); g.lineTo(x + 8, 112); g.lineTo(x + 16, 112); g.lineTo(x + 8, 128); g.fill(); } g.fillStyle = '#c03020'; g.fillRect(56, 6, 16, 8); }),
      elecW2: canvasTex(128, 128, (g, w) => { g.fillStyle = '#7a8086'; g.fillRect(0, 0, w, w); g.fillStyle = '#505660'; for (let x = 8; x < w; x += 24) g.fillRect(x, 0, 6, w); g.fillStyle = '#2a2e34'; g.fillRect(0, 60, w, 8); g.fillStyle = '#e8c020'; g.fillRect(0, 118, w, 10); g.fillStyle = '#222'; for (let x = 0; x < w; x += 20) g.fillRect(x, 118, 10, 10); })
    };
  })(),
  carpet: canvasTex(128, 128, g => { g.fillStyle = '#7a6a3a'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 400; i++) { g.fillStyle = i % 3 ? 'rgba(60,50,20,.35)' : 'rgba(150,130,70,.3)'; g.fillRect((i * 37) % 128, (i * 61) % 128, 2, 2); } }),
  carpet2: canvasTex(128, 128, g => { g.fillStyle = '#5e5230'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 400; i++) { g.fillStyle = i % 3 ? 'rgba(30,26,10,.4)' : 'rgba(120,100,50,.3)'; g.fillRect((i * 37) % 128, (i * 61) % 128, 2, 2); } g.fillStyle = 'rgba(20,30,20,.25)'; g.beginPath(); g.arc(40, 70, 30, 0, 7); g.fill(); })
});
// 천장 형광등 판 (빛 계산 없이 밝게 보이는 판, 가끔 깜빡임)

/* ---------- 미로 던전: 입구 → 1층 미로 → 계단 → 2층 미로 → 보스 방 ---------- */
const Y2 = 1.8, MWH = 3.6, STAIR = 7;
function rng(seed) { let s = (seed >>> 0) || 7; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const FACE173 = new Image(); FACE173.src = 'data:image/webp;base64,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'; // SCP-173 얼굴 (Kay가 준 참고 사진에서 오려 좌우 맞춤)
function genMaze(nx, nz, R, loops = 0.14, rooms = 2) {
  const grid = () => Array.from({ length: nx }, () => Array(nz).fill(true));
  const E = grid(), S = grid(), seen = Array.from({ length: nx }, () => Array(nz).fill(false)), mid = nx >> 1;
  const open = (i, j, a, b) => { if (a === i + 1) E[i][j] = false; else if (a === i - 1) E[a][j] = false; else if (b === j + 1) S[i][j] = false; else S[i][b] = false; };
  const st = [[mid, 0]]; seen[mid][0] = true;
  while (st.length) {
    const [i, j] = st[st.length - 1];
    const nb = [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]].filter(([a, b]) => a >= 0 && a < nx && b >= 0 && b < nz && !seen[a][b]);
    if (!nb.length) { st.pop(); continue; }
    const [a, b] = nb[Math.floor(R() * nb.length)]; open(i, j, a, b); seen[a][b] = true; st.push([a, b]);
  }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (i < nx - 1 && R() < loops) E[i][j] = false; if (j < nz - 1 && R() < loops) S[i][j] = false; }
  for (let r = 0; r < rooms; r++) { const i = 1 + Math.floor(R() * (nx - 3)), j = 1 + Math.floor(R() * (nz - 3)); E[i][j] = E[i][j + 1] = S[i][j] = S[i + 1][j] = false; }
  return { nx, nz, E, S, mid };
}
// 미로 한 층 만들기 (바닥·벽, 칸 좌표 도우미)
function mazeFloor(o) {
  const { nx, nz, cs, z0, y, R } = o, mz = genMaze(nx, nz, R, o.loops, o.rooms);
  const ox = -nx * cs / 2, t = 0.22, wtex = o.wall;
  Object.assign(mz, { id: o.id, cs, ox, z0, y, z1: z0 - nz * cs, seen: Array.from({ length: nx }, () => Array(nz).fill(false)) });
  mz.cx = i => ox + (i + 0.5) * cs; mz.cz = j => z0 - (j + 0.5) * cs;
  mz.cell = (x, z) => { const i = Math.floor((x - ox) / cs), j = Math.floor((z0 - z) / cs); return i >= 0 && i < nx && j >= 0 && j < nz ? [i, j] : null; };
  mz.pass = (i, j, a, b) => { if (a < 0 || b < 0 || a >= nx || b >= nz) return false; if (a === i + 1) return !mz.E[i][j]; if (a === i - 1) return !mz.E[a][j]; if (b === j + 1) return !mz.S[i][j]; return !mz.S[i][b]; };
  mz.walls = (i, j) => [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]].filter(([a, b]) => !mz.pass(i, j, a, b)).length;
  floor(ox, z0, ox + nx * cs, mz.z1, y, o.tex, 2.6);
  { // 천장 (1인칭에서 올려다보면 보임)
    const w = nx * cs, d = nz * cs, cm = o.ceil ? new THREE.MeshBasicMaterial({ map: rep(o.ceil, w / 2.4, d / 2.4), color: o.ceilCol || '#ffffff' }) : new THREE.MeshLambertMaterial({ color: '#1c1612' });
    const c = mesh(new THREE.PlaneGeometry(w, d), cm, ox + w / 2, y + MWH, z0 - d / 2); c.rotation.x = Math.PI / 2; (L.ceils || (L.ceils = [])).push({ m: cm, col: cm.color.clone() }); }
  const W = (x1, z1, x2, z2) => wall(x1, z1, x2, z2, y, wtex, null, MWH);
  for (let j = 0; j <= nz; j++) { // 가로 벽 (붙은 칸끼리 합쳐서 하나로)
    let run = -1;
    for (let i = 0; i <= nx; i++) {
      const has = i < nx && (j === 0 ? i !== mz.mid : j === nz ? i !== mz.mid : mz.S[i][j - 1]);
      if (has && run < 0) run = i;
      if (!has && run >= 0) { W(ox + run * cs - t, z0 - j * cs + t, ox + i * cs + t, z0 - j * cs - t); run = -1; }
    }
  }
  for (let i = 0; i <= nx; i++) { // 세로 벽
    let run = -1;
    for (let j = 0; j <= nz; j++) {
      const has = j < nz && (i === 0 || i === nx || mz.E[i - 1][j]);
      if (has && run < 0) run = j;
      if (!has && run >= 0) { W(ox + i * cs - t, z0 - run * cs + t, ox + i * cs + t, z0 - j * cs - t); run = -1; }
    }
  }
  // 칸 고르기: 입구에서 먼 칸, 막다른 칸 등
  const cells = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) cells.push([i, j]);
  const dist = mazeDist(mz, mz.mid, 0);
  mz.free = cells.filter(([i, j]) => dist[i][j] >= 2 && !(i === mz.mid && j === nz - 1));
  mz.dead = mz.free.filter(([i, j]) => mz.walls(i, j) === 3 && dist[i][j] >= 3);
  mz.used = new Set();
  mz.take = (pool = mz.free) => { const c = pool.filter(([i, j]) => !mz.used.has(i + ',' + j)); if (!c.length) return null; const p = c[Math.floor(R() * c.length)]; mz.used.add(p[0] + ',' + p[1]); return p; };
  L.mazes.push(mz);
  return mz;
}
function mazeDist(mz, si, sj) { // 칸 사이 걸음 수 (몬스터 길찾기에도 씀)
  const d = Array.from({ length: mz.nx }, () => Array(mz.nz).fill(1e9)), q = [[si, sj]]; d[si][sj] = 0;
  for (let h = 0; h < q.length; h++) { const [i, j] = q[h]; for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (mz.pass(i, j, a, b) && d[a][b] > d[i][j] + 1) { d[a][b] = d[i][j] + 1; q.push([a, b]); } }
  return d;
}
// 사탕 창살 문 (폭 지정)
function gateW(z, y, w, msg) {
  const g = new THREE.Group(); g.position.set(0, y, z); root.add(g);
  const n = Math.round(w / 0.45); for (let i = 0; i <= n; i++) mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.6, 6), texMat(rep(TEX.stripe, 1, 5)), -w / 2 + i * w / n, 1.8, 0, g);
  mesh(new THREE.BoxGeometry(w + 0.3, 0.3, 0.4), mat('#2f8a4a'), 0, 3.6, 0, g);
  const c = { minX: -w / 2, maxX: w / 2, minZ: z - 0.3, maxZ: z + 0.3, on: true, g, y, msg, sp: signSprite(0, y + 4.3, z + 0.4) };
  L.walls.push(c); L.gates.push(c); return c;
}
function lamp(x, z, y = 0, col = '#ffb35a', h = 3.0) { mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 4), mat('#222'), x, y + h + 0.7, z); mesh(new THREE.OctahedronGeometry(0.22), mat(col, col), x, y + h, z); plight(col, 0.9, 9, x, y + h - 0.2, z, 0.35); }
function belt(x1, z1, x2, z2, y, vx, vz) { // 밀어내는 띠 (컨베이어·레일·바람)
  const dx = Math.abs(x2 - x1), dz = Math.abs(z2 - z1), t = rep(TEX.belt, (vx ? dz : dx) / 1.2, (vx ? dx : dz) / 1.2), m = new THREE.MeshLambertMaterial({ map: t });
  const f = mesh(new THREE.PlaneGeometry(vx ? dz : dx, vx ? dx : dz), m, (x1 + x2) / 2, y + 0.02, (z1 + z2) / 2); f.rotation.x = -Math.PI / 2;
  if (vx) f.rotation.z = vx > 0 ? -Math.PI / 2 : Math.PI / 2; else if (vz > 0) f.rotation.z = Math.PI;
  L.push.push({ x1: Math.min(x1, x2), x2: Math.max(x1, x2), z1: Math.min(z1, z2), z2: Math.max(z1, z2), vx, vz });
  L.tick.push(dt => { t.offset.y -= dt * Math.hypot(vx, vz) / 1.2; });
}
// 큰 장애물: 부딪힘 있음
function obstacle(x, z, y, style) {
  const glassy = c => new THREE.MeshPhongMaterial({ color: c, transparent: true, opacity: 0.85, shininess: 90, flatShading: true });
  if (style === 'crate') { mesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), texMat(rep(TEX.wood, 1, 1)), x, y + 0.65, z); mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), texMat(rep(TEX.wood, 1, 1)), x + 0.1, y + 1.75, z - 0.1).rotation.y = 0.5; solid(x, z, 0.72); }
  else if (style === 'oven') { mesh(new THREE.BoxGeometry(1.5, 1.8, 1.3), mat('#2b2b33'), x, y + 0.9, z); mesh(new THREE.BoxGeometry(0.9, 0.5, 1.32), mat('#ff7a1a', '#ff5a00'), x, y + 0.8, z); mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.4, 6), mat('#3a3a44'), x + 0.4, y + 2.4, z); solid(x, z, 0.8); }
  else if (style === 'block') { const c = ['#d42b33', '#2f8a4a', '#f4c34e', '#2d5fb8'][Math.abs(Math.round(x * 3 + z)) % 4]; const o = mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), mat(c), x, y + 0.7, z); o.rotation.y = x; mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.14, 8), mat('#f6f3ea'), x, y + 1.47, z); solid(x, z, 0.8); }
  else if (style === 'giftstack') { const m1 = new THREE.MeshPhongMaterial({ map: TEX.gift, flatShading: true }), m2 = new THREE.MeshPhongMaterial({ map: TEX.gift2, flatShading: true }); mesh(new THREE.BoxGeometry(1.4, 1.1, 1.4), m1, x, y + 0.55, z); mesh(new THREE.BoxGeometry(1.0, 0.9, 1.0), m2, x, y + 1.55, z).rotation.y = 0.4; solid(x, z, 0.8); }
  else if (style === 'ice') { mesh(new THREE.CylinderGeometry(0.55, 0.75, 2.6, 6), glassy('#cdeeff'), x, y + 1.3, z); solid(x, z, 0.72); }
  else if (style === 'coal') { mesh(new THREE.ConeGeometry(0.9, 1.4, 7), mat('#1b1715'), x, y + 0.7, z); mesh(new THREE.IcosahedronGeometry(0.2, 0), mat('#ff6a1a', '#ff4a00'), x + 0.3, y + 0.4, z + 0.4); solid(x, z, 0.8); }
  else if (style === 'boiler') { mesh(new THREE.CylinderGeometry(0.8, 0.8, 2.2, 10), mat('#3a3a44'), x, y + 1.1, z); mesh(new THREE.BoxGeometry(0.6, 0.4, 1.62), mat('#ff7a1a', '#ff5a00'), x, y + 0.7, z); solid(x, z, 0.85); }
  else if (style === 'trunk') { mesh(new THREE.BoxGeometry(1.5, 1.0, 1.0), mat('#4a2a1a'), x, y + 0.5, z); mesh(new THREE.BoxGeometry(1.55, 0.12, 1.05), mat('#b08a3c'), x, y + 0.85, z); mesh(new THREE.BoxGeometry(1.0, 0.8, 0.8), mat('#3b2a22'), x, y + 1.4, z); solid(x, z, 0.8); }
  else { mesh(new THREE.CylinderGeometry(0.45, 0.55, MWH, 8), mat(style || '#6a3d1e'), x, y + MWH / 2, z); mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.3, 8), mat('#3a2212'), x, y + 0.15, z); solid(x, z, 0.62); }
}
// 낮은 장애물: 점프로 넘거나 위에 올라설 수 있음 (몬스터는 큰 몸으로 밀고 지나감)
function lowObstacle(x, z, y, style, rot = 0) {
  let w = 1.4, d = 0.9, h = 0.75;
  if (style === 'barrel') { w = d = 1.0; mesh(new THREE.CylinderGeometry(0.5, 0.5, h, 9), mat('#6a3d1e'), x, y + h / 2, z); mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.07, 9), mat('#2a2a35'), x, y + h - 0.12, z); }
  else if (style === 'snow') { w = 1.8; d = 1.1; const o = mesh(new THREE.SphereGeometry(0.9, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), mat('#f2f7ff'), x, y, z); o.scale.set(1, h / 0.9, 0.6); }
  else if (style === 'sack') { const o = mesh(new THREE.IcosahedronGeometry(0.6, 0), mat('#ddd3bf'), x, y + 0.36, z); o.scale.set(1.2, 0.62, 0.8); }
  else if (style === 'bench') { mesh(new THREE.BoxGeometry(w, 0.12, d), mat('#5b3420'), x, y + h - 0.06, z); [-0.55, 0.55].forEach(dx => mesh(new THREE.BoxGeometry(0.12, h, d), mat('#3a2212'), x + dx, y + h / 2, z)); }
  else { const tex = style === 'gift' ? TEX.gift : TEX.wood; mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshPhongMaterial({ map: tex, flatShading: true }), x, y + h / 2, z).rotation.y = rot; }
  if (rot) [w, d] = [d, w];
  const c = { minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, on: true, top: y + h };
  L.walls.push(c); L.plats.push(c); return c;
}
// 수학 보물: 선물 상자, 작은 트리, 큰 지팡이 사탕 (문제를 맞히면 확률로 아이템)
const haloTex = canvasTex(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,230,150,.9)'); r.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
function treasure(x, z, y, kind, pool) {
  const g = new THREE.Group(); g.position.set(x, y, z); root.add(g);
  if (kind === 'gift') {
    const m = new THREE.MeshPhongMaterial({ map: TEX.gift, flatShading: true }); mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), m, 0, 0.35, 0, g);
    const lid = mesh(new THREE.BoxGeometry(1.0, 0.2, 1.0), m, 0, 0.8, 0, g); [-1, 1].forEach(s => { const b = mesh(new THREE.TorusGeometry(0.16, 0.05, 4, 8), mat('#f4c34e'), s * 0.14, 1.0, 0, g); b.rotation.y = s * 0.6; });
    g.userData.lid = lid;
  } else if (kind === 'tree') {
    mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.4, 6), mat('#4a2a14'), 0, 0.2, 0, g);
    [[0.75, 0.8, 0.7], [0.55, 0.7, 1.25], [0.35, 0.6, 1.7]].forEach(([r, h, yy]) => mesh(new THREE.ConeGeometry(r, h, 7), mat('#1f6b3a'), 0, yy, 0, g));
    for (let i = 0; i < 8; i++) { const a = i * 2.4, yy = 0.55 + (i % 4) * 0.32, r = 0.7 - (i % 4) * 0.14; mesh(new THREE.IcosahedronGeometry(0.06, 0), mat(['#d42b33', '#f4c34e', '#5ab0ff'][i % 3], ['#d42b33', '#f4c34e', '#5ab0ff'][i % 3]), Math.cos(a) * r, yy, Math.sin(a) * r, g); }
    mesh(new THREE.OctahedronGeometry(0.15), mat('#f4c34e', '#c08a10'), 0, 2.1, 0, g);
  } else {
    mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.8, 8), texMat(rep(TEX.stripe, 1, 2.6)), 0, 0.9, 0, g); mesh(new THREE.TorusGeometry(0.3, 0.14, 6, 10, Math.PI), texMat(TEX.stripe), 0.3, 1.8, 0, g);
    mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.15, 10), mat('#2f8a4a'), 0, 0.07, 0, g);
  }
  const spark = mesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshBasicMaterial({ color: '#ffe08a' }), 0, kind === 'tree' ? 2.6 : 2.3, 0, g);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); halo.scale.set(2.6, 2.6, 1); halo.position.y = 1.0; g.add(halo);
  solid(x, z, 0.55);
  const t = { g, x, z, y, kind, pool, spark, halo, opened: false, lock: 0, name: { gift: '수학 선물 상자', tree: '수학 트리', candy: '수학 지팡이 사탕' }[kind] };
  L.treasures.push(t); return t;
}
// 열쇠 상자: 층마다 하나, 수학 문제를 맞히면 열쇠가 나와 출구가 열림
function keyChest(x, z, y, pool) {
  const t = treasure(x, z, y, 'gift', pool), g = t.g;
  g.children.slice().forEach(o => { if (o !== t.spark && o !== t.halo) g.remove(o); });
  const iron = mat('#3a3a44', '#0a0a10'), gold = mat('#f4c34e', '#8a6a10');
  mesh(new THREE.BoxGeometry(1.1, 0.75, 0.8), mat('#6a3d1e'), 0, 0.38, 0, g); const lid = mesh(new THREE.BoxGeometry(1.15, 0.25, 0.85), mat('#5a3218'), 0, 0.88, 0, g);
  [-0.4, 0.4].forEach(dx => mesh(new THREE.BoxGeometry(0.1, 1.05, 0.88), iron, dx, 0.5, 0, g));
  mesh(new THREE.BoxGeometry(0.26, 0.3, 0.1), gold, 0, 0.62, 0.45, g); mesh(new THREE.TorusGeometry(0.08, 0.025, 4, 8, Math.PI), gold, 0, 0.8, 0.45, g);
  g.userData.lid = lid; t.key = true; t.name = '열쇠 상자'; t.spark.material.color.set('#ffd23a'); t.halo.scale.set(3.4, 3.4, 1);
  return t;
}
// 출구 문 (초록 EXIT 표시)
function exitDoor(x, z, y) {
  const g = new THREE.Group(); g.position.set(x, y, z); root.add(g);
  const frame = mat('#3a3a40'); mesh(new THREE.BoxGeometry(0.3, 3.2, 0.4), frame, -1.15, 1.6, 0, g); mesh(new THREE.BoxGeometry(0.3, 3.2, 0.4), frame, 1.15, 1.6, 0, g); mesh(new THREE.BoxGeometry(2.6, 0.3, 0.45), frame, 0, 3.3, 0, g);
  mesh(new THREE.PlaneGeometry(2.0, 3.0), new THREE.MeshBasicMaterial({ color: '#f4f8ff' }), 0, 1.5, 0.05, g);
  const sign = canvasTex(128, 48, c => { c.fillStyle = '#0d7a2e'; c.fillRect(0, 0, 128, 48); c.fillStyle = '#eaffea'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.fillText('EXIT', 64, 36); });
  mesh(new THREE.PlaneGeometry(1.2, 0.45), new THREE.MeshBasicMaterial({ map: sign }), 0, 3.85, 0.05, g);
  plight('#c8ffd8', 1.0, 9, x, y + 2.5, z + 1.5);
  L.exit = { x, z, y };
}
// 백룸 형광등: 천장 판 (가끔 깜빡임)
function fluoro(mz, R, col = '#fff6c8') { // 한 번에 그리는 형광등 판 (가끔 하나씩 꺼졌다 켜짐)
  const pos = []; for (let i = 0; i < mz.nx; i++) for (let j = 0; j < mz.nz; j++) if ((i + j) % 2 === 0 && R() < 0.75) pos.push([mz.cx(i), mz.cz(j)]);
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, 0.06, 0.5), new THREE.MeshBasicMaterial({ color: col }), pos.length), M4 = new THREE.Matrix4(), Z = new THREE.Matrix4().makeScale(0, 0, 0);
  const put = (k, on) => { if (on) M4.makeTranslation(pos[k][0], mz.y + MWH - 0.05, pos[k][1]); im.setMatrixAt(k, on ? M4 : Z); im.instanceMatrix.needsUpdate = true; };
  pos.forEach((_, k) => put(k, R() > 0.08)); root.add(im); (L.fluoros || (L.fluoros = [])).push(im);
  L.tick.push(dt => { if (Math.random() < dt * 1.2) { const k = Math.floor(Math.random() * pos.length); put(k, false); setTimeout(() => put(k, true), 80 + Math.random() * 220); } });
}
function buildBackrooms(c) {
  newLevel(c.id); const D = dInfo(c.id), T = c.theme, R = rng((typeof mpSeed === 'function' && mpSeed(c.id)) || (Date.now() ^ (Math.random() * 1e9)));
  L.mazes = []; L.treasures = []; L.plats = []; L.scares = []; L.keys = {};
  L.title = 'Backrooms'; L.spawn.set(0, 0, 4.2); L.spawnRot = Math.PI; L.look = T; L.amb = [T.amb1, T.amb2];
  const cs = c.cs || 5.2, [nx1, nz1] = c.size1 || [15, 13], [nx2, nz2] = c.size2 || c.size1 || [15, 12];
  // 입구 방
  floor(-5, 7, 5, 0, 0, T.f1);
  wall(-5.25, 7, 5.25, 7.5, 0, T.w1, null, MWH); wall(-5.5, 7.5, -5, 0, 0, T.w1, null, MWH); wall(5, 7.5, 5.5, 0, 0, T.w1, null, MWH);
  wallMap(-4.7, 2.3, 3.2, Math.PI / 2, 2.2);
  door(0, 6.75, Math.PI, 'hub', true, ['중앙 홀로', '나가기'], '#2f8a4a');
  // 1층
  const m1 = mazeFloor({ id: 'z1', nx: nx1, nz: nz1, cs, z0: 0, y: 0, R, tex: T.f1, wall: T.w1, ceil: T.c1, ceilCol: T.cc1, loops: c.loops || 0.55, rooms: c.rooms || 12, back: true });
  // 계단
  const zs = m1.z1, ze = zs - STAIR;
  floor(-2.25, zs, 2.25, ze, 0, T.f1); ramp(-2, 2, zs - 0.3, ze, 0, Y2, T.step || '#6a6a6a');
  wall(-2.75, zs, -2.25, ze, 0, T.w1, null, MWH + Y2); wall(2.25, zs, 2.75, ze, 0, T.w1, null, MWH + Y2);
  // 2층
  const m2 = mazeFloor({ id: 'z2', nx: nx2, nz: nz2, cs, z0: ze, y: Y2, R, tex: T.f2, wall: T.w2, ceil: T.c2, ceilCol: T.cc2, loops: c.loops || 0.55, rooms: c.rooms || 12, back: true });
  // 출구 방
  const zt = m2.z1, zb = zt - 9;
  floor(-6, zt, 6, zb, Y2, T.f2);
  const w = (a, b, cc, d) => wall(a, b, cc, d, Y2, T.w2, null, MWH);
  w(-6.5, zt, -6, zb - 0.5); w(6, zt, 6.5, zb - 0.5); w(-6.5, zb, 6.5, zb - 0.5);
  w(-6.5, zt + 0.25, -cs / 2, zt - 0.25); w(cs / 2, zt + 0.25, 6.5, zt - 0.25);
  exitDoor(0, zb + 0.3, Y2);
  const g1 = gateW(zs - 0.6, 0, 4.5, '출구 문이 열렸어요!<br>계단을 올라 2층으로'), g2 = gateW(m2.z1 - 0.4, Y2, cs - 0.2, '출구 문이 열렸어요!<br>EXIT 문으로 나가요');
  L.floorStart = { z1: new THREE.Vector3(0, 0, -1.2), z2: new THREE.Vector3(0, Y2, ze - 1.2) }; L.stair = { zs, ze };
  const fill = (mz, f, fl, pool, tint) => {
    const y = mz.y, cs2 = Math.max(cs / 2 - 0.9, 1.75), corner = () => [(R() < 0.5 ? -1 : 1) * cs2, (R() < 0.5 ? -1 : 1) * cs2];
    // 열쇠 상자: 입구에서 가장 먼 막다른 칸 중 하나
    const dist = mazeDist(mz, mz.mid, 0), far = (mz.dead.length ? mz.dead : mz.free).slice().sort((a, b) => dist[b[0]][b[1]] - dist[a[0]][a[1]]);
    const kp = far[Math.floor(R() * Math.min(4, far.length))]; mz.used.add(kp[0] + ',' + kp[1]);
    const kt = keyChest(mz.cx(kp[0]), mz.cz(kp[1]), y, pool); kt.zid = fl; L.keys[fl] = { x: kt.x, z: kt.z, shown: false, got: false };
    for (let k = 0; k < (c.lamps || 3); k++) { const p = mz.take(); if (p) (L.lampL || (L.lampL = [])).push(plight(tint, 0.7, 14, mz.cx(p[0]), y + MWH - 0.6, mz.cz(p[1]))); }
    for (let k = 0; k < (c.chests || 7); k++) { const p = mz.take(mz.dead.length > k ? mz.dead : mz.free) || mz.take(); if (!p) break; const [dx, dz] = mz.walls(p[0], p[1]) === 3 ? [0, 0] : corner(); const t = treasure(mz.cx(p[0]) + dx * 0.9, mz.cz(p[1]) + dz * 0.9, y, ['gift', 'tree', 'candy'][k % 3], pool); t.zid = fl; }
    fluoro(mz, R, tint);
    if (f.water) { const wm = mesh(new THREE.PlaneGeometry(mz.nx * cs, mz.nz * cs), new THREE.MeshPhongMaterial({ color: '#5ac8e8', transparent: true, opacity: 0.38, shininess: 120, specular: '#ffffff', depthWrite: false }), mz.ox + mz.nx * cs / 2, y + 0.14, mz.z0 - mz.nz * cs / 2); wm.rotation.x = -Math.PI / 2; L.tick.push((dt, t) => { wm.material.opacity = 0.34 + Math.sin(t * 1.3) * 0.05; }); }
    if (f.pipes) { const pm = mat('#6a6e74', '#1a1c20'); for (let j = 0; j <= mz.nz; j += 2) mesh(new THREE.CylinderGeometry(0.12, 0.12, mz.nx * cs, 6), pm, mz.ox + mz.nx * cs / 2, y + MWH - 0.35, mz.z0 - j * cs).rotation.z = Math.PI / 2; for (let i = 0; i <= mz.nx; i += 3) mesh(new THREE.CylinderGeometry(0.08, 0.08, mz.nz * cs, 6), mat('#8a5a3a', '#201008'), mz.ox + i * cs, y + MWH - 0.55, mz.z0 - mz.nz * cs / 2).rotation.x = Math.PI / 2; }
    f.spots = [];
  };
  fill(m1, c.z1, 'z1', c.pools[0], T.light1); fill(m2, c.z2, 'z2', c.pools[1], T.light2);
  L.areas = [
    { id: 'in', name: 'Backrooms', sub: '입구 · 지도를 눌러 보세요', test: z => z > 0 },
    { id: 'z1', name: 'Backrooms', sub: `1층 · ${c.z1.sub}`, test: z => z <= 0 && z > zs },
    { id: 'st', name: 'Backrooms', sub: '2층으로 가는 계단', test: z => z <= zs && z > ze },
    { id: 'z2', name: 'Backrooms', sub: `2층 · ${c.z2.sub}`, test: z => z <= ze && z > m2.z1, ice: !!c.z2.ice },
    { id: 'out', name: 'Backrooms', sub: '출구 · EXIT 문으로 나가요', test: z => z <= m2.z1 }
  ];
  const zone = (id, f, gate, mz, pool) => Object.assign({ id, pool, gate, mz, label: '열쇠', kind: null, mix: [] }, f);
  L.zones = [zone('z1', c.z1, g1, m1, c.pools[0]), zone('z2', c.z2, g2, m2, c.pools[1])];
  L.bossDef = null; L.reward = c.reward || null;
}
const P_ = id => [`${id}z1`, `${id}z2`, `${id}boss`];
const BR = (id, theme, z1, z2, extra) => () => buildBackrooms(Object.assign({ id, theme, z1, z2, pools: id === 'd1' ? ['zone1', 'zone2', 'boss'] : P_(id) }, extra || {}));
/* 1. 노란 벽지 방 (분수의 나눗셈) */
LEVELS.d1 = BR('d1', { f1: TEX.carpet, f2: TEX.carpet2, w1: TEX.yellowPaper, w2: TEX.yellowPaper2, c1: TEX.ceilTile, c2: TEX.ceilTile, cc1: '#e8e0b8', cc2: '#d8cfa4', light1: '#fff2b0', light2: '#ffeaa0', fog: '#b8a964', hemi: '#fff4c8', ground: '#7a6a3a', step1: 'carpet', step2: 'wetcarpet', amb1: 'yellow', amb2: 'yellow' },
  { sub: '끝없는 노란 방 · 6-1 분수의 나눗셈' }, { sub: '젖은 카펫 방 · 6-2 분수의 나눗셈' }, { reward: { item: 'crown', name: '진저 왕관' } });
/* 2. 콘크리트 창고 (소수의 나눗셈) */
LEVELS.d2 = BR('d2', { f1: TEX.concreteF, f2: TEX.concreteF2, w1: TEX.concreteW, w2: TEX.concreteW2, c1: TEX.concreteC, c2: TEX.concreteC, cc1: '#d0d0cc', cc2: '#c4c4c0', light1: '#f2f6ff', light2: '#e8eeff', fog: '#8e9094', hemi: '#f4f6ff', ground: '#55585c', step1: 'concrete', step2: 'concrete', amb1: 'warehouse', amb2: 'warehouse' },
  { sub: '콘크리트 창고 · 6-1 소수의 나눗셈' }, { sub: '깜빡이는 창고 · 6-2 소수의 나눗셈' });
/* 3. 빈 사무실 · 낡은 호텔 복도 (비와 비율) */
LEVELS.d3 = BR('d3', { f1: TEX.officeF, f2: TEX.hotelF, w1: TEX.officeW, w2: TEX.hotelW, c1: TEX.ceilWhite, c2: TEX.ceilWhite, cc1: '#e6e8ec', cc2: '#d8ccb4', light1: '#f4f8ff', light2: '#ffd9a0', fog: '#9aa0a8', hemi: '#f6f8ff', ground: '#4a5060', step1: 'carpet', step2: 'carpet', amb1: 'office', amb2: 'hotel' },
  { sub: '끝없는 빈 사무실 · 6-1 비와 비율' }, { sub: '낡은 호텔 복도 · 6-2 비례식과 비례배분' });
/* 4. 파이프 기계실 복도 (그래프 · 공간과 입체): 좁고 김이 샘 */
LEVELS.d4 = BR('d4', { f1: TEX.grate, f2: TEX.grate, w1: TEX.pipeW, w2: TEX.pipeW2, c1: TEX.concreteC, c2: TEX.concreteC, cc1: '#9a9a98', cc2: '#8a8a88', light1: '#ffe2b0', light2: '#ffd6a0', fog: '#7a746a', hemi: '#fff0d8', ground: '#4a4440', step1: 'metal', step2: 'metal', amb1: 'pipes', amb2: 'pipes' },
  { sub: '파이프 복도 · 6-1 여러 가지 그래프', pipes: true }, { sub: '김이 새는 기계실 · 6-2 공간과 입체', pipes: true }, { cs: 4.2, size1: [17, 15], size2: [17, 14] });
/* 5. 하얀 타일 수영장 (각기둥 · 겉넓이와 부피) */
LEVELS.d5 = BR('d5', { f1: TEX.poolTile, f2: TEX.poolTile, w1: TEX.poolWall, w2: TEX.poolWall, c1: TEX.poolTile, c2: TEX.poolTile, cc1: '#eef6fa', cc2: '#e6f2f8', light1: '#eaf8ff', light2: '#dff4ff', fog: '#b8d4dc', hemi: '#f2fbff', ground: '#8ab8c8', step1: 'water', step2: 'water', amb1: 'pool', amb2: 'pool' },
  { sub: '물이 찬 타일 방 · 6-1 각기둥과 각뿔', water: true }, { sub: '미끄러운 수영장 · 6-1 겉넓이와 부피', water: true, ice: true });
/* 6. 전기실 (원 · 원기둥 · 원뿔 · 구) */
LEVELS.d6 = BR('d6', { f1: TEX.elecF, f2: TEX.elecF, w1: TEX.elecW, w2: TEX.elecW2, c1: TEX.concreteC, c2: TEX.concreteC, cc1: '#b8bcc0', cc2: '#aab0b4', light1: '#e8f0ff', light2: '#fff0e0', fog: '#80868c', hemi: '#eef4ff', ground: '#40464c', step1: 'metal', step2: 'concrete', amb1: 'elec', amb2: 'elec' },
  { sub: '지직거리는 전기실 · 6-2 원의 넓이' }, { sub: '변전실 · 6-2 원기둥, 원뿔, 구' });

/* ---------- 새 일반 몬스터 8종 (층마다 섞여 나옴) ---------- */
const MNAME = { cookie: '진저 쿠키', muffin: '불꽃 머핀', soldier: '태엽 병정', robot: '깡통 로봇', mimic: '미믹 선물상자', snake: '리본 뱀', bat: '전구 박쥐', shade: '그림자 요정', slime: '눈덩이 슬라임', iceKnight: '얼음 기사', sootSprite: '그을음 요정', crow: '굴뚝 까마귀',
  ghostCookie: '유령 진저맨', candySpider: '사탕 거미', evilElf: '심술 엘프', snowHorror: '일그러진 눈사람', teddy: '낡은 곰인형', jackBox: '깜짝 광대 상자', ornament: '장식볼 괴물', shadowSanta: '그림자 산타' };
Object.assign(MONSTERS, {
  ghostCookie: () => mk(b => { // 반투명 유령 진저맨
    const m = new THREE.MeshPhongMaterial({ color: '#e8d8c0', emissive: '#40382c', transparent: true, opacity: 0.55, flatShading: true });
    mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.18, 10), m, 0, 1.45, 0, b).rotation.x = Math.PI / 2;
    const body = mesh(new THREE.CylinderGeometry(0.36, 0.2, 0.18, 10), m, 0, 0.95, 0, b); body.rotation.x = Math.PI / 2; body.scale.set(1, 1, 1.7);
    [-1, 1].forEach(s => { const a = mesh(new THREE.BoxGeometry(0.5, 0.18, 0.12), m, s * 0.45, 1.15, 0, b); a.rotation.z = s * -0.5; });
    [-0.12, 0.12].forEach(x => mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), x, 1.5, 0.1, b).rotation.x = Math.PI / 2);
    mesh(new THREE.TorusGeometry(0.08, 0.025, 4, 8), new THREE.MeshBasicMaterial({ color: '#111' }), 0, 1.33, 0.1, b);
  }, 'float', 0.5),
  candySpider: () => mk(b => { // 줄무늬 사탕 거미
    const body = mesh(new THREE.IcosahedronGeometry(0.42, 1), texMat(rep(TEX.stripe, 2, 2)), 0, 0.6, -0.1, b); body.scale.set(1, 0.8, 1.2);
    mesh(new THREE.IcosahedronGeometry(0.24, 0), mat('#a8222a'), 0, 0.6, 0.38, b);
    for (let i = 0; i < 4; i++) [-1, 1].forEach(s => { const l = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 4), mat('#f6f3ea'), s * 0.45, 0.45, 0.2 - i * 0.18, b); l.rotation.z = s * 1.0; l.rotation.y = (i - 1.5) * 0.3 * s; });
    for (let i = 0; i < 4; i++) mesh(new THREE.IcosahedronGeometry(0.04, 0), mat('#ff2a2a', '#ff1010'), -0.09 + (i % 2) * 0.18, 0.66 + (i > 1 ? 0.07 : 0), 0.58, b);
  }, 'waddle', 0.8),
  evilElf: () => mk(b => { // 심술 엘프 (사탕 칼을 던짐)
    const g = mat('#2f6a3a'), skin = mat('#c9d8a8');
    const lL = limb(b, 0.14, 0.45, 0.16, mat('#1d3a22'), -0.1, 0.5), lR = limb(b, 0.14, 0.45, 0.16, mat('#1d3a22'), 0.1, 0.5);
    mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.55, 7), g, 0, 0.78, 0, b);
    mesh(new THREE.IcosahedronGeometry(0.24, 0), skin, 0, 1.2, 0, b);
    [-1, 1].forEach(s => { const e = mesh(new THREE.ConeGeometry(0.06, 0.32, 4), skin, s * 0.28, 1.25, 0, b); e.rotation.z = -s * 1.2; });
    const h = mesh(new THREE.ConeGeometry(0.24, 0.6, 7), mat('#a8222a'), 0, 1.6, -0.05, b); h.rotation.x = -0.35;
    eyes(b, 1.24, 0.2, '#ffe14a', 0.05, 0.09); mesh(new THREE.BoxGeometry(0.16, 0.03, 0.03), mat('#3a0a0a'), 0, 1.1, 0.22, b);
    const arm = limb(b, 0.1, 0.4, 0.12, g, 0.3, 1.0); mesh(new THREE.BoxGeometry(0.04, 0.4, 0.04), texMat(rep(TEX.stripe, 1, 2)), 0, -0.5, 0.06, arm);
    return { lL, lR, hand: arm, handBase: 0 };
  }, 'waddle', 0.6),
  snowHorror: () => mk(b => { // 일그러진 눈사람
    const sn = mat('#e8eef6'); mesh(new THREE.IcosahedronGeometry(0.55, 1), sn, 0, 0.5, 0, b); const hd = mesh(new THREE.IcosahedronGeometry(0.4, 1), sn, 0.05, 1.25, 0, b); hd.rotation.z = 0.25;
    eyes(b, 1.36, 0.34, '#1a1a1a', 0.08, 0.15); for (let i = 0; i < 7; i++) mesh(new THREE.IcosahedronGeometry(0.035, 0), mat('#111'), -0.18 + i * 0.06, 1.12 + Math.abs(i - 3) * 0.025, 0.36, b);
    const n = mesh(new THREE.ConeGeometry(0.06, 0.4, 5), mat('#e07a2a'), 0.08, 1.27, 0.5, b); n.rotation.x = Math.PI / 2; n.rotation.y = 0.4;
    [-1, 1].forEach(s => { const a = mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.8, 4), mat('#4a2a14'), s * 0.6, 0.85, 0, b); a.rotation.z = s * -0.9; });
    const flame = mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.3, 8), mat('#1d1b24'), 0.05, 1.68, 0, b); return { flame };
  }, 'hop'),
  teddy: () => mk(b => { // 낡은 곰인형: 단추 눈 하나가 빠지고 빨간 빛
    const fur = mat('#7a5232'), pale = mat('#c9a27a');
    const lL = limb(b, 0.2, 0.4, 0.2, fur, -0.15, 0.45), lR = limb(b, 0.2, 0.4, 0.2, fur, 0.15, 0.45);
    mesh(new THREE.IcosahedronGeometry(0.4, 1), fur, 0, 0.75, 0, b).scale.y = 1.1; mesh(new THREE.IcosahedronGeometry(0.25, 0), pale, 0, 0.72, 0.25, b).scale.z = 0.5;
    mesh(new THREE.IcosahedronGeometry(0.33, 1), fur, 0, 1.35, 0, b); [-1, 1].forEach(s => mesh(new THREE.IcosahedronGeometry(0.12, 0), fur, s * 0.26, 1.62, 0, b));
    mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 8), mat('#111'), -0.12, 1.4, 0.3, b).rotation.x = Math.PI / 2; mesh(new THREE.IcosahedronGeometry(0.05, 0), mat('#ff2020', '#ff0000'), 0.12, 1.4, 0.3, b);
    mesh(new THREE.BoxGeometry(0.12, 0.12, 0.02), mat('#5a7ab0'), 0.15, 0.85, 0.37, b); mesh(new THREE.BoxGeometry(0.14, 0.02, 0.02), mat('#222'), 0, 1.25, 0.32, b);
    const arm = limb(b, 0.16, 0.4, 0.16, fur, 0.38, 1.0); return { lL, lR, hand: arm, handBase: 0 };
  }, 'waddle', 0.8),
  jackBox: () => mk(b => { // 깜짝 광대 상자 (색 공을 쏨)
    mesh(new THREE.BoxGeometry(0.7, 0.6, 0.7), new THREE.MeshPhongMaterial({ map: TEX.gift2, flatShading: true }), 0, 0.3, 0, b);
    for (let i = 0; i < 5; i++) mesh(new THREE.TorusGeometry(0.15, 0.03, 4, 8), mat('#c9c2b4'), 0, 0.65 + i * 0.1, 0, b).rotation.x = Math.PI / 2;
    const flame = new THREE.Group(); flame.position.set(0, 1.35, 0); b.add(flame);
    mesh(new THREE.IcosahedronGeometry(0.3, 1), mat('#f6f3ea'), 0, 0, 0, flame); mesh(new THREE.IcosahedronGeometry(0.08, 0), mat('#ff2030', '#a00010'), 0, -0.02, 0.3, flame);
    eyes(flame, 0.08, 0.26, '#3a0a5a', 0.05, 0.11); mesh(new THREE.TorusGeometry(0.12, 0.025, 4, 10, Math.PI), mat('#a8222a'), 0, -0.1, 0.26, flame).rotation.z = Math.PI;
    const hat = mesh(new THREE.ConeGeometry(0.2, 0.4, 6), mat('#7a4bb0'), 0, 0.42, 0, flame); return { flame };
  }, 'hop', 0.7),
  ornament: () => mk(b => { // 금 간 장식볼 괴물 (빛 구슬을 쏨)
    mesh(new THREE.SphereGeometry(0.5, 12, 9), new THREE.MeshPhongMaterial({ color: '#b8141c', shininess: 120, specular: '#ffffff' }), 0, 1.1, 0, b);
    mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.15, 8), mat('#c9a03c'), 0, 1.65, 0, b); mesh(new THREE.TorusGeometry(0.07, 0.02, 4, 8), mat('#c9a03c'), 0, 1.77, 0, b);
    eyes(b, 1.22, 0.45, '#ffe14a', 0.07, 0.17); for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(0.06, 0.03 + (i % 2) * 0.05, 0.03), mat('#1a0505'), -0.15 + i * 0.06, 0.98, 0.47, b);
    const flame = mesh(new THREE.OctahedronGeometry(0.08), mat('#ffe14a', '#ffb000'), 0, 1.1, 0.5, b); return { flame };
  }, 'float', 0.6),
  shadowSanta: () => mk(b => { // 그림자 산타
    const dk = mat('#0c0a10'); const lL = limb(b, 0.2, 0.55, 0.22, dk, -0.15, 0.6), lR = limb(b, 0.2, 0.55, 0.22, dk, 0.15, 0.6);
    mesh(new THREE.CylinderGeometry(0.35, 0.45, 0.8, 8), dk, 0, 1.0, 0, b); mesh(new THREE.IcosahedronGeometry(0.3, 1), dk, 0, 1.6, 0, b);
    const h = mesh(new THREE.ConeGeometry(0.3, 0.6, 8), mat('#4a0a10'), 0, 2.0, -0.05, b); h.rotation.x = -0.4; mesh(new THREE.IcosahedronGeometry(0.08, 0), mat('#c9c2b4'), 0, 2.2, -0.25, b);
    eyes(b, 1.65, 0.27, '#ff1a1a', 0.07, 0.11); mesh(new THREE.ConeGeometry(0.25, 0.5, 6), mat('#1a1820'), 0, 1.3, 0.2, b).rotation.x = Math.PI;
    const arm = limb(b, 0.14, 0.6, 0.16, dk, 0.45, 1.35); return { lL, lR, hand: arm, handBase: 0 };
  }, 'waddle', 0.9)
});

/* ---------- 엔티티: 스마일러 (어둠 속에 떠 있는 하얀 눈과 아주 큰 웃는 입) ---------- */
const smilerFace = canvasTex(512, 512, g => {
  g.clearRect(0, 0, 512, 512);
  // 눈: 가운데로 갈수록 내려간 날카로운 아몬드 모양, 하얗게 빛남
  g.shadowColor = '#ffffff'; g.shadowBlur = 30; g.fillStyle = '#ffffff';
  [[150, 150, 1], [362, 150, -1]].forEach(([x, y, d]) => { g.beginPath(); g.moveTo(x - 70 * d, y - 22); g.quadraticCurveTo(x, y - 52, x + 62 * d, y + 18); g.quadraticCurveTo(x - 5 * d, y + 30, x - 70 * d, y - 22); g.fill(); });
  // 입: 볼 끝까지 찢어진 초승달 모양
  const up = t => 250 + Math.sin(t * Math.PI) * 120, lo = t => 250 + Math.sin(t * Math.PI) * 215, X = t => 20 + t * 472;
  g.shadowBlur = 24; g.fillStyle = '#f4f1e6'; g.beginPath(); g.moveTo(X(0), 236);
  for (let i = 0; i <= 40; i++) g.lineTo(X(i / 40), up(i / 40) - 6); for (let i = 40; i >= 0; i--) g.lineTo(X(i / 40), lo(i / 40) + 4); g.closePath(); g.fill();
  // 이빨 사이의 검은 틈: 위·아래에서 뾰족한 이빨이 엇갈림
  g.shadowBlur = 0; g.fillStyle = '#050505';
  const n = 22; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, tm = (t0 + t1) / 2, mid = t => (up(t) + lo(t)) / 2;
    g.beginPath(); g.moveTo(X(t0), up(t0) + 2); g.lineTo(X(tm), mid(tm) + 10); g.lineTo(X(t1), up(t1) + 2); g.lineTo(X(t1), up(t1) + 6); g.lineTo(X(t0), up(t0) + 6); g.closePath();
    g.moveTo(X(t0 + 0.5 / n), lo(t0 + 0.5 / n) - 2); g.lineTo(X(t1), mid(t1) - 8); g.lineTo(X(t1 + 0.5 / n), lo(Math.min(1, t1 + 0.5 / n)) - 2); g.closePath(); g.fill(); }
  g.strokeStyle = '#050505'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, y = (up(t) + lo(t)) / 2; i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); } g.stroke();
});
smilerFace.wrapS = smilerFace.wrapT = THREE.ClampToEdgeWrapping;
function makeSmiler() {
  const g = new THREE.Group(), head = new THREE.Group(); head.position.y = 1.75; g.add(head);
  const black = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.9, fog: false });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), black); body.scale.set(1.5, 1.6, 0.7); head.add(body);
  for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.8 + (i % 3) * 0.5, 6), black); c.rotation.x = Math.PI; c.position.set(-0.9 + i * 0.3, -1.5 - (i % 3) * 0.2, (i % 2 - 0.5) * 0.3); head.add(c); } // 흘러내리는 그림자
  const fm = c => new THREE.MeshBasicMaterial({ map: smilerFace, color: c, transparent: true, depthWrite: false, fog: false, blending: c ? THREE.AdditiveBlending : THREE.NormalBlending });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.9), fm()); face.position.z = 0.72; face.renderOrder = 5; head.add(face);
  // 글리치: 빨강·파랑으로 갈라진 얼굴과 가로로 찢어지는 조각
  const gr = new THREE.Mesh(face.geometry, fm('#ff1030')), gb = new THREE.Mesh(face.geometry, fm('#10e0ff')); [gr, gb].forEach(m => { m.position.z = 0.73; m.renderOrder = 6; m.visible = false; head.add(m); });
  const slices = []; for (let i = 0; i < 4; i++) { const geo = new THREE.PlaneGeometry(2.9, 0.18), uv = geo.attributes.uv; const v0 = 0.2 + i * 0.17; for (let k = 0; k < uv.count; k++) uv.setY(k, uv.getY(k) ? v0 + 0.062 : v0); const m = new THREE.Mesh(geo, fm()); m.position.set(0, (v0 + 0.031 - 0.5) * 2.9, 0.74); m.renderOrder = 7; m.visible = false; head.add(m); slices.push(m); }
  g.userData = { head, face, glitch: { gr, gb, slices, t: 0, next: 0.5 } }; return g;
}
// 글리치 흔들림 (스마일러) - 가끔 몇 프레임씩 얼굴이 갈라지고 찢어짐
function glitchTick(o, dt, force) {
  const G = o.userData.glitch; if (!G) return false; G.next -= dt;
  if (G.next <= 0 && G.t <= 0) { G.t = 0.12 + Math.random() * 0.35; G.next = 0.6 + Math.random() * 1.8; }
  const on = force || G.t > 0; if (G.t > 0) G.t -= dt;
  const f = o.userData.face; G.gr.visible = G.gb.visible = on; G.slices.forEach(s => s.visible = on && Math.random() < 0.7);
  if (on) { const a = 0.05 + Math.random() * 0.18; G.gr.position.x = a; G.gb.position.x = -a; G.gr.position.y = (Math.random() - 0.5) * 0.06; G.slices.forEach(s => s.position.x = (Math.random() - 0.5) * 0.9); f.position.x = (Math.random() - 0.5) * 0.12; f.scale.x = 1 + (Math.random() - 0.5) * 0.12; f.material.opacity = Math.random() < 0.25 ? 0.2 : 1; }
  else { f.position.x = 0; f.scale.x = 1; f.material.opacity = 1; }
  return on && Math.random() < 0.3;
}

/* ---------- 엔티티: 하운드 · 파티고어 · 데스모스 · 페이스링 (직접 만든 모양) ---------- */
const partyFace = canvasTex(256, 256, g => {
  g.clearRect(0, 0, 256, 256); g.fillStyle = '#050505';
  [[86, 88], [170, 88]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 20, 30, 0, 0, 7); g.fill(); for (let k = 0; k < 3; k++) { const dx = x - 10 + k * 10, len = 25 + ((x + k * 37) % 40); g.fillRect(dx - 2.5, y + 20, 5, len); g.beginPath(); g.arc(dx, y + 20 + len, 4, 0, 7); g.fill(); } }); // 텅 빈 눈에서 검게 흘러내림
  g.beginPath(); g.moveTo(22, 132); g.quadraticCurveTo(128, 250, 234, 132); g.quadraticCurveTo(128, 200, 22, 132); g.fill(); // 아주 큰 검은 웃음
  g.fillStyle = '#efe6c8'; for (let i = 0; i < 12; i++) { const t = (i + 0.5) / 12, x = 22 + t * 212, y = 132 + 2 * t * (1 - t) * 68; g.beginPath(); g.moveTo(x - 7, y + 2); g.lineTo(x + 7, y + 2); g.lineTo(x, y + 16); g.fill(); }
  for (let k = 0; k < 4; k++) { const x = 70 + k * 38, y = 132 + 2 * ((x - 22) / 212) * (1 - (x - 22) / 212) * 118; g.fillStyle = '#050505'; g.fillRect(x - 2, y - 6, 4, 22 + k * 7); }
});
const mothWing = canvasTex(256, 256, g => {
  g.clearRect(0, 0, 256, 256); const gr = g.createLinearGradient(0, 128, 256, 0); gr.addColorStop(0, '#4a3e30'); gr.addColorStop(1, '#8a7a5e'); g.fillStyle = gr;
  g.beginPath(); g.moveTo(0, 130); g.bezierCurveTo(60, -20, 200, -10, 256, 18); g.bezierCurveTo(240, 120, 150, 170, 0, 130); g.fill();
  g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(6, 128); g.quadraticCurveTo(110, 60 + i * 8, 250 - i * 16, 22 + i * 20); g.stroke(); }
  g.fillStyle = 'rgba(20,14,8,.35)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(30 + (i * 53) % 210, 30 + (i * 37) % 110, 3 + i % 4, 0, 7); g.fill(); }
  g.fillStyle = '#120c08'; g.beginPath(); g.arc(160, 64, 28, 0, 7); g.fill(); g.fillStyle = '#c8b070'; g.beginPath(); g.arc(160, 64, 17, 0, 7); g.fill(); g.fillStyle = '#0a0606'; g.beginPath(); g.ellipse(162, 64, 7, 12, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(156, 58, 3, 0, 7); g.fill(); // 눈알 무늬
});
const ENT_MODEL = {
  hound: () => { // 깡마른 창백한 사람이 네 발로 기어 다님: 꺾인 팔다리, 얼굴을 덮은 긴 머리, 검은 눈과 벌린 입
    const g = new THREE.Group(), skin = new THREE.MeshLambertMaterial({ color: '#cfc6ba' }), dark = new THREE.MeshLambertMaterial({ color: '#8a8078' }), hair = new THREE.MeshBasicMaterial({ color: '#060606' }), black = new THREE.MeshBasicMaterial({ color: '#000000' }), legs = [];
    const body = new THREE.Group(); body.position.y = 0.72; body.rotation.x = -0.12; g.add(body); // 어깨가 엉덩이보다 높음
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.7), skin); chest.position.z = 0.35; body.add(chest);
    const belly = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.26, 0.75), skin); belly.position.z = -0.35; body.add(belly);
    for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.03, 0.04), dark); r.position.set(0, -0.12, 0.6 - i * 0.12); body.add(r); } // 앙상한 갈비뼈
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.4), dark); spine.position.y = 0.18; body.add(spine);
    const limb = (x, z, up, len) => { // 팔꿈치·무릎이 위로 솟은 두 마디 다리
      const sd = Math.sign(x), l = new THREE.Group(); l.position.set(x, 0.72 + (z > 0 ? 0.06 : -0.06), z); g.add(l);
      const a = new THREE.Group(); a.rotation.order = 'YXZ'; a.rotation.z = -sd * 0.6; a.rotation.x = up; l.add(a); const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, len, 0.1), skin); m1.position.y = len / 2; a.add(m1); // 위로 솟은 팔꿈치·무릎
      const b = new THREE.Group(); b.position.y = len; b.rotation.z = -sd * 2.24; a.add(b); const L2 = len * 1.75; const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, L2, 0.08), skin); m2.position.y = L2 / 2; b.add(m2);
      const j = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), skin); b.add(j);
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.26), skin); hand.position.y = L2; b.add(hand); legs.push(l); return l; };
    limb(-0.32, 0.55, 0.15, 0.75); limb(0.32, 0.55, 0.15, 0.75); limb(-0.24, -0.6, -0.2, 0.7); limb(0.24, -0.6, -0.2, 0.7);
    const head = new THREE.Group(); head.position.set(0, 0.78, 0.95); head.rotation.x = 0.2; g.add(head); // 머리를 낮게 늘어뜨림
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), skin); skull.scale.set(0.9, 1.1, 1); head.add(skull);
    [-0.085, 0.085].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), black); e.position.set(x, 0.03, 0.2); e.scale.set(1, 1.3, 0.6); head.add(e); }); // 새까만 눈
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.05), black); mouth.position.set(0, -0.15, 0.2); head.add(mouth); // 크게 벌린 입
    const hairs = []; for (let i = 0; i < 22; i++) { const len = 0.55 + Math.random() * 0.35, pv = new THREE.Group(), h = new THREE.Mesh(new THREE.BoxGeometry(0.035, len, 0.03), hair); const a = -1.1 + i * 0.1; pv.position.set(Math.sin(a) * 0.24, -0.3 + len / 2, Math.cos(a) * 0.2 + 0.02); h.position.y = -len / 2; pv.add(h); pv.userData.rz = (Math.random() - 0.5) * 0.2; pv.userData.ph = Math.random() * 6.28; pv.rotation.z = pv.userData.rz; head.add(pv); hairs.push(pv); } // 위쪽을 축으로 흔들리는 머리카락 // 얼굴 앞으로 늘어진 머리카락 (틈으로 눈이 보임)
    g.scale.setScalar(1.25); g.userData = { legs, head, hairs, gait: 'crawl' }; return g;
  },
  partygoer: () => { // 키 크고 마른 노란 사람: 텅 빈 검은 눈, 흘러내리는 검은 자국, 아주 큰 웃음, 고깔모자
    const g = new THREE.Group(), yel = new THREE.MeshLambertMaterial({ color: '#e8c818' }), legs = [];
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 1.1, 8), yel); torso.position.y = 1.85; g.add(torso);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.3, 6), yel); neck.position.y = 2.5; g.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), yel); head.scale.set(1, 1.08, 0.95); head.position.y = 2.95; g.add(head);
    const fw = 1.9, fh = 1.7, face = new THREE.Mesh(new THREE.SphereGeometry(0.426, 24, 18, Math.PI / 2 - fw / 2, fw, Math.PI / 2 - fh / 2, fh), new THREE.MeshBasicMaterial({ map: partyFace, transparent: true, depthWrite: false })); face.scale.copy(head.scale); face.position.set(0, 2.95, 0); g.add(face); // 얼굴 그림을 머리 둥근 면에 딱 붙임
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 10), new THREE.MeshLambertMaterial({ map: TEX.stripe })); hat.position.set(0.08, 3.55, -0.02); hat.rotation.z = -0.25; g.add(hat);
    [-0.13, 0.13].forEach(x => { const l = new THREE.Group(); l.position.set(x, 1.3, 0); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 1.3, 6), yel); m.position.y = -0.65; l.add(m); g.add(l); legs.push(l); });
    [-1, 1].forEach(sx => { const a = new THREE.Group(); a.position.set(sx * 0.3, 2.35, 0); a.rotation.z = sx * 0.12; const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 1.5, 6), yel); m.position.y = -0.75; a.add(m); for (let f = 0; f < 3; f++) { const fi = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.02), yel); fi.position.set((f - 1) * 0.04, -1.58, 0); a.add(fi); } g.add(a); }); // 무릎까지 내려오는 긴 팔
    g.userData = { legs, gait: 'walk' }; return g;
  },
  deathmoth: () => { // 사람보다 큰 나방: 털 많은 몸, 가는 다리, 빛나는 붉은 눈, 눈알 무늬 날개
    const g = new THREE.Group(), fly = new THREE.Group(); fly.position.y = 2.0; g.add(fly);
    const fur = new THREE.MeshLambertMaterial({ color: '#6a5a46' }), dark = new THREE.MeshLambertMaterial({ color: '#3a2e22' });
    for (let i = 0; i < 5; i++) { const seg = new THREE.Mesh(new THREE.SphereGeometry(0.34 - i * 0.04, 10, 8), i % 2 ? dark : fur); seg.scale.set(1, 0.95, 0.9); seg.position.z = -0.1 - i * 0.32; fly.add(seg); } // 마디진 배
    const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), fur); thorax.position.z = 0.35; fly.add(thorax);
    for (let i = 0; i < 18; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.22, 4), fur); const a = i / 18 * Math.PI * 2; t.position.set(Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0.4); t.rotation.z = a - Math.PI / 2; fly.add(t); } // 북슬북슬한 털
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), dark); head.position.z = 0.85; fly.add(head);
    [-0.15, 0.15].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff2a10', fog: false })); e.position.set(x, 0.05, 0.98); fly.add(e); }); // 붉게 빛나는 겹눈
    [-1, 1].forEach(sx => { const an = new THREE.Group(); an.position.set(sx * 0.1, 0.18, 1.0); an.rotation.set(0.9, 0, -sx * 0.5); fly.add(an); for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.03 + (k > 1 && k < 5 ? 0.12 : 0), 0.12, 0.01), dark); b.position.y = k * 0.12; an.add(b); } }); // 깃털 더듬이
    for (let i = 0; i < 3; i++) [-1, 1].forEach(sx => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.8, 0.03), dark); l.position.set(sx * 0.3, -0.45, 0.5 - i * 0.25); l.rotation.z = sx * 0.35; fly.add(l); }); // 늘어진 다리 6개
    const wm = new THREE.MeshLambertMaterial({ map: mothWing, transparent: true, side: THREE.DoubleSide, alphaTest: 0.3 }), wings = [];
    [-1, 1].forEach(sx => { const w = new THREE.Group(); w.position.set(sx * 0.25, 0.15, 0.3); const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.0), wm); p.rotation.x = -Math.PI / 2; p.position.set(sx * 1.6, 0, -0.4); if (sx < 0) p.scale.x = -1; w.add(p); fly.add(w); wings.push(w); });
    g.scale.setScalar(1.15); g.userData = { wings, fly, gait: 'fly' }; return g;
  },
  bacteria: () => { // 참고 사진처럼: 구불구불한 검은 철사 몸, 매듭진 관절, 갈비뼈·골반 고리, 구겨진 덩어리 머리 (매끈한 곡선)
    const g = new THREE.Group(), blk = new THREE.MeshPhongMaterial({ color: '#0a0a0a', specular: '#3a3a3a', shininess: 40 }), legs = [];
    let sd = 5; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280 - 0.5;
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const wire = (par, pts, r, wig = 0.05, sub = 3) => { const all = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < sub; k++) { const p = pts[i].clone().lerp(pts[i + 1], k / sub); if (k || i) p.add(V(rnd() * wig, rnd() * wig, rnd() * wig)); all.push(p); } all.push(pts[pts.length - 1]);
      par.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(all, false, 'catmullrom', 0.2), all.length * 6, r * 0.72, 7, false), blk)); };
    const knot = (par, p, r = 0.05) => { for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(r * 0.8, r * 0.26, 6, 12), blk); t.position.copy(p); t.rotation.set(Math.PI / 2 + rnd() * 0.8, rnd() * 0.8, rnd()); t.position.y += (i - 1) * r * 0.6; par.add(t); } }; // 철사를 감은 매듭
    const ring = (par, p, rx, rz, r) => { const pts = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2; pts.push(V(p.x + Math.cos(a) * rx, p.y + rnd() * 0.04, p.z + Math.sin(a) * rz)); } par.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 48, r * 0.72, 6, true), blk)); };
    const body = new THREE.Group(); g.add(body);
    wire(body, [V(0, 1.35, 0), V(0.08, 1.6, 0.02), V(-0.06, 1.85, 0), V(0.07, 2.05, 0.03), V(-0.02, 2.3, 0.05)], 0.032, 0.09, 4); // 지그재그로 꺾인 등뼈
    wire(body, [V(-0.42, 2.28, 0), V(-0.15, 2.36, 0.04), V(0.2, 2.4, 0.03), V(0.46, 2.34, 0)], 0.03, 0.04); // 어깨
    ring(body, V(0, 2.18, 0.04), 0.2, 0.12, 0.022); ring(body, V(0, 2.08, 0.04), 0.17, 0.1, 0.02); knot(body, V(-0.02, 2.13, 0.06), 0.06); // 갈비뼈 고리 + 매듭
    ring(body, V(0, 1.35, 0), 0.27, 0.12, 0.028); knot(body, V(0, 1.33, 0.08), 0.06); // 골반 고리
    wire(body, [V(-0.02, 2.3, 0.05), V(0.02, 2.48, 0.1)], 0.03, 0.02); // 목
    const head = new THREE.Group(); head.position.set(0.02, 2.66, 0.12); head.rotation.set(0.25, 0.3, -0.25); body.add(head);
    const hg = new THREE.IcosahedronGeometry(0.3, 4), pa = hg.attributes.position; for (let i = 0; i < pa.count; i++) { const v = V(pa.getX(i), pa.getY(i), pa.getZ(i)), k = 1 + Math.sin(v.x * 17) * 0.08 + Math.sin(v.y * 23 + v.z * 9) * 0.1 + Math.cos(v.z * 19) * 0.07; v.multiplyScalar(k); pa.setXYZ(i, v.x * 1.15, v.y * 0.72, v.z * 0.95); } hg.computeVertexNormals();
    head.add(new THREE.Mesh(hg, blk)); wire(head, [V(-0.3, -0.12, 0.15), V(-0.38, -0.08, 0.25), V(-0.28, -0.14, 0.32)], 0.025, 0.02); // 구겨진 덩어리 머리
    const limb = (par, pts, r, fingers) => { wire(par, pts, r, 0.07, 3); for (let i = 1; i < pts.length - 1; i++) if (rnd() > -0.2) knot(par, pts[i], 0.045); if (fingers) { const e = pts[pts.length - 1]; [-1, 0, 1].forEach(k => wire(par, [e, V(e.x + k * 0.07, e.y - 0.12, e.z + 0.05), V(e.x + k * 0.1, e.y - 0.32, e.z + 0.02 + Math.abs(k) * 0.04)], 0.018, 0.02, 2)); } };
    [-1, 1].forEach(sx => { const l = new THREE.Group(); l.position.set(sx * 0.14, 1.33, 0); body.add(l); // 구불구불 꺾인 다리
      limb(l, [V(0, 0, 0), V(sx * 0.1, -0.35, 0.06), V(sx * 0.04, -0.62, 0.12), V(sx * 0.12, -0.95, 0.02), V(sx * 0.08, -1.3, 0)], 0.03); wire(l, [V(sx * 0.08, -1.3, 0), V(sx * 0.09, -1.32, 0.18)], 0.026, 0.01, 2); legs.push(l); });
    const aL = new THREE.Group(); aL.position.set(-0.42, 2.28, 0); body.add(aL); limb(aL, [V(0, 0, 0), V(-0.06, -0.45, 0.05), V(-0.12, -0.85, 0.1), V(-0.08, -1.2, 0.14), V(-0.04, -1.42, 0.2)], 0.03, true); legs.push(aL); // 축 늘어진 왼팔
    const aR = new THREE.Group(); aR.position.set(0.46, 2.34, 0); body.add(aR); limb(aR, [V(0, 0, 0), V(0.12, -0.3, 0.03), V(0.14, -0.62, 0.06), V(0.55, -0.68, 0.1), V(0.62, -0.92, 0.14), V(0.5, -1.15, 0.2)], 0.03, true); legs.push(aR); // 바깥으로 꺾인 오른팔
    g.userData = { legs, head, gait: 'walk', jerk: true }; return g;
  },
  scp173: () => { // SCP-173 (특징만, Kay 참고 사진): 크림색 콘크리트 조각상, 길쭉한 달걀 머리, 이마의 빨간 스프레이 줄, 초록빛 눈 주위·까만 눈, 가슴에 접은 짧은 팔과 옆으로 뻗은 갈색 팔
    const g = new THREE.Group();
    const grime = canvasTex(256, 256, (x, w) => { x.fillStyle = '#b4aa86'; x.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { const v = Math.random(); x.fillStyle = `rgba(${130 + v * 60},${110 + v * 50},${80 + v * 40},${0.05 + Math.random() * 0.12})`; x.beginPath(); x.arc(Math.random() * w, Math.random() * w, 1 + Math.random() * 5, 0, 7); x.fill(); }
      const gr = x.createLinearGradient(0, 0, 0, w); gr.addColorStop(0, 'rgba(90,70,40,0)'); gr.addColorStop(0.75, 'rgba(90,70,40,0.08)'); gr.addColorStop(1, 'rgba(80,60,35,0.45)'); x.fillStyle = gr; x.fillRect(0, 0, w, w); });
    const con = new THREE.MeshLambertMaterial({ map: grime }), dirty = new THREE.MeshLambertMaterial({ map: grime, color: '#b8a07a' }), brown = new THREE.MeshLambertMaterial({ map: grime, color: '#9a7650' });
    const lathe = (pts, m, seg = 24, phiStart = 0) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, phiStart, Math.PI * 2), m);
    // 가는 다리 (아래쪽은 때가 묻어 갈색)
    const legs = []; [-0.11, 0.11].forEach(x => { const l = new THREE.Group(); l.position.set(x, 0.78, 0); g.add(l); legs.push(l);
      const m = lathe([[0.07, -0.78], [0.1, -0.74], [0.085, -0.6], [0.08, -0.35], [0.095, -0.12], [0.11, 0]], con, 12); l.add(m);
      const ft = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), brown); ft.scale.set(1, 0.5, 1.4); ft.position.set(0, -0.76, 0.04); l.add(ft); });
    // 길고 매끈한 몸통 (엉덩이 → 허리 → 가슴 → 가는 목)
    g.add(lathe([[0.02, 0.7], [0.2, 0.74], [0.235, 0.88], [0.21, 1.05], [0.18, 1.18], [0.2, 1.33], [0.19, 1.45], [0.13, 1.55], [0.085, 1.63], [0.08, 1.7]], con));
    // 길쭉한 달걀 머리: 턱은 좁고 위로 갈수록 넓음. 얼굴 그림이 앞(+z)에 오도록 이음새를 뒤로
    const face = canvasTex(512, 512, (x, w) => { x.drawImage(grime.image, 0, 0, w, w); }); // 머리 바탕 (얼굴은 참고 사진에서 오려 붙임)
    const putFace = () => { const x = face.image.getContext('2d'); x.drawImage(FACE173, 256 - 88, 28, 176, 392); face.needsUpdate = true; };
    if (FACE173.complete && FACE173.naturalWidth) putFace(); else FACE173.addEventListener('load', putFace, { once: true });
    const head = new THREE.Group(); head.position.set(0, 1.66, 0.02); head.rotation.x = -0.06; g.add(head);
    const hm = lathe([[0.001, 0], [0.07, 0.03], [0.14, 0.14], [0.2, 0.3], [0.235, 0.46], [0.245, 0.58], [0.23, 0.7], [0.18, 0.8], [0.09, 0.86], [0.001, 0.88]], new THREE.MeshLambertMaterial({ map: face }), 32, -Math.PI);
    hm.scale.set(1, 0.8, 1); head.add(hm); // 머리를 위아래로 조금 줄임
    // 팔: 한쪽은 가슴 앞에 짧게 접고, 다른 쪽은 옆으로 비스듬히 뻗음 (갈색, 둥근 손)
    const fold = new THREE.Group(); fold.position.set(-0.19, 1.4, 0.06); g.add(fold);
    const u1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.26, 8), con); u1.position.set(-0.02, -0.12, 0.02); u1.rotation.z = -0.15; fold.add(u1);
    const f1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.24, 8), con); f1.position.set(0.1, -0.24, 0.12); f1.rotation.set(0.3, 0, Math.PI / 2 - 0.2); fold.add(f1);
    const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), con); h1.scale.set(1.2, 0.8, 1); h1.position.set(0.22, -0.22, 0.17); fold.add(h1);
    const out = new THREE.Group(); out.position.set(0.2, 1.42, 0.02); out.rotation.z = 0.95; out.rotation.y = -0.25; g.add(out);
    const u2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.5, 8), brown); u2.position.y = -0.25; out.add(u2);
    const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), brown); h2.position.y = -0.52; out.add(h2);
    g.userData = { head, gait: 'statue' }; return g;
  },
  scp096: () => { // SCP-096 (특징만): 아주 키 크고 마른 창백한 사람, 무릎까지 오는 긴 팔, 크게 벌어진 긴 입
    const g = new THREE.Group(), sk = new THREE.MeshLambertMaterial({ color: '#e6e1d8' }), blk = new THREE.MeshBasicMaterial({ color: '#000' }), legs = [];
    [-0.12, 0.12].forEach(x => { const l = new THREE.Group(); l.position.set(x, 1.25, 0); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 1.25, 8), sk); m.position.y = -0.62; l.add(m); g.add(l); legs.push(l); });
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.95, 10), sk); torso.position.set(0, 1.72, 0.05); torso.rotation.x = 0.25; g.add(torso); // 구부정한 몸
    for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 4, 14, Math.PI), new THREE.MeshLambertMaterial({ color: '#cfc8bc' })); r.position.set(0, 1.95 - i * 0.09, 0.1 + i * 0.02); r.rotation.set(0.25, 0, Math.PI); g.add(r); } // 앙상한 갈비뼈
    const head = new THREE.Group(); head.position.set(0, 2.38, 0.28); g.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), sk); skull.scale.set(0.85, 1.15, 0.9); head.add(skull);
    [-0.05, 0.05].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), blk); e.position.set(x, 0.06, 0.15); head.add(e); }); // 아주 작은 검은 눈
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), blk); mouth.scale.set(0.8, 2.2, 0.4); mouth.position.set(0, -0.1, 0.13); head.add(mouth); // 아래로 길게 벌어진 입
    const arms = []; [-1, 1].forEach(sx => { const a = new THREE.Group(); a.position.set(sx * 0.22, 2.1, 0.12); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 1.55, 7), sk); m.position.y = -0.77; a.add(m); for (let f = 0; f < 4; f++) { const fi = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.008, 0.2, 4), sk); fi.position.set((f - 1.5) * 0.02, -1.62, 0); a.add(fi); } a.rotation.z = sx * 0.08; g.add(a); arms.push(a); }); // 무릎 아래까지 내려오는 긴 팔
    g.userData = { legs, head, arms, gait: 'walk' }; return g;
  },
  faceling: () => { // 얼굴이 없는 사람 (공격하지 않음)
    const g = new THREE.Group(), skin = new THREE.MeshLambertMaterial({ color: '#d8b89a' }), suit = new THREE.MeshLambertMaterial({ color: ['#3a4250', '#5a5048', '#2a2a30'][Math.floor(Math.random() * 3)] }), shirt = new THREE.MeshLambertMaterial({ color: '#e8e8e0' });
    const legs = []; [-0.13, 0.13].forEach(x => { const l = new THREE.Group(); l.position.set(x, 0.95, 0); const m = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 0.2), suit); m.position.y = -0.47; l.add(m); g.add(l); legs.push(l); });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.75, 0.3), suit); torso.position.y = 1.32; g.add(torso);
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.02), shirt); sh.position.set(0, 1.42, 0.16); g.add(sh);
    [-1, 1].forEach(sx => { const a = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.75, 0.16), suit); a.position.set(sx * 0.36, 1.3, 0); g.add(a); });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skin); head.scale.set(0.9, 1.15, 0.95); head.position.y = 1.95; g.add(head); // 눈·코·입이 없음
    g.userData = { legs, gait: 'walk' }; return g;
  }
};

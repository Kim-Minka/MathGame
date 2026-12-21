/* 온라인 같이 하기: 방 코드로 친구와 같은 백룸에 들어가요. 몸은 각자 기기에서, 위치만 서로 보내요 (room capability presence) */
const MP_MAX = 6; // 한 방 최대 인원
const MP = { room: null, jt: 0, lobby: null, code: '', nick: '', others: new Map(), sendT: 0, caught: 0, won: 0, ok: null, roomTried: false };
const MP_COL = ['#4fc3ff', '#ff7ab8', '#7dff8a', '#ffb347', '#c69cff', '#ff6b6b', '#ffe066', '#5ef0d8'];
const mpEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mpNick = s => String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, '').trim().slice(0, 10);
const MP_CHARS = 'abcdefghjkmnpqrstuvwxyz23456789';
const mpNewCode = () => Array.from({ length: 5 }, () => MP_CHARS[Math.floor(Math.random() * MP_CHARS.length)]).join('');
function mpLobby() { // 같이 하기 기능을 쓸 수 있는지 미리 알아 둠 (null이면 이 화면에선 못 씀)
  if (MP.roomTried) return; MP.roomTried = true; MP.err = ''; MP.conn = false; MP.lobbyN = 0;
  try {
    if (window.claude && typeof window.claude.use === 'function') window.claude.use('room').then(r => {
      MP.lobby = r; MP.ok = !!r; if (!r) return;
      const onErr = e => { MP.err = (e && e.code) || 'error'; MP.conn = false; };
      try { r.onConnection(c => { MP.conn = c; }, onErr); } catch (e) { }
      // 이름 있는 방(join) 대신 모두가 있는 기본 방 하나를 쓰고, 방 코드(rc)가 같은 사람끼리만 보이게 함
      try { r.onPeers(ch => { MP.lobbyN = ch.peers.filter(p => p.kind === 'viewer').length; if (MP.room) mpPeers(ch); }, onErr); } catch (e) { onErr(e); }
    }, () => { MP.ok = false; }); else if (window.NET_OK && typeof netJoin === 'function') { MP.net = true; MP.ok = true; } else MP.ok = false;
  } catch (e) { MP.ok = false; }
}
mpLobby();
function nameTag(text, col) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); if (x.roundRect) x.roundRect(4, 8, 248, 48, 20); else x.rect(4, 8, 248, 48); x.fill();
  x.fillStyle = col; x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 33);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, fog: false })); sp.scale.set(1.6, 0.4, 1); sp.renderOrder = 30; return sp;
}
function mpAvatar(pr, col) { // 친구 아바타: 고른 옷·머리 그대로, 머리 위에 이름표
  const o = {}; const a = pr.av || {};
  ['skin', 'hairC', 'outfit'].forEach(k => o[k] = Number.isInteger(a[k]) && a[k] >= 0 && a[k] < 8 ? a[k] : 0);
  o.hairStyle = ['short', 'curly', 'bob', 'long', 'twin'].includes(a.hairStyle) ? a.hairStyle : 'short';
  o.hat = ['santa', 'elf', 'antler', 'beanie', 'muffs', 'crown', 'none'].includes(a.hat) ? a.hat : 'santa';
  o.bottom = a.bottom === 'skirt' ? 'skirt' : 'pants'; o.scarf = !!a.scarf;
  let g; try { g = makeAvatar(o); } catch (e) { g = makeAvatar(PRESETS[0]); }
  const cl = CLASSES[pr.cls] ? pr.cls : 'sword'; try { addWeapon(g, cl); } catch (e) { }
  g.scale.setScalar(PS); const tag = nameTag(mpNick(pr.n) || '친구', col); tag.position.y = 3.1; g.add(tag);
  return g;
}
function mpPeers(ch) {
  const seen = new Set();
  // 먼저 들어온 6명만: 들어온 시각(jt) 순으로 줄 세워 7번째부터는 방에서 나감
  const jtOf = p => p.sameTab ? MP.jt : (typeof (p.presence || {}).jt === 'number' ? p.presence.jt : Infinity);
  const inRoom = p => p.sameTab || ((p.presence || {}).rc === MP.code && typeof (p.presence || {}).jt === 'number');
  const line = ch.peers.filter(p => p.kind === 'viewer' && inRoom(p)).sort((a, b) => jtOf(a) - jtOf(b) || (a.peer < b.peer ? -1 : 1));
  const myIdx = line.findIndex(p => p.sameTab);
  if (myIdx >= MP_MAX) { mpLeave(); modal(`<h2>👥 방이 꽉 찼어요</h2><p>한 방에는 ${MP_MAX}명까지만 들어갈 수 있어요. 다른 방 코드로 새 방을 만들어 보세요.</p>`, [{ t: '확인', f: () => show(mode === 'play' ? null : 'title') }]); return; }
  const allowed = new Set(line.slice(0, MP_MAX).map(p => p.peer));
  ch.peers.forEach(p => {
    if (p.sameTab || p.kind !== 'viewer' || !allowed.has(p.peer)) return;
    if ((p.presence || {}).jt === MP.jt && (p.presence || {}).n === MP.nick) return; // 내 메아리(나 자신)는 그리지 않음
    seen.add(p.peer);
    const pr = p.presence || {}; let r = MP.others.get(p.peer);
    const key = JSON.stringify([pr.av, pr.cls, pr.n]);
    if (!r) { r = { col: MP_COL[MP.others.size % MP_COL.length], pos: new V3(), tgt: new V3(), rot: 0, key: '', obj: null, caught: pr.c | 0, won: pr.w | 0, lv: '' }; MP.others.set(p.peer, r); if (pr.n) toast(`👥 ${mpEsc(mpNick(pr.n))} 친구가 들어왔어요`, 2000); }
    if (r.key !== key) { if (r.obj) scene.remove(r.obj); r.obj = mpAvatar(pr, r.col); r.obj.visible = false; scene.add(r.obj); r.key = key; }
    const num = v => typeof v === 'number' && isFinite(v) ? v : 0;
    r.tgt.set(num(pr.x), num(pr.y), num(pr.z)); r.rot = num(pr.r); r.mv = !!pr.m; r.ent = typeof pr.e === 'string' ? pr.e : ''; r.k = Array.isArray(pr.k) ? pr.k.slice(0, 2).map(Boolean) : []; r.ms = Array.isArray(pr.ms) ? pr.ms.slice(0, 2).filter(x => typeof x === 'string' && x.length < 200) : []; r.jt = num(pr.jt); r.tk = Array.isArray(pr.tk) && typeof pr.tk[0] === 'number' && typeof pr.tk[1] === 'string' && typeof pr.tk[2] === 'number' ? pr.tk.slice(0, 3) : null; r.gp = Array.isArray(pr.gp) ? pr.gp.filter(n => Number.isInteger(n) && n >= 0 && n < 200).slice(0, 60) : [];
    const en = pr.en; r.en = Array.isArray(en) && typeof en[0] === 'string' && (en[0] === 'smiler' || (typeof ENT_MODEL !== 'undefined' && ENT_MODEL[en[0]])) && [1, 2, 3, 4].every(i => typeof en[i] === 'number' && isFinite(en[i])) ? en.slice(0, 5) : null; r.ex = !!pr.ex;
    if (r.lv !== pr.lv) { r.pos.copy(r.tgt); r.lv = typeof pr.lv === 'string' ? pr.lv : ''; }
    r.n = mpNick(pr.n) || '친구';
    { const rs = Array.isArray(pr.rs) && typeof pr.rs[0] === 'string' && typeof pr.rs[1] === 'number' ? pr.rs : null, n = rs ? rs[1] : 0;
      if (r.rsN === undefined) r.rsN = n; // 처음 볼 때는 기준만 잡음
      else if (n > r.rsN) { r.rsN = n; if (rs[0] === L.id && /^d\d$/.test(L.id) && mode !== 'title' && mode !== 'select' && typeof pdRestart === 'function') pdRestart(`${mpEsc(r.n)} 친구가 SCP-106에게 잡혔어요!`); } }
    if ((pr.c | 0) > r.caught) { r.caught = pr.c | 0; const en = ENT_INFO[r.ent] ? ENT_INFO[r.ent].name : '엔티티'; toast(`😱 ${mpEsc(r.n)} 친구가 ${mpEsc(en)}에게 잡혔어요!`, 2400); }
    if ((pr.w | 0) > r.won) { r.won = pr.w | 0; if (!(MP.doneLv && MP.doneLv === r.lv)) toast(`🚪 ${mpEsc(r.n)} 친구가 백룸을 탈출했어요!`, 2600); }
  });
  for (const [k, r] of MP.others) if (!seen.has(k)) { if (r.obj) scene.remove(r.obj); if (r.eobj) scene.remove(r.eobj); MP.others.delete(k); toast(`👋 ${mpEsc(r.n || '친구')} 친구가 나갔어요`, 1800); }
  mpHud();
}
function mpHud() {
  const e = $('mpHud'); if (!e) return; if (!MP.room) { e.style.display = 'none'; return; }
  const lvName = lv => lv === 'pd' ? '🕳️ 주머니 차원' : lv === 'hub' ? '저택 홀' : /^d\d$/.test(lv) ? `${lv.slice(1)}. Backrooms` : '처음 화면';
  e.style.display = 'block';
  e.textContent = `👥 방 ${MP.code} · ${MP.others.size + 1}명` + [...MP.others.values()].map(r => `\n${r.n}: ${lvName(r.lv)}`).join('');
}
function mpTick(dt) {
  if (!MP.room) return;
  mpExitTick(); mpShareKeys();
  MP.sendT -= dt;
  if (MP.sendT <= 0) {
    MP.sendT = 1 / 12;
    const lv = mode === 'title' || mode === 'select' ? 'title' : (typeof PD !== 'undefined' && PD) ? 'pd' : L.id;
    const mv = MP.last ? Math.hypot(P.pos.x - MP.last.x, P.pos.z - MP.last.z) > 0.05 : false; MP.last = P.pos.clone();
    const av = { skin: AV.skin, hairC: AV.hairC, outfit: AV.outfit, hairStyle: AV.hairStyle, hat: AV.hat, bottom: AV.bottom, scarf: !!AV.scarf };
    MP.room.presence({ jt: MP.jt, n: MP.nick, lv, x: Math.round(P.pos.x * 100) / 100, y: Math.round(P.pos.y * 100) / 100, z: Math.round(P.pos.z * 100) / 100, r: Math.round(P.rot * 100) / 100, m: mv, cls, av, c: MP.caught, w: MP.won, rs: MP.rs || null, en: (typeof CH !== 'undefined' && CH && !(CH.gone > 0) && !CH.cam && CH.o) ? [CH.kind, Math.round(CH.o.position.x * 100) / 100, Math.round(CH.o.position.y * 100) / 100, Math.round(CH.o.position.z * 100) / 100, Math.round(CH.o.rotation.y * 100) / 100] : null, k: /^d\d$/.test(L.id) && L.keys ? [!!(L.keys.z1 && L.keys.z1.got), !!(L.keys.z2 && L.keys.z2.got)] : [], ex: !!(MP.waiting || (MP.doneLv && MP.doneLv === L.id)), e: MP.lastEnt || '', tk: MP.tk && Date.now() - MP.tk[2] < 6000 ? MP.tk : null, ms: mpSeenOut(), gp: /^d\d$/.test(L.id) && typeof goldTaken !== 'undefined' ? goldTaken.slice(-40) : [] }).catch(() => { });
  }
  const here = mode === 'play' || mode === 'msg' || mode === 'battle';
  for (const r of MP.others.values()) {
    if (!r.obj) continue;
    const vis = here && r.lv === L.id; r.obj.visible = vis; if (!vis) continue;
    const k = Math.min(1, dt * 10); r.pos.lerp(r.tgt, k); r.obj.position.copy(r.pos);
    let d = r.rot - r.obj.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); r.obj.rotation.y += d * k;
    walkAnim(r.obj, time + r.col.length, r.mv ? 1 : 0);
  }
  for (const r of MP.others.values()) mpEntTick(r, dt, here);
  mpAggroGive();
}
/* 어그로 옮기기: 친구를 쫓던 엔티티에 내가 가까이 가면 나를 쫓아옴 (스마일러는 불이 꺼지는 연출이라 제외) */
const TK_K = { hound: [1.0, 9999], partygoer: [0.82, 14], deathmoth: [1.05, 8], bacteria: [1.03, 10], scp173: [1, 25], scp096: [1.15, 20] };
function mpAggroTake(r) {
  if (!r.eobj || !r.en || mode !== 'play' || CH || (typeof PD !== 'undefined' && PD) || !TK_K[r.en[0]] || (MP.tkCool || 0) > Date.now()) return;
  const p = r.eobj.position; if (Math.hypot(P.pos.x - p.x, P.pos.z - p.z) > 4.5 || Math.abs(P.pos.y - p.y) > 1.6 || !mazeOf(curArea)) return;
  const kind = r.en[0], t = TK_K[kind];
  if (!startChase(kind, 0, t[0], t[1], curArea, p.clone())) return;
  MP.tk = [r.jt, kind, Date.now()]; MP.tkCool = Date.now() + 4000; scene.remove(r.eobj); r.eobj = null; r.ekind = '__taken';
  shake = 0.3; noise(0, 0.5, 0.14, 300, 'lowpass', 90);
  toast(`😱 ${ENT_INFO[kind] ? ENT_INFO[kind].name : '엔티티'}이(가) ${mpEsc(r.n)} 친구 대신 나를 쫓아와요!`, 2200);
}
function mpAggroGive() { // 친구가 내 엔티티를 가져가면 내 쪽 추격은 끝남
  for (const r of MP.others.values()) {
    const tk = r.tk; if (!tk || tk[0] !== MP.jt || tk[2] === MP.tkSeen) continue; MP.tkSeen = tk[2];
    if (CH && CH.kind === tk[1] && !CH.cam) { endChase(); toast(`😮 ${ENT_INFO[tk[1]] ? ENT_INFO[tk[1]].name : '엔티티'}이(가) ${mpEsc(r.n)} 친구를 쫓아갔어요!`, 2200); }
  }
}
async function mpJoin(code, nick) {
  code = String(code || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
  if (code.length < 3) { toast('방 코드를 3글자 이상 적어 주세요'); return false; }
  if (MP.joining) { toast('지금 연결하는 중이에요. 잠깐만 기다려 주세요', 1800); return false; } // 두 번 눌러서 연결이 두 개 생기면 1초 전의 내가 친구처럼 보였음
  MP.joining = true; try { return await mpJoin2(code, nick); } finally { MP.joining = false; }
}
async function mpJoin2(code, nick) {
  if (MP.room) await mpLeave();
  if (MP.net) { // 웹사이트판: 방 코드마다 새로 연결
    toast('친구 방에 연결하는 중… (여럿이 한꺼번에 들어오면 1분까지 걸릴 수 있어요)', 60000);
    if (MP.lobby) { try { MP.lobby.close(); } catch (e) { } MP.lobby = null; }
    try { MP.lobby = await netJoin(code, t => { MP.netSt = t; mpHud(); }); }
    catch (e) { MP.lobby = null; MP.err = (e && e.code) || 'error'; toast('연결하지 못했어요 (' + mpEsc(MP.err) + '). 인터넷 연결을 확인하고 다시 해 보세요', 3500); return false; }
    MP.err = ''; MP.conn = true; MP.netSt = MP.lobby.isHost() ? '방장' : (MP.lobby.info ? '연결됨' : '참가');
    const myLb = MP.lobby; MP.lobby.onPeers(ch => { if (myLb !== MP.lobby) return; MP.lobbyN = ch.peers.length; if (MP.room) mpPeers(ch); }); // 예전 연결에서 온 소식은 무시
    MP.lobby.onHostLost = () => { const c = MP.code, n = MP.nick; toast('방장이 나가서 다시 연결해요…', 2500); setTimeout(() => { if (MP.code === c) mpJoin(c, n); }, 400 + Math.random() * 1600); };
  }
  if (!MP.lobby) { toast('지금은 연결할 수 없어요'); return false; }
  const lb = MP.lobby; MP.jt = Date.now(); MP.code = code; MP.nick = mpNick(nick) || '친구'; S.mpNick = MP.nick; if (typeof persist === 'function') persist();
  // 기본 방에 내 방 코드(rc)를 붙여서 보냄
  MP.room = { presence: patch => lb.presence(Object.assign({ rc: MP.code }, patch)) };
  try { await MP.room.presence({ jt: MP.jt, n: MP.nick, lv: 'title' }); }
  catch (e) { MP.room = null; MP.err = (e && e.code) || 'error'; toast('방에 들어가지 못했어요 (' + mpEsc(MP.err) + ')', 3000); return false; }
  MP.sendT = 0; try { mpPeers({ peers: lb.peers() }); } catch (e) { } mpHud(); return true;
}
async function mpLeave() {
  const was = !!MP.room; MP.room = null;
  for (const o of MP.others.values()) { if (o.obj) scene.remove(o.obj); if (o.eobj) scene.remove(o.eobj); } MP.others.clear();
  if (was && MP.lobby) { try { await MP.lobby.presence({ rc: null, jt: null, lv: null }); } catch (e) { } }
  if (MP.net && MP.lobby) { try { MP.lobby.close(); } catch (e) { } MP.lobby = null; } mpHud(); mpBanner(null);
}
function mpStatus() {
  if (MP.net) return MP.room ? `<p style="font-size:.85em;opacity:.85">연결: <b>${mpEsc(MP.netSt || '')}</b> · 방에 ${MP.others.size + 1}명<br><span style="opacity:.7">${mpEsc(MP.lobby && MP.lobby.info ? MP.lobby.info() : '')}</span></p>` : '';
  const st = MP.err ? `연결 안 됨 (${MP.err})` : MP.conn ? '연결됨' : '연결 중…';
  return `<p style="font-size:.85em;opacity:.85;background:rgba(0,0,0,.25);padding:6px 8px;border-radius:8px">연결 상태: <b>${mpEsc(st)}</b> · 지금 이 게임을 열어 둔 사람: <b>${MP.lobbyN}명</b> (나 포함)<br>친구 기기가 켜져 있는데 1명으로 나오면, 그 기기는 아직 연결이 안 된 거예요.</p>`;
}
function mpOpen() {
  audioOn(); sfx.tap();
  if (MP.ok === false || (MP.ok === null && !(window.claude && window.claude.use) && !window.NET_OK)) {
    modal(`<h2>👥 친구와 같이 하기</h2><p>이 화면에서는 같이 하기를 쓸 수 없어요.</p><p style="font-size:.9em;opacity:.85">claude.ai에 로그인한 상태로 이 게임을 열어야 친구와 연결돼요. 내려받은 파일(오프라인본)이나 로그인하지 않은 링크에서는 혼자만 할 수 있어요.</p>`, [{ t: '닫기', f: () => show('title') }]); return;
  }
  if (MP.ok === null) { toast('연결을 준비하는 중이에요. 잠시 뒤 다시 눌러 주세요', 2400); return; }
  if (MP.room) {
    modal(`<h2>👥 방 ${mpEsc(MP.code)}</h2>${mpQR()}<p>친구에게 이 방 코드를 알려 주세요: <b style="font-size:1.4em;letter-spacing:.1em">${mpEsc(MP.code)}</b></p><p>지금 ${MP.others.size + 1}명이 함께 있어요.</p>${mpStatus()}`,
      [{ t: '모험 시작', cls: 'red', f: () => $('bStart').onclick() }, { t: '방 나가기', f: () => { mpLeave(); show('title'); toast('방에서 나왔어요'); } }, { t: '닫기', f: () => show('title') }]); return;
  }
  const code = MP.urlRoom || mpNewCode();
  modal(`<h2>👥 친구와 같이 하기</h2>
<p style="font-size:.9em">한 방에 최대 6명까지 들어갈 수 있어요. 같은 방 코드를 적은 친구끼리 같은 백룸에서 만나요. 같은 방이면 미로 모양이 똑같고, 누가 열쇠를 찾으면 모두의 문이 열려요. 출구는 같은 던전에 있는 친구가 모두 모여야 함께 탈출해요. 엔티티는 각자 화면에서 따로 나와요.</p>
<p><label>내 이름 <input id="mpNick" maxlength="10" value="${mpEsc(S.mpNick || '')}" placeholder="예: 탐험가" style="font-size:1em;padding:6px;width:9em"></label></p>
<p><label>방 코드 <input id="mpCode" maxlength="12" value="${code}" style="font-size:1.2em;padding:6px;width:7em;letter-spacing:.1em;text-transform:lowercase"></label></p>
<p style="font-size:.85em;opacity:.8">새 방을 만들려면 이 코드를 그대로 두고 친구에게 알려 주세요. 친구 방에 들어가려면 친구가 알려 준 코드로 바꿔 적어요.<br>이름은 실제 이름 말고 별명을 써 주세요.</p>${mpStatus()}`,
    [{ t: '방 들어가기', cls: 'red', f: async () => { const c = $('mpCode').value, n = $('mpNick').value; if (await mpJoin(c, n)) { if (MP.net) mpOpen(); else show('title'); toast(`👥 방 ${mpEsc(MP.code)}에 들어왔어요. 이제 모험 시작을 눌러요!`, 2600); } } }, { t: '취소', f: () => show('title') }]);
}
$('bMulti').onclick = mpOpen;

/* ---------- 같이 탈출: 같은 방 코드면 같은 미로, 열쇠는 함께, 출구는 다 모여야 열림 ---------- */
function mpSeed(id) { // 같은 방이면 친구들 미로 모양·열쇠 위치가 똑같이 나옴
  if (!MP.room) return 0; let h = 2166136261; const s = 'br-' + MP.code + ':' + id;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h || 7;
}
const mpMates = () => [...MP.others.values()].filter(r => r.lv === L.id && /^d\d$/.test(L.id));
/* 지도 공유: 내가 가 본 칸(seen)을 16진수 글자로 보내고, 같은 던전 친구가 가 본 칸을 내 지도에도 칠함 */
function mpSeenOut() {
  if (!/^d\d$/.test(L.id) || !L.mazes) return [];
  return ['z1', 'z2'].map(id => { const mz = mazeOf(id); if (!mz) return ''; let s = '', b = 0, n = 0;
    for (let i = 0; i < mz.nx; i++) for (let j = 0; j < mz.nz; j++) { b = b * 2 + (mz.seen[i][j] ? 1 : 0); if (++n === 4) { s += b.toString(16); b = 0; n = 0; } }
    if (n) s += (b << (4 - n)).toString(16); return s; });
}
function mpSeenIn(ms) {
  if (!Array.isArray(ms)) return;
  ['z1', 'z2'].forEach((id, k) => { const mz = mazeOf(id), s = ms[k]; if (!mz || !s) return; let q = 0;
    for (let i = 0; i < mz.nx; i++) for (let j = 0; j < mz.nz; j++) { const h = parseInt(s[q >> 2], 16); if (!isNaN(h) && (h >> (3 - (q & 3))) & 1) mz.seen[i][j] = true; q++; } });
}
function mpShareKeys() { // 친구가 열쇠를 찾으면 내 문도 열림
  if (!/^d\d$/.test(L.id) || !L.keys || mode === 'title' || mode === 'select') return;
  for (const r of mpMates()) {
    if (typeof goldGone === 'function') goldGone(r.gp); mpSeenIn(r.ms);
    const ks = Array.isArray(r.k) ? r.k : [];
    ['z1', 'z2'].forEach((zid, i) => {
      const kk = L.keys[zid]; if (!ks[i] || !kk || kk.got) return;
      kk.got = true; const t = L.treasures.find(t => t.key && t.zid === zid);
      if (t && !t.opened) { t.opened = true; try { openTreasure(t, null); } catch (e) { } }
      const z = L.zones.find(z => z.id === zid); if (z) openGate(z, true); sfx.door();
      updateSigns(); refreshMap(); hud();
      toast(`🗝️ ${mpEsc(r.n)} 친구가 ${zid === 'z1' ? '1층' : '2층'} 열쇠를 찾았어요! 출구 문이 열렸어요`, 2800);
    });
  }
}
function mpBanner(txt) {
  let e = $('mpWait');
  if (!e) { e = document.createElement('div'); e.id = 'mpWait'; e.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:7;background:rgba(10,40,20,.85);color:#fff;font:700 17px/1.4 sans-serif;padding:10px 16px;border-radius:14px;text-align:center;border:2px solid #4fd07a;white-space:pre-line';
    const t = document.createElement('div'); t.id = 'mpWaitT'; e.appendChild(t);
    const b = document.createElement('button'); b.textContent = '혼자 먼저 나가기'; b.style.cssText = 'margin-top:6px;font-size:14px;padding:4px 12px;border-radius:10px';
    b.onclick = () => { if (MP.waiting) { MP.waiting = false; MP.doneLv = L.id; mpBanner(null); sfx.door(); victory(); } };
    e.appendChild(b); document.body.appendChild(e); }
  e.style.display = txt ? 'block' : 'none'; if (txt) $('mpWaitT').textContent = txt;
}
function mpExitGate() { // 출구에 닿았을 때: 같은 던전에 친구가 있으면 모두 모일 때까지 기다림 (true면 아직 탈출 안 함)
  if (!MP.room || !mpMates().length) return false;
  if (!MP.waiting) { MP.waiting = true; sfx.door(); }
  return true;
}
function mpExitTick() {
  if (MP.run !== run) { MP.run = run; MP.waiting = false; MP.doneLv = ''; mpBanner(null); }
  if (!MP.waiting) return;
  const inZone = L.exit && mode === 'play' && Math.abs(P.pos.y - L.exit.y) < 1.2 && Math.hypot(P.pos.x - L.exit.x, P.pos.z - L.exit.z) < 2.2;
  if (!inZone) { if (mode === 'play') { MP.waiting = false; mpBanner(null); } return; }
  const mates = mpMates(), ready = mates.filter(r => r.ex).length;
  if (ready >= mates.length) { MP.waiting = false; MP.doneLv = L.id; mpBanner(null); victory(); toast('🎉 친구들과 함께 백룸을 탈출했어요!', 3000); return; }
  mpBanner(`🚪 친구를 기다려요 (${ready + 1}/${mates.length + 1}명 도착)\n` + mates.filter(r => !r.ex).map(r => r.n).join(', ') + ' 친구가 아직 안 왔어요');
}

function mpQR() { // 웹사이트판: 이 방으로 바로 들어오는 QR 코드
  if (!MP.net || typeof qrcode !== 'function' || !/^https?:/.test(location.protocol)) return '';
  const url = location.origin + location.pathname + '?room=' + encodeURIComponent(MP.code);
  try { const q = qrcode(0, 'M'); q.addData(url); q.make();
    return `<div style="text-align:center"><div style="display:inline-block;background:#fff;padding:8px;border-radius:10px">${q.createSvgTag({ cellSize: 5, margin: 2, scalable: false })}</div><p style="font-size:.85em;margin:.3em 0">친구 태블릿 카메라로 QR을 찍으면 이 방으로 바로 들어와요</p><p style="font-size:.7em;opacity:.7;word-break:break-all">${mpEsc(url)}</p></div>`; } catch (e) { return ''; }
}
(function mpUrlRoom() { // QR로 들어온 경우: 주소의 ?room= 코드로 같이 하기 창을 바로 띄움
  const m = /[?&]room=([a-z0-9]{3,12})/i.exec(location.search || ''); if (!m) return;
  MP.urlRoom = m[1].toLowerCase();
  setTimeout(() => { if (mode === 'title' && !MP.room) mpOpen(); }, 900);
})();

/* ---------- 선생님용: 팀 QR 한 번에 만들기 (웹사이트판) ---------- */
function mpTeamUrl(code) { return location.origin + location.pathname + '?room=' + encodeURIComponent(code); }
function mpTeacher() {
  audioOn(); sfx.tap();
  const pre = S.mpClass || mpNewCode().slice(0, 3);
  modal(`<h2>🏫 팀 QR 한 번에 만들기</h2>
<p style="font-size:.9em">팀 수를 정하면 팀마다 QR이 하나씩 나와요. 인쇄하거나 TV에 띄워 두면 아이들이 자기 팀 QR을 찍고 바로 들어가요. 한 팀은 6명까지예요.</p>
<p><label>팀 수 <input id="tmN" type="number" min="1" max="12" value="${Math.min(12, Math.max(1, S.mpTeams || 5))}" style="font-size:1.1em;padding:6px;width:4em"></label>
&nbsp; <label>반 코드 <input id="tmP" maxlength="5" value="${mpEsc(pre)}" style="font-size:1.1em;padding:6px;width:5em;text-transform:lowercase"></label></p>
<p style="font-size:.8em;opacity:.8">반 코드를 바꾸면 모든 팀의 방과 미로가 새로 바뀌어요. 같은 반 코드를 쓰면 지난번 QR을 그대로 다시 쓸 수 있어요.</p>`,
    [{ t: 'QR 만들기', cls: 'red', f: () => { const n = Math.min(12, Math.max(1, parseInt($('tmN').value, 10) || 5)), p = String($('tmP').value || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'cls';
      S.mpTeams = n; S.mpClass = p; if (typeof persist === 'function') persist(); mpSheet(p, n); } }, { t: '취소', f: () => show('title') }]);
}
function mpSheet(p, n) {
  let el = $('qrSheet'); if (el) el.remove();
  el = document.createElement('div'); el.id = 'qrSheet';
  const cards = [];
  for (let i = 1; i <= n; i++) {
    const code = p + 't' + i, url = mpTeamUrl(code); let svg = '';
    try { const q = qrcode(0, 'M'); q.addData(url); q.make(); svg = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { }
    cards.push(`<div class="qc"><div class="qt">${i}팀</div><div class="qi">${svg}</div><div class="qk">방 코드 ${mpEsc(code)}</div></div>`);
  }
  el.innerHTML = `<style>
#qrSheet{position:fixed;inset:0;z-index:50;background:#fff;color:#111;overflow:auto;padding:18px;font-family:sans-serif}
#qrSheet .bar{display:flex;gap:10px;align-items:center;margin-bottom:12px}#qrSheet .bar h2{flex:1;margin:0;font-size:22px}
#qrSheet .bar button{font-size:16px;padding:8px 16px;border-radius:10px}
#qrSheet .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}
#qrSheet .qc{border:3px solid #222;border-radius:14px;padding:10px;text-align:center;break-inside:avoid}
#qrSheet .qt{font-size:30px;font-weight:800}#qrSheet .qi svg{width:100%;height:auto;max-width:220px}#qrSheet .qk{font-size:14px;color:#444}
@media print{body>*:not(#qrSheet){display:none!important}#qrSheet{position:static;overflow:visible;padding:0}#qrSheet .bar button{display:none}#qrSheet .grid{grid-template-columns:repeat(3,1fr)}}
</style><div class="bar"><h2>Backrooms 팀 QR · 반 코드 ${mpEsc(p)} · 팀마다 6명까지</h2><button id="qsPrint">🖨️ 인쇄</button><button id="qsClose">닫기</button></div>
<p style="margin:0 0 10px;font-size:14px">자기 팀 QR을 태블릿 카메라로 찍고 → 별명 적고 → "방 들어가기" → "모험 시작". 같은 팀은 같은 미로에서 열쇠를 나누고 함께 탈출해요.</p>
<div class="grid">${cards.join('')}</div>`;
  document.body.appendChild(el);
  $('qsPrint').onclick = () => window.print();
  $('qsClose').onclick = () => { el.remove(); show('title'); };
  show(null);
}
if (window.NET_OK && typeof netJoin === 'function' && $('bMulti')) { // 웹사이트판에서만 선생님 버튼
  const b = document.createElement('button'); b.className = 'ghost'; b.id = 'bTeacher'; b.textContent = '🏫 선생님: 팀 QR 만들기';
  $('bMulti').after(b); b.onclick = mpTeacher;
}

function mpEntTick(r, dt, here) { // 친구를 쫓는 엔티티도 내 화면에 보이게 (보기만, 나를 잡지는 않음)
  const en = r.en, want = en && here && r.lv === L.id ? en[0] : '';
  if (r.ekind === '__taken') { if (!want || (MP.tkCool || 0) < Date.now() - 4000) r.ekind = ''; else return; } // 내가 가져온 엔티티는 친구 쪽 모습 숨김
  if (r.ekind !== want) { if (r.eobj) scene.remove(r.eobj); r.eobj = null; r.ekind = want;
    if (want) { try { r.eobj = want === 'smiler' ? makeSmiler() : ENT_MODEL[want](); r.eobj.position.set(en[1], en[2], en[3]); scene.add(r.eobj); } catch (e) { r.eobj = null; } } }
  if (!r.eobj || !en) return;
  const p = r.eobj.position, k = Math.min(1, dt * 10), ox = p.x, oz = p.z; p.x += (en[1] - p.x) * k; p.y += (en[2] - p.y) * k; p.z += (en[3] - p.z) * k;
  let d = en[4] - r.eobj.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); r.eobj.rotation.y += d * k;
  const mv = Math.hypot(p.x - ox, p.z - oz) > dt * 0.3; try { animEnt(r.eobj, mv, 4); } catch (e) { }
  mpAggroTake(r);
}

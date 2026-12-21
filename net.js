/* 로그인 없는 같이 하기 (웹사이트판) v5: 무료 공개 메시지 서버(MQTT)를 거쳐 위치를 주고받음.
   기기끼리 직접 연결하지 않으므로 와이파이·공유기가 막아도 됨. 방장 없음: 누가 나가도 다른 사람은 그대로. */
window.NET_OK = typeof mqtt !== 'undefined' && typeof mqtt.connect === 'function';
const NET_BROKERS = window.NET_BROKERS || [
  { name: 'EMQX', url: 'wss://broker.emqx.io:8084/mqtt' },
  { name: 'HiveMQ', url: 'wss://broker.hivemq.com:8884/mqtt' }
];
function netJoin(code, onStatus) {
  const base = 'brmathdungeon/v4/' + code + '/p/';
  const me = 'c' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const st = { me, pres: new Map(), seen: new Map(), mine: {}, fns: [], closed: false, clis: [], broker: '', err: '', lastPub: 0, pubT: null };
  const say = t => { st.err = t; if (onStatus) onStatus(t); };
  const list = () => {
    const a = [{ peer: me, sameTab: true, isMe: true, kind: 'viewer', presence: st.mine }];
    for (const [id, p] of st.pres) a.push({ peer: id, sameTab: false, isMe: false, kind: 'viewer', presence: p });
    return a;
  };
  const emit = () => { const ps = list(); st.fns.forEach(f => { try { f({ peers: ps }); } catch (e) { } }); };
  const pubNow = () => { st.pubT = null; st.lastPub = Date.now(); const m = JSON.stringify(st.mine); (st.clis || []).forEach(c => { if (c.connected) try { c.publish(base + me, m, { qos: 0 }); } catch (e) { } }); };
  const pub = () => { // 초당 최대 8번
    if (st.pubT) return; const wait = Math.max(0, 125 - (Date.now() - st.lastPub));
    st.pubT = setTimeout(pubNow, wait);
  };
  const api = {
    presence(patch) { for (const k in patch) { if (patch[k] === null) delete st.mine[k]; else st.mine[k] = patch[k]; } pub(); return Promise.resolve(); },
    peers: list,
    onPeers(f) { st.fns.push(f); setTimeout(() => f({ peers: list() }), 0); return () => { st.fns = st.fns.filter(x => x !== f); }; },
    onConnection() { return () => { }; },
    isHost: () => false, status: () => st.err,
    info: () => '서버 연결 · ' + st.broker + ' · v5',
    close() {
      st.closed = true; clearInterval(st.hb); clearTimeout(st.pubT);
      (st.clis || []).forEach(c => { try { if (c.connected) c.publish(base + me, '', { qos: 0 }, () => { try { c.end(true); } catch (e) { } }); } catch (e) { } setTimeout(() => { try { c.end(true); } catch (e) { } }, 800); });
      st.pres.clear();
    }
  };
  const onMsg = (topic, buf) => {
    const id = topic.slice(base.length); if (!id || id === me || id.indexOf('/') >= 0) return;
    const s = buf ? String(buf) : '';
    if (!s) { if (st.pres.delete(id)) { st.seen.delete(id); emit(); } return; }
    let p; try { p = JSON.parse(s); } catch (e) { return; }
    if (!p || typeof p !== 'object' || Array.isArray(p)) return;
    st.pres.set(id, p); st.seen.set(id, Date.now()); emit();
  };
  return new Promise((resolve, reject) => {
    // 서버 두 곳(EMQX, HiveMQ)에 동시에 연결해서 둘 다에 보내고 둘 다에서 받음 → 한 곳이 느리거나 막혀도 같은 방 사람끼리 갈라지지 않음
    let done = false; st.clis = [];
    const ready = () => {
      if (done) return; done = true; resolve(api);
      st.hb = setInterval(() => { // 2초마다 내 위치를 다시 보내고, 7초 동안 소식 없는 친구는 지움
        if (st.closed) return clearInterval(st.hb);
        if (Date.now() - st.lastPub > 1800) pubNow();
        let ch = false; const now = Date.now();
        for (const [id, t] of st.seen) if (now - t > 7000) { st.seen.delete(id); st.pres.delete(id); ch = true; }
        if (ch) emit();
      }, 1000);
    };
    setTimeout(() => { if (!done) { done = true; st.closed = true; st.clis.forEach(c => { try { c.end(true); } catch (e) { } }); reject({ code: 'no-server' }); } }, 60000);
    NET_BROKERS.forEach((B, bi) => {
      const cli = mqtt.connect(B.url, {
        clientId: me + 'b' + bi, clean: true, keepalive: 20, connectTimeout: 8000, reconnectPeriod: 1500 + Math.random() * 1500, protocolVersion: 4,
        will: { topic: base + me, payload: '', qos: 0, retain: false }
      });
      st.clis.push(cli);
      cli.on('error', () => { });
      cli.on('connect', () => {
        if (st.closed) { try { cli.end(true); } catch (e) { } return; }
        cli.subscribe(base + '+', { qos: 0 }, err => {
          if (err) return;
          if (!st.ok) st.ok = new Set(); st.ok.add(B.name); st.broker = [...st.ok].join('+');
          say('연결됨'); try { cli.publish(base + me, JSON.stringify(st.mine), { qos: 0 }); } catch (e) { } ready();
        });
      });
      cli.on('message', (t, b) => onMsg(t, b));
      cli.on('offline', () => { if (st.ok) { st.ok.delete(B.name); st.broker = [...st.ok].join('+') || '다시 연결하는 중'; } if (!st.closed && !st.clis.some(c => c.connected)) say('다시 연결하는 중…'); });
    });
  });
}

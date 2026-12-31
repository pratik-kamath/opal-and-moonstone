// Online play without a server of our own. Both browsers connect to free public MQTT relays.
// Everything is encrypted with a key made from the secret code in the link, so relays see only noise.
(function (root) {
  // keeps: the relay stores the latest game for someone who connects later. EMQX is quick but does not.
  const RELAYS = [
    { url: 'wss://broker.emqx.io:8084/mqtt', keeps: false },
    { url: 'wss://broker.hivemq.com:8884/mqtt', keeps: true },
  ];
  const enc = new TextEncoder(), dec = new TextDecoder();
  const join = (...parts) => {
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let i = 0;
    for (const p of parts) { out.set(p, i); i += p.length; }
    return out;
  };
  const str = (s) => { const b = enc.encode(s); return join([b.length >> 8, b.length & 255], b); };
  const packet = (head, body) => {
    const len = []; let n = body.length;
    do { let d = n % 128; n = Math.floor(n / 128); if (n) d |= 128; len.push(d); } while (n);
    return join([head], len, body);
  };
  const newCode = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');

  class Relay {
    constructor(url, topics, onMessage, onChange) {
      Object.assign(this, { url, topics, onMessage, onChange, up: false, tries: 0, closed: false });
      this.open();
    }
    open() {
      clearTimeout(this.timer);
      if (this.closed) return;
      const ws = this.ws = new WebSocket(this.url, 'mqtt');
      ws.binaryType = 'arraybuffer';
      let buf = new Uint8Array(0);
      const giveUp = setTimeout(() => ws.close(), 12000);
      ws.onopen = () => ws.send(packet(0x10, join(str('MQTT'), [4, 2, 0, 40], str('jj' + newCode().slice(0, 18)))));
      ws.onmessage = (e) => {
        this.heard = Date.now();
        buf = join(buf, new Uint8Array(e.data));
        for (;;) {
          let len = 0, mul = 1, i = 1, done = false;
          while (i < buf.length && i < 5) { const d = buf[i++]; len += (d & 127) * mul; mul *= 128; if (!(d & 128)) { done = true; break; } }
          if (!done || buf.length < i + len) return;
          const type = buf[0] >> 4, body = buf.slice(i, i + len);
          buf = buf.slice(i + len);
          if (type === 2) {
            if (body[1]) { ws.close(); return; }
            ws.send(packet(0x82, join([0, 1], ...this.topics.map((t) => join(str(t), [0])))));
          } else if (type === 9) {
            clearTimeout(giveUp); this.up = true; this.tries = 0; this.onChange(true);
          } else if (type === 3) {
            const n = body[0] << 8 | body[1];
            this.onMessage(dec.decode(body.slice(2, 2 + n)), body.slice(2 + n));
          }
        }
      };
      ws.onclose = () => {
        clearTimeout(giveUp);
        if (this.ws !== ws) return;
        const was = this.up; this.up = false;
        if (was) this.onChange(false);
        if (!this.closed) this.timer = setTimeout(() => this.open(), Math.min(20000, 1000 * 2 ** this.tries++));
      };
    }
    send(topic, data, retain) { if (this.up) this.ws.send(packet(retain ? 0x31 : 0x30, join(str(topic), data))); }
    ping() {
      if (!this.up) return;
      if (Date.now() - this.heard > 45000) this.restart(); else this.ws.send(new Uint8Array([0xC0, 0]));
    }
    restart() { const old = this.ws; this.ws = null; this.up = false; this.tries = 0; old.close(); this.open(); }
    stop() { this.closed = true; clearTimeout(this.timer); this.ws.close(); }
  }

  // A room holds one shared document {v, tag, ...}. The highest version wins; equal versions
  // are settled by tag, so both browsers always agree. Small events (notes, presence) are not kept.
  class Room {
    constructor(code, { onDoc, onEvent, onStatus, onKept }) {
      Object.assign(this, { code, onDoc, onEvent, onStatus, onKept, kept: null, doc: null, seen: new Set(), relays: [], lastPush: 0 });
      this.start();
    }
    async start() {
      const hash = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)));
      this.key = await crypto.subtle.importKey('raw', await hash('key:' + this.code), 'AES-GCM', false, ['encrypt', 'decrypt']);
      const base = 'jasmine-jacaranda/' + [...(await hash('room:' + this.code))].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
      this.docTopic = base + '/doc'; this.evTopic = base + '/ev';
      if (this.stopped) return;
      this.relays = RELAYS.map(({ url, keeps }) => new Relay(url, [this.docTopic, this.evTopic], (t, d) => this.receive(t, d, keeps), (up) => {
        this.onStatus(this.connected());
        if (up) { this.push(); this.event({ t: 'hello', v: this.doc ? this.doc.v : 0 }); }
      }));
      this.beat = setInterval(() => this.relays.forEach((r) => r.ping()), 15000);
    }
    isKept() { return !!this.doc && this.kept === this.doc.tag; }
    connected() { return this.relays.some((r) => r.up); }
    async seal(obj) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      return join(iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key, enc.encode(JSON.stringify(obj)))));
    }
    async receive(topic, data, keeps) {
      let m;
      try { m = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, this.key, data.slice(12)))); } catch { return; }
      if (topic === this.docTopic) {
        if (this.newer(m)) { this.doc = m; this.onDoc(m); }
        else if (m.v < this.doc.v) this.pushSoon();
        // Relays echo our own message back, which proves that it arrived.
        if (keeps && m.tag === this.doc.tag && this.kept !== m.tag) { this.kept = m.tag; this.onKept(); }
        return;
      }
      if (this.seen.has(m.id)) return;
      this.seen.add(m.id);
      if (m.v !== undefined && this.doc && m.v < this.doc.v) this.pushSoon();
      this.onEvent(m);
    }
    newer(m) { return !this.doc || m.v > this.doc.v || (m.v === this.doc.v && m.tag > this.doc.tag); }
    set(doc) { this.doc = { ...doc, v: (this.doc ? this.doc.v : 0) + 1, tag: newCode() }; this.push(); return this.doc; }
    async push() {
      if (!this.doc || !this.key) return;
      this.lastPush = Date.now();
      const data = await this.seal(this.doc);
      this.relays.forEach((r) => r.send(this.docTopic, data, true));
    }
    pushSoon() { if (Date.now() - this.lastPush > 2000) this.push(); }
    async event(m) {
      if (!this.key) return;
      const full = { ...m, id: newCode() };
      this.seen.add(full.id);
      const data = await this.seal(full);
      this.relays.forEach((r) => r.send(this.evTopic, data, false));
    }
    wake() { this.relays.forEach((r) => r.restart()); }
    stop() { this.stopped = true; clearInterval(this.beat); this.relays.forEach((r) => r.stop()); }
  }
  root.Net = { Room, newCode };
})(window);

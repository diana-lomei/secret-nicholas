// Спільні функції: шифрування імені отримувача особистим кодом.
// Без коду з data.js не можна дізнатися, хто кому дарує.
(function (root) {
  const SALT = 'mykolai-2026';

  function hash(str, seed) {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }

  function keystream(code, n) {
    let a = parseInt(hash(code, 7).slice(0, 8), 16);
    const out = [];
    for (let i = 0; i < n; i++) {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      out.push(((t ^ (t >>> 14)) >>> 0) & 255);
    }
    return out;
  }

  const norm = c => String(c || '').trim().toUpperCase();
  const toB64 = bytes => btoa(String.fromCharCode(...bytes));
  const fromB64 = s => Array.from(atob(s), c => c.charCodeAt(0));

  function lock(code, text) {
    code = norm(code);
    const bytes = Array.from(new TextEncoder().encode(text));
    while (bytes.length < 48) bytes.push(32); // однакова довжина, щоб не видати ім'я
    const ks = keystream(code + SALT, bytes.length);
    return { id: hash(code + SALT, 1), data: toB64(bytes.map((b, i) => b ^ ks[i])) };
  }

  function unlock(code, entries) {
    code = norm(code);
    const id = hash(code + SALT, 1);
    const e = entries.find(x => x.id === id);
    if (!e) return null;
    const bytes = fromB64(e.data);
    const ks = keystream(code + SALT, bytes.length);
    return { giver: e.giver, receiver: new TextDecoder().decode(new Uint8Array(bytes.map((b, i) => b ^ ks[i]))).trim() };
  }

  function randomCode() {
    const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const buf = new Uint32Array(6);
    (root.crypto || require('crypto').webcrypto).getRandomValues(buf);
    return Array.from(buf, x => abc[x % abc.length]).join('');
  }

  function derangement(list) {
    let r;
    do {
      r = [...list];
      for (let i = r.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [r[i], r[j]] = [r[j], r[i]];
      }
    } while (r.some((x, i) => x === list[i]));
    return r;
  }

  // Нове жеребкування: повертає вміст для data.js і особисті коди
  function generate(people) {
    const receivers = derangement(people);
    const codes = {};
    const entries = people.map((giver, i) => {
      const code = randomCode();
      codes[giver] = code;
      return { giver, ...lock(code, receivers[i]) };
    });
    return { entries, codes };
  }

  root.Lock = { lock, unlock, generate, norm };
})(typeof window !== 'undefined' ? window : globalThis);

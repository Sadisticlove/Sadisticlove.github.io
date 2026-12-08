// 비밀번호 잠금: PBKDF2 + AES-GCM 암호화
window.Lock = (() => {
  const ITER = 600000, enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = buf => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); };
  const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function derive(password, salt, iter){
    const base = await crypto.subtle.importKey('raw', enc.encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2', salt:raw(salt), iterations:iter, hash:'SHA-256'}, base, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
  }
  async function seal(key, bytes){
    const iv = crypto.getRandomValues(new Uint8Array(12));
    return {iv:b64(iv), data:b64(await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, bytes))};
  }
  const open = (key, box) => crypto.subtle.decrypt({name:'AES-GCM', iv:raw(box.iv)}, key, raw(box.data));
  return {
    seal, open,
    sealJSON: (key, obj) => seal(key, enc.encode(JSON.stringify(obj))),
    openJSON: async (key, box) => JSON.parse(dec.decode(await open(key, box))),
    async create(password){
      const salt = b64(crypto.getRandomValues(new Uint8Array(16))), key = await derive(password, salt, ITER);
      return {key, lock:{salt, iter:ITER, check:await seal(key, enc.encode('SADI'))}};
    },
    async unlock(password, lock){
      const key = await derive(password, lock.salt, lock.iter);
      try { await open(key, lock.check); } catch { return null; }
      return key;
    }
  };
})();

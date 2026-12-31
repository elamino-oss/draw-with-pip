/* Everything that depends on where the app is hosted. This is the version for a plain web page.
   voice(v)  v.speak(text, { rate }) returns a promise, v.stop(), v.onState(callback). Without it, app.js uses the device's own voice.
   files(f)  f.save({ filename, data }) hands a Blob to the person. Resolves to false when they change their mind.
   cloud(c)  c.doc(id).set(object) and c.doc(id).delete() keep records; here that is a database on this device.
   docs(all) called with every stored record, first on load and again after each change. */
const Host = {
  connect(app) {
    app.files({ save: saveFile });
    app.voice(recordedVoice());
    openRecords(app);
  }
};

/* An iPad's Home Screen app has no downloads list, so it gets the share sheet (Save to Files). */
async function saveFile({ filename, data }) {
  const file = new File([data], filename, { type: data.type });
  if (navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return true; }
    catch (e) { if (e?.name === 'AbortError') return false; }      // anything else: try it as a download
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  return true;
}

/* Drawings live in IndexedDB, which has far more room than localStorage. app.js writes each new
   drawing to localStorage first and takes it out only when set() here says it is safely stored. */
async function openRecords(app) {
  const all = new Map(), tell = () => app.docs([...all].map(([id, d]) => ({ ...d, id })));
  let opened = null;
  const open = () => opened ||= new Promise((ok, no) => {
    const r = indexedDB.open('draw-with-pip', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('records');
    r.onsuccess = () => { r.result.onclose = () => opened = null; r.result.onversionchange = () => { r.result.close(); opened = null; }; ok(r.result); };
    r.onerror = () => no(r.error);
  });
  const once = async (mode, work) => {
    const db = await open();
    return new Promise((ok, no) => {
      const t = db.transaction('records', mode, { durability: 'strict' }), q = work(t.objectStore('records'));
      t.oncomplete = () => ok(q); t.onabort = t.onerror = () => no(t.error || q.error);
    });
  };
  const run = (mode, work) => once(mode, work).catch(() => { opened = null; return once(mode, work); });   // iPads can drop the connection in the background
  try {
    const q = await run('readonly', s => ({ keys: s.getAllKeys(), rows: s.getAll() }));
    q.keys.result.forEach((k, i) => all.set(k, q.rows.result[i]));
  } catch { return app.docs([]); }                                 // no database: drawings stay in localStorage
  app.cloud({ doc: id => ({
    async set(d) { const copy = structuredClone(d); await run('readwrite', s => s.put(copy, id)); all.set(id, copy); tell(); },
    async delete() { await run('readwrite', s => s.delete(id)); all.delete(id); tell(); }
  }) });
  tell();
  navigator.storage?.persist?.().catch(() => {});                  // ask the iPad not to clear them
}

/* Each spoken line is a recording in voice/, named after its text. */
const SPOKEN_AT = .85;                                             // the speed they were recorded at
const OPENERS = ['Now color it in, any way you like.', 'Now color it in! Your lines stay on top, so be as messy as you like.'];
function recordedVoice() {
  const player = new Audio(); player.preload = 'auto';
  let state = () => {}, quit = null;
  addEventListener('click', () => {                                // iPads allow sound only after a tap
    if (quit) return;
    player.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; player.play().catch(() => {});
  }, { once: true, capture: true });
  const fileFor = async t => 'voice/' + [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].slice(0, 6).map(b => b.toString(16).padStart(2, '0')).join('') + '.mp3';
  const play = (src, rate) => new Promise((ok, no) => {
    player.onended = ok; player.onerror = () => no({ code: 'missing' }); player.onplaying = () => state({ state: 'speaking' });
    player.src = src; player.defaultPlaybackRate = player.playbackRate = rate / SPOKEN_AT;
    player.play().catch(no);
  });
  const stop = () => { const q = quit; quit = null; player.onended = player.onerror = player.onplaying = null; player.pause(); q?.({ code: 'replaced' }); };
  return {
    stop, onState: f => state = f,
    speak(text, { rate = .85 } = {}) {
      stop();
      text = text.trim();
      const first = OPENERS.find(o => text.startsWith(o + ' ')), parts = first ? [first, text.slice(first.length + 1)] : [text];
      return new Promise((ok, no) => {
        const mine = quit = no;
        (async () => {
          for (const p of parts) { const f = await fileFor(p); if (quit !== mine) return; await play(f, rate); if (quit !== mine) return; }
          quit = null; ok();
        })().catch(e => { if (quit === mine) { quit = null; no(e); } });
      });
    }
  };
}

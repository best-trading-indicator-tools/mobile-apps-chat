// Browser snippet, not a Node script. Fallback for scripts/weekly-youtube.mts when YouTube
// refuses caption downloads from the owner's computer (HTTP 429, the player's own captions
// included; it lasted more than four hours on 23 November 2026). The transcript panel of the
// watch page still opens in his signed-in browser, so this reads that panel, as a viewer would.
//
// Use, with one tab of his browser:
//   1. node --import tsx scripts/weekly-youtube.mts --list        -> the videos to read ("pending")
//   2. for each video id: navigate the tab to https://www.youtube.com/watch?v=<id>, then run this
//      file followed by `await sauceTranscripts.readHere()`. It returns
//      "<id>|<lines>|<characters>|<seconds>", or "<id>|no transcript button" / "<id>|too long|<seconds>".
//      Navigate between videos: reading many videos inside one page (frames) froze the tab.
//   3. on any youtube.com page: run this file, then `await sauceTranscripts.save()`; it downloads
//      sauce-youtube-transcripts.json ({ "<id>": ["panel line", ...] }) to the Downloads folder.
//   4. node --import tsx scripts/weekly-youtube.mts --transcripts=<that file>
//   5. `await sauceTranscripts.clear()`, delete the downloaded file, close the tab.
// The video is muted and paused. No cookie or token is read; nothing leaves the browser except
// the file saved in step 3. Videos over 110 minutes are skipped: their captions would exceed the
// handoff's text limit anyway.
window.sauceTranscripts = (() => {
  const wait = ms => new Promise(done => setTimeout(done, ms));
  const store = () => new Promise((ok, fail) => {
    const open = indexedDB.open('sauce-transcripts', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('lines');
    open.onsuccess = () => ok(open.result); open.onerror = () => fail(open.error);
  });
  const request = (db, mode, action) => new Promise((ok, fail) => {
    const tx = db.transaction('lines', mode), result = action(tx.objectStore('lines'));
    tx.oncomplete = () => ok(result?.result); tx.onerror = () => fail(tx.error);
  });

  async function readHere() {
    let player;
    for (let i = 0; i < 40; i++) { player = document.querySelector('#movie_player'); if (player?.getPlayerResponse?.()?.videoDetails) break; await wait(500); }
    const details = player.getPlayerResponse().videoDetails;
    try { player.mute(); player.pauseVideo(); } catch {}
    if (Number(details.lengthSeconds) > 6600) return `${details.videoId}|too long|${details.lengthSeconds}`;
    let button;
    for (let i = 0; i < 24 && !button; i++) {
      document.querySelector('#description-inline-expander #expand')?.click();
      button = document.querySelector('ytd-video-description-transcript-section-renderer button');
      if (!button) await wait(500);
    }
    if (!button) return `${details.videoId}|no transcript button`;
    button.click();
    let rows = [], count = -1;
    for (let i = 0; i < 40; i++) { await wait(700); rows = [...document.querySelectorAll('transcript-segment-view-model')]; if (rows.length && rows.length === count) break; count = rows.length; }
    const lines = rows.map(row => (row.querySelector('span.ytAttributedStringHost')?.textContent || '').trim()).filter(Boolean);
    if (lines.length) { const db = await store(); await request(db, 'readwrite', s => s.put(lines, details.videoId)); db.close(); }
    return `${details.videoId}|${lines.length}|${lines.join(' ').length}|${details.lengthSeconds}`;
  }

  async function save() {
    const db = await store(), all = {};
    const keys = await request(db, 'readonly', s => s.getAllKeys());
    for (const key of keys) all[key] = await request(db, 'readonly', s => s.get(key));
    db.close();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(all)], { type: 'application/json' }));
    link.download = 'sauce-youtube-transcripts.json';
    document.body.appendChild(link); link.click(); link.remove();
    return `${keys.length} videos`;
  }
  const clear = () => new Promise(done => { const gone = indexedDB.deleteDatabase('sauce-transcripts'); gone.onsuccess = gone.onerror = gone.onblocked = () => done('cleared'); });
  return { readHere, save, clear };
})();

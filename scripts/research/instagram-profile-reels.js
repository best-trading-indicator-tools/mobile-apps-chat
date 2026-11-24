// Browser snippet, not a Node script. Instagram shows a profile's latest reels only to a
// signed-in viewer, so scripts/weekly-instagram.mts gets them from the owner's browser.
//
// Use, with one tab of his browser:
//   1. node --import tsx scripts/weekly-instagram.mts --list   -> the profile pages to open
//   2. for each account: navigate the tab to https://www.instagram.com/<account>/reels/, then run
//      this file followed by `await sauceReels.readHere()`. It returns
//      {"account":"<account>","codes":["<short code>", ...]}: the reels of the grid, newest first
//      (pinned reels come first; the collector drops old ones by date).
//   3. write one JSON file { "<account>": ["<short code>", ...], ... } and run
//      node --import tsx scripts/weekly-instagram.mts --reels=<that file>
// It only reads the links shown in the grid: no cookie or token is read, nothing is clicked and
// nothing leaves the browser.
window.sauceReels = (() => {
  const wait = ms => new Promise(done => setTimeout(done, ms));
  async function readHere(limit = 12) {
    const account = location.pathname.split('/').filter(Boolean)[0];
    if (!account || !/^[A-Za-z0-9._]{1,30}$/.test(account)) return { account: null, codes: [], error: 'not a profile page' };
    const codes = [];
    for (let i = 0; i < 20 && codes.length < limit; i++) {
      for (const a of document.querySelectorAll('main a[href*="/reel/"]')) {
        const match = /\/reel\/([\w-]+)/.exec(a.getAttribute('href') || '');
        if (match && !codes.includes(match[1])) codes.push(match[1]);
      }
      if (codes.length < limit) await wait(500);
    }
    return { account, codes: codes.slice(0, limit) };
  }
  return { readHere };
})();

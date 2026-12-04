// Page helper for the weekly AI visibility round (docs/ai-visibility.md, section 4).
// It reads an assistant's page: is the answer finished, does it name or link GimmeTheSauce, which sites it cites.
// It never clicks a link, never sends anything and never reads anything but the page in front of it.
//
// How to use it (Claude in Chrome, javascript_tool): run this whole file once in each assistant's tab.
// sessionStorage keeps it for that tab, so every later call is one short line:
//   eval(sessionStorage.__aiv).state()
// If a call answers that __aiv is undefined (new tab, storage cleared), run this file again.
// It lives under docs/ so that fixing it after an assistant changes its page is a docs-only push (no deploy).
//
//   state()        "length|busy|error"  Run twice, 8 to 10 s apart: the answer is finished when busy is 0
//                  and length did not change, and length grew well beyond the prompt.
//   goPrivate()    Gemini: turns on temporary chat. Grok: switches to a private chat. Elsewhere: does nothing.
//   ready()        Throws if the page is not in its private mode (or Grok is not on Auto); else focuses the composer.
//   answer(TAIL)   TAIL = the last 20 characters of the prompt, exactly. Returns JSON:
//                  found, ansLen, busy, named, linked, searched, err, used (the "Used ..." lines an assistant
//                  shows when it called a connector of the account, e.g. "Used GimmeTheSauce": such an answer
//                  is recorded with "connector"), heads (bold and heading texts, for the names an answer
//                  recommends) and snippet (start of the answer, to read, never to store).
//   sources()      "L1 " or "L0 " (a link to gimmethesauce.com exists or not), then {"host": count}, then
//                  CHIPS [...] on Gemini (its sources are chips: a chip that is a hostname counts as a source).
//   openSources()  Grok: opens the "N sources" list under the answer. Run sources() after it, then press Escape.
//   links()        Perplexity: opens the "Links" tab. Run sources() after it.
/* eslint-disable @typescript-eslint/no-unused-expressions -- the last line is the value javascript_tool returns */
sessionStorage.__aiv = '(' + (function () {
  var ERR = /something went wrong|try again later|rate limit|too many requests|sign in to continue/i;
  // Links that belong to the assistant's own page, not to a source.
  var OWN = /(^|\.)(chatgpt\.com|openai\.com|claude\.ai|anthropic\.com|gemini\.google\.com|accounts\.google\.com|support\.google\.com|policies\.google\.com|grok\.com|x\.ai|perplexity\.ai|onetrust\.com|cookiepedia\.co\.uk)$/;
  var SAUCE = /gimme\s*the\s*sauce/i;
  return {
    main: function () { return document.querySelector('main') || document.body; },
    busy: function () {
      return [].slice.call(document.querySelectorAll('[data-testid="stop-button"],button[aria-label*="Stop" i],[data-is-streaming="true"]'))
        .filter(function (b) { return !/account/i.test(b.getAttribute('aria-label') || ''); }).length;
    },
    state: function () {
      var t = this.main().innerText;
      return t.length + '|' + this.busy() + '|' + ERR.test(t);
    },
    goPrivate: function () {
      var host = location.host, b = null;
      if (/gemini/.test(host)) b = document.querySelector('button[aria-label="Turn on temporary chat"]');
      else if (/grok/.test(host)) b = [].slice.call(document.querySelectorAll('button')).find(function (x) { return /Switch to Private Chat/i.test(x.getAttribute('aria-label') || ''); });
      if (b) b.click();
      return 'clicked ' + !!b;
    },
    ready: function () {
      var host = location.host, t = document.body.innerText;
      if (/chatgpt/.test(host) && !/ignore memory/i.test(t)) throw new Error('not-temporary');
      if (/claude/.test(host) && !/incognito/i.test(t)) throw new Error('not-incognito');
      if (/gemini/.test(host) && !document.querySelector('button[aria-label="Turn off temporary chat"]')) throw new Error('not-temporary');
      if (/grok/.test(host)) {
        if (!/won.t appear in your history/i.test(t)) throw new Error('not-private');
        if (!document.querySelector('button[aria-label="Model: Auto"]')) throw new Error('not-auto');
      }
      var e = document.querySelector('.ql-editor') || document.querySelector('[contenteditable="true"]') || document.querySelector('textarea');
      e.focus();
      return 'ok';
    },
    answer: function (TAIL, n) {
      n = n || 330;
      var m = this.main(), t = m.innerText, i = t.lastIndexOf(TAIL), a = i >= 0 ? t.slice(i + TAIL.length) : t;
      var seen = {}, heads = [];
      [].slice.call(m.querySelectorAll('h2,h3,h4,strong,b,th')).forEach(function (el) {
        var s = el.innerText.trim().replace(/\s+/g, ' ').slice(0, 40);
        if (!s || seen[s]) return;
        if (/^(\d+\.?|You said:?.*|ChatGPT said:?|Claude responded:.*|You|Grok|Tool|Best for|Format|Latest response)$/i.test(s)) return;
        if (/cookie|consent|privacy pref/i.test(s)) return;
        seen[s] = 1; heads.push(s);
      });
      // On claude.ai the answer text sits in .standard-markdown blocks; the page text around them holds the search steps.
      var blocks = [].slice.call(document.querySelectorAll('.standard-markdown'));
      var claude = location.host === 'claude.ai' && blocks.length > 0;
      var body = claude ? blocks.map(function (e) { return e.innerText; }).join(' ') : a;
      var last = claude ? blocks[blocks.length - 1].innerText : a;
      return JSON.stringify({
        found: i >= 0, ansLen: a.length, busy: this.busy(),
        named: SAUCE.test(body), linked: !!document.body.querySelector('a[href*="gimmethesauce.com"]'),
        searched: /Searched the web|Searching the web|\d+\s+sources/i.test(t), err: ERR.test(t),
        used: (t.match(/\bUsed [^\n]{2,80}/g) || []).slice(0, 4),
        heads: heads.slice(0, 14), snippet: last.trim().replace(/\s+/g, ' ').slice(0, n)
      });
    },
    sources: function () {
      var hosts = {};
      [].slice.call(document.body.querySelectorAll('a[href^="http"]')).forEach(function (a) {
        try {
          var h = new URL(a.href).hostname.replace(/^www\./, '');
          if (OWN.test(h)) return;
          hosts[h] = (hosts[h] || 0) + 1;
        } catch { /* not a URL */ }
      });
      var seen = {}, chips = [];
      [].slice.call(document.querySelectorAll('source-inline-chip')).forEach(function (el) {
        var s = el.innerText.trim().replace(/\s+/g, ' ').replace(/\s*\+\s*\d+$/, '');
        if (s && !seen[s]) { seen[s] = 1; chips.push(s); }
      });
      return (document.body.querySelector('a[href*="gimmethesauce.com"]') ? 'L1 ' : 'L0 ') + JSON.stringify(hosts) + (chips.length ? ' CHIPS ' + JSON.stringify(chips) : '');
    },
    openSources: function () {
      var b = [].slice.call(document.querySelectorAll('button')).find(function (x) { return /^\s*\d+\s+sources/i.test(x.innerText); });
      if (b) b.click();
      return 'sources ' + (b ? b.innerText.trim() : 'none');
    },
    links: function () {
      var b = [].slice.call(document.querySelectorAll('button,a,[role=tab]')).find(function (x) { return /^Links$/i.test(x.innerText.trim()); });
      if (b) b.click();
      return 'links ' + !!b;
    }
  };
}).toString() + ')()';
'stored ' + sessionStorage.__aiv.length + ' ' + eval(sessionStorage.__aiv).state();

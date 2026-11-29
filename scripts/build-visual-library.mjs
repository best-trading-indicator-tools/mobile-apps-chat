import { readFileSync, writeFileSync } from 'node:fs';
const notes = ['marketing-knowledge', 'product-design-knowledge'].flatMap(name => JSON.parse(readFileSync(`content/research/${name}.json`, 'utf8'))).filter(note => note.visuals.length);
const visuals = notes.flatMap(note => note.visuals.map(visual => ({ ...visual, note })));
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const options = (field, label) => `<label>${label}<select id="${field}" name="${field}"><option value="">All</option>${[...new Set(visuals.map(v => v[field]).filter(Boolean))].sort().map(v => `<option value="${escape(v)}">${escape(v)}</option>`).join('')}</select></label>`;
const cards = visuals.map(v => {
  const source = v.sourceUrl || v.note.url;
  const time = v.timestampSeconds === undefined ? '' : ` · ${Math.floor(v.timestampSeconds / 60)}:${String(v.timestampSeconds % 60).padStart(2, '0')}`;
  const keywords = [v.title, ...v.topics, ...(v.metrics || []), v.publisher, v.speaker, v.decision, v.caption].join(' ');
  return `<article id="${escape(v.id)}" data-search="${escape(keywords)}" data-publisher="${escape(v.publisher)}" data-stage="${escape(v.stage)}" data-kind="${escape(v.kind)}" data-basis="${escape(v.basis)}">
<a class="image" href="${escape(v.url)}"><img loading="lazy" src="${escape(new URL(v.url).pathname)}" alt="${escape(v.title)}"></a>
<div class="body"><p class="eyebrow">${escape(v.publisher)} · ${escape(v.stage)} · ${escape(v.kind)}</p><h2>${escape(v.title)}</h2><p>${escape(v.caption)}</p><p class="tags">${escape(v.topics.join(' · '))}</p><p class="credit">${escape(v.credit || `${v.speaker || v.note.author} · ${v.note.publishedAt || 'Date not established'}`)} · ${escape(v.basis)}</p><div class="links"><a href="${escape(source)}" target="_blank" rel="noopener noreferrer">Original source${time}</a><a href="${escape(v.url)}" download>Save image</a></div><details><summary>Context and limitations</summary><p>${escape(v.note.coverage)}</p><p>${escape(v.note.limits)}</p></details></div></article>`;
}).join('\n');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Founder visual library · Sauce</title><meta name="description" content="Search attributed app and SaaS charts, diagrams and examples by topic, publisher and funnel stage."><style>
:root{color-scheme:dark;font-family:Inter,ui-sans-serif,system-ui,sans-serif;background:#101313;color:#edf3ef}*{box-sizing:border-box}body{margin:0}header,main{max-width:1400px;margin:auto;padding:28px}header{padding-bottom:12px}a{color:#baf59b;text-underline-offset:4px}h1{font-size:clamp(28px,5vw,48px);letter-spacing:-1.5px;margin:14px 0}header p{max-width:850px;line-height:1.6;color:#bac6be}form{display:grid;grid-template-columns:2fr repeat(4,1fr);gap:12px;margin:24px 0}label{font-size:13px;color:#b8c6bb;display:grid;gap:8px}input,select,button{font:inherit;color:#f1f6f2;background:#1b211e;border:1px solid #455047;border-radius:8px;padding:12px;width:100%;min-width:0}input:focus,select:focus,button:focus{outline:2px solid #c1f994;outline-offset:3px}button{cursor:pointer;width:auto}button:hover{background:#2b352d}.status{display:flex;align-items:center;justify-content:space-between;gap:12px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}article{background:#1a201c;border:1px solid #354239;border-radius:16px;overflow:hidden}article[hidden]{display:none}.image{display:flex;background:#f6f6f2;height:340px;padding:8px}.image img{width:100%;height:100%;object-fit:contain}.body{padding:22px}h2{font-size:23px;line-height:1.25;margin:8px 0 14px}.body p{line-height:1.6;font-size:15px}.eyebrow{color:#baf59b;font-size:12px!important}.tags,.credit{color:#a6b4ab;font-size:12px!important}.links{display:flex;gap:22px;margin:18px 0}details{border-top:1px solid #354239;padding-top:14px;color:#b9c6bd;font-size:13px}summary{cursor:pointer}#empty{padding:60px;text-align:center;color:#b9c6bd}footer{padding:36px 28px;color:#a6b4ab;text-align:center}@media(max-width:900px){form{grid-template-columns:repeat(2,1fr)}form label:first-child{grid-column:1/-1}}@media(max-width:640px){header,main{padding:18px}.grid{grid-template-columns:1fr}.image{height:260px}.body{padding:18px}}
</style></head><body><header><a href="https://gimmethesauce.com">← Sauce</a><h1>Founder visual library</h1><p>Source charts, diagrams and product examples for app and SaaS decisions. Search by app, topic, speaker or metric, then narrow by publisher, funnel stage or evidence. Presenter panels are removed. Every visual keeps its attribution and limitations.</p><form id="filters"><label>App, topic or metric<input id="query" name="query" type="search" placeholder="Try Photoroom, streaks, trial conversion…" autocomplete="off"></label>${options('publisher','Publisher')}${options('stage','Funnel stage')}${options('kind','Visual format')}${options('basis','Evidence basis')}</form><div class="status"><p id="count" role="status" aria-live="polite">${visuals.length} visuals</p><button id="reset" type="button">Clear filters</button></div></header><main><div class="grid">${cards}</div><p id="empty" hidden>No matching visuals. Try fewer keywords or clear a filter.</p></main><footer>Original sources remain credited to their authors and publishers. <a href="catalog.json">Download the source catalog</a></footer><script>
const form=document.getElementById('filters'),cards=[...document.querySelectorAll('article')],names=['query','publisher','stage','kind','basis'];
const normalize=value=>value.normalize('NFKD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();
const index=cards.map(card=>({card,text:normalize(card.dataset.search)}));
const initial=new URLSearchParams(location.search);for(const name of names)if(initial.has(name))document.getElementById(name).value=initial.get(name);
function filter(){const values=Object.fromEntries(names.map(name=>[name,document.getElementById(name).value]));const terms=normalize(values.query).split(/\\s+/).filter(Boolean);let count=0;for(const row of index){const show=terms.every(term=>row.text.includes(term))&&names.slice(1).every(name=>!values[name]||row.card.dataset[name]===values[name]);row.card.hidden=!show;if(show)count++;}document.getElementById('count').textContent=count+' of ${visuals.length} visuals';document.getElementById('empty').hidden=count>0;const params=new URLSearchParams(Object.entries(values).filter(([,value])=>value));history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash);}
form.addEventListener('input',filter);form.addEventListener('change',filter);form.addEventListener('submit',event=>event.preventDefault());document.getElementById('reset').addEventListener('click',()=>{form.reset();filter();});filter();
</script></body></html>\n`;
const reviewedAt = notes.map(note => note.checkedAt).sort().at(-1);

/** Pixel size of a saved WebP, PNG or JPEG (some .jpg files are PNG inside), read from its header, so pages can skip figures too wide or tall to read. */
function imageSize(path) {
  const b = readFileSync(path);
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = b.toString('ascii', 12, 16);
    if (chunk === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (chunk === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (chunk === 'VP8L') { const bits = b.readUInt32LE(21); return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1]; }
  }
  if (b.toString('ascii', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i < b.length - 9;) {
      if (b[i] !== 0xff) { i++; continue; }
      const marker = b[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  throw new Error(`Unreadable image size: ${path}`);
}
const sizes = Object.fromEntries([...new Set(visuals.map(v => new URL(v.url).pathname))].sort().map(path => [path, imageSize('public' + path)]));
const outputs = { 'public/research/founder-visuals/catalog.json': JSON.stringify({ reviewedAt, count: visuals.length, notes }, null, 2) + '\n', 'public/research/founder-visuals/index.html': html, 'src/data/research-visual-sizes.json': JSON.stringify(sizes) + '\n' };
for (const [path, content] of Object.entries(outputs)) {
  if (process.argv.includes('--check')) { if (readFileSync(path, 'utf8') !== content) throw new Error(`Stale visual library: ${path}. Run npm run visuals:build.`); }
  else writeFileSync(path, content);
}
console.log(`Visual library: ${visuals.length} attributed visuals.`);

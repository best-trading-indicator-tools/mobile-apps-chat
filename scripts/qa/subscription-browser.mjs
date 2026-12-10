import assert from 'node:assert/strict';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { createCompanion } from '../../public/downloads/sauce-connect.mjs';

const host = 'jesse-venticinque';
const rahul = 'rahul-vohra';
const clip = fileURLToPath(new URL('../../tests/fixtures/subscription-review.mp4', import.meta.url));
const origin = process.env.SAUCE_QA_ORIGIN || 'https://gimmethesauce.com';
const agent = {provider:'openai',model:'Codex',capabilities:{images:true,web:false}};
const port = 48766;
const endpoint = 'http://127.0.0.1:' + port;
const threadId = 'subscription-browser-qa';
const product = {id:'subscription-qa',name:'Workout tracker QA',listings:[],updatedAt:'2026-11-08T00:00:00Z'};
const userAgent = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.5 Safari/605.1.15';

export async function subscriptionSession(browser, viewport, options) {
  const context = await browser.newContext({viewport,userAgent,serviceWorkers:'block'});
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  let server, grant, hold, started, answer = 'Synthetic reviewed reply.';
  const prepared = [], generations = [], free = [], unexpected = [];
  async function start() {
    server = createCompanion({origin,port,desktop:true,restoredGrant:grant,inspect:async()=>({...agent}),
      onGrantChange(value) { grant = value; }, approvePair:async()=>true,
      async reply(_agent, prompt, signal, {images}) {
        generations.push({prompt,images});
        if (hold) {
          hold = false;
          started();
          await new Promise((_,reject) => {
            signal.throwIfAborted();
            signal.addEventListener('abort',()=>reject(signal.reason),{once:true});
          });
        }
        return answer;
      }});
    const ready = once(server,'listening');
    server.listen(port,'127.0.0.1');
    await ready;
  }
  async function stop() {
    if (!server) return;
    server.stopAgent();
    const stopped = once(server,'close');
    server.close(); server.closeAllConnections();
    await stopped; server = undefined;
  }
  await start();
  // WebKit on Linux blocks mixed content before Playwright can route it.
  // Use an HTTPS loopback URL in that browser only. The runner still calls the
  // real HTTP server below, and no pairing data travels to the production site.
  const secureLoopback = endpoint.replace('http:', 'https:');
  if (browser.browserType().name() === 'webkit') {
    await context.addInitScript(({ endpoint, secureLoopback }) => {
      const browserFetch = window.fetch.bind(window);
      window.fetch = (input, init) => {
        if (typeof input === 'string' && input.startsWith(endpoint + '/')) {
          return browserFetch(secureLoopback + input.slice(endpoint.length), init);
        }
        return browserFetch(input, init);
      };
    }, { endpoint, secureLoopback });
  }
  if (options.product) {
    await context.addInitScript(({product,host,threadId}) => {
      const key = 'sauce.history.v1.' + host + '.' + threadId;
      if (localStorage.getItem(key)) return;
      localStorage.setItem('sauce.app.v1.' + product.id, JSON.stringify(product));
      localStorage.setItem(key, JSON.stringify({id:threadId,slug:host,title:'Subscription QA',renamed:true,
        createdAt:Date.now(),updatedAt:Date.now(),mode:'normal',messages:[],mentorSlugs:[],draft:'',appProfileId:product.id}));
    }, {product,host:options.host || host,threadId});
  }
  await context.route('**/*',async route => {
    const req = route.request(), url = new URL(req.url()), path = url.pathname;
    if (url.origin === endpoint || url.origin === secureLoopback) {
      // Relay the browser request to the real connector. This avoids CI-specific
      // private-network permission prompts while retaining HTTP, CORS and auth.
      try {
        const headers = await req.allHeaders();
        const response = await fetch(endpoint + path,{method:req.method(),headers:{origin,'content-type':'application/json',
          ...(headers.authorization ? {authorization:headers.authorization}: {})},body:req.postData() ?? undefined});
        return await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
      } catch { return route.abort('connectionrefused').catch(()=>{}); }
    }
    if (url.origin !== origin) return route.abort();
    if (path === '/api/chat') {
      const body = req.postDataJSON();
      if (!body.free || (await req.allHeaders()).authorization) unexpected.push('billable chat');
      free.push(body);
      return route.fulfill({contentType:'application/x-ndjson',body:JSON.stringify({type:'delta',text:'Included reply ' + free.length + '.'})+'\n'+JSON.stringify({type:'done'})+'\n'});
    }
    if (path === '/api/chat/device') {
      const body=req.postDataJSON(), last=body.messages.findLast(m=>m.role==='user');
      assert.equal((await req.allHeaders()).authorization,undefined);
      assert.ok(!grant || !req.postData().includes(grant.token));
      prepared.push(body);
      return route.fulfill({json:{prompt:JSON.stringify(body.messages.map(m=>({role:m.role,content:m.content}))),
        question:last.content, images:[...(last.images||[]), ...(last.video?.frames||[])]}});
    }
    // Mac-app cases run as if a notarized release exists; the app buttons are hidden without one.
    if (path === '/api/connect/mac') return route.fulfill({json:{available:true,version:'1.0.0'}});
    if (path === '/api/chat/title') return route.fulfill({json:{title:'Subscription QA'}});
    if (path.startsWith('/api/') || !['GET','HEAD'].includes(req.method())) return route.fulfill({json:{}});
    return route.continue();
  });
  const composer=page.getByRole('textbox',{name:'Your message',exact:true});
  const button=(name)=>page.getByRole('button',{name,exact:true});
  async function chat(slug=host) {
    await page.goto(origin+'/chat/'+slug+(options.product?'?chat='+threadId:''));
    await composer.waitFor();
    if (!await page.evaluate(() => localStorage.getItem('sauce.welcome.v1') === 'done')) {
      await button('Skip for now').click();
    }
    await page.waitForURL(url => !!url.searchParams.get('chat'));
  }
  async function pair() {
    await button('Pair this browser').click();
    await page.waitForFunction(()=>!!localStorage.getItem('sauce.mac.v1'));
    assert.deepEqual(await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('sauce.credentials.v1')||'{}').keys||{})),[]);
  }
  async function openConnect() {
    await page.goto(origin+'/connect#computer');
    await page.getByRole('heading',{name:'Pair your computer'}).waitFor();
  }
  async function send(prompt,reply) {
    await composer.fill(prompt); await button('Send').click();
    if (reply) await page.locator('[data-chat-message]').getByText(reply,{exact:true}).waitFor();
  }
  return {page,composer,button,chat,pair,openConnect,send,start,stop,prepared,generations,free,
    grant:()=>grant, setAnswer(text){answer=text;},
    holdNext(){hold=true;return new Promise(resolve=>{started=resolve;});},
    async close(){await context.close();await stop();assert.deepEqual(unexpected,[]);}};
}

export function subscriptionCases(scenario) {
  scenario('subscription 6 - clean Mac pairing, Jesse reply and reload with no key',async s=>{
    await s.page.goto(origin);
    // The welcome tour never opens by itself over the homepage hero (Dave, 27 November 2026).
    await s.page.getByRole('link',{name:/Use Sauce in your AI/}).waitFor();
    assert.equal(await s.button('Skip for now').count(),0,'The welcome tour must not open over the homepage');
    // The site never links an unnotarized Mac preview.
    assert.equal(await s.page.locator('a[href*="file=preview"]').count(),0);
    await s.page.getByRole('link',{name:/Use Sauce in your AI/}).click();
    await s.pair(); await s.chat();
    s.setAnswer('Ask what brought them back.');
    await s.send('Fourteen of forty returned. What should we ask?', 'Ask what brought them back.');
    const url=s.page.url(); await s.page.reload(); await s.composer.waitFor();
    s.setAnswer('35% of the original forty returned.');
    await s.send('What percent of my original cohort returned?', '35% of the original forty returned.');
    assert.equal(s.page.url(),url); assert.equal(s.prepared.length,2); assert.equal(s.generations.length,4);
    assert.ok(s.prepared[1].messages.some(m=>m.content.includes('Fourteen of forty')));
    assert.equal(s.free.length,0);
  },{subscription:true});

  // Every reply runs on the visitor's own AI (Dave, 29 November 2026): a keyless send opens pairing,
  // keeps the draft, and nothing is answered on a Sauce key.
  scenario('subscription 7 - a keyless send opens pairing and keeps the draft through reload',async s=>{
    await s.chat(); const url=s.page.url();
    const draft='Jesse, which retention event should we measure next?';
    await s.composer.fill(draft); await s.button('Send').click();
    // A keyless send shows the no-AI panel first; its main button opens the connection dialog.
    await s.page.getByRole('heading',{name:/Connect your AI/}).waitFor();
    await s.button('Connect my AI').click();
    await s.page.getByRole('dialog').waitFor(); await s.pair();
    assert.equal(await s.page.getByRole('heading',{name:/Connect your AI/}).count(),0);
    await s.page.getByRole('dialog').waitFor({state:'hidden'});
    assert.equal(s.page.url(),url); assert.equal(await s.composer.inputValue(),draft);
    await s.page.reload(); await s.button('Product Workout tracker QA').waitFor();
    await s.button('Team 1 mentor').waitFor();
    assert.equal(await s.composer.inputValue(),draft); assert.equal(s.prepared.length,0);
    assert.equal(await s.page.locator('[data-chat-message]').count(),0);
    s.setAnswer('Measure completed workouts.');
    await s.send(draft,'Measure completed workouts.');
    assert.equal(s.free.length,0); assert.equal(s.prepared.length,1);
    const body=s.prepared[0], last=body.messages.findLast(m=>m.role==='user');
    assert.deepEqual(body.participants,[host]);assert.equal(last.appContext.id,product.id);
    assert.equal(await s.page.locator('[data-chat-message]').count(),2);
  },{subscription:true,product:true});

  scenario('subscription 8 - closing the connector mid-Rahul and retrying the same turn',async s=>{
    await s.openConnect(); await s.pair(); await s.chat(rahul);
    const prompt='Rahul, how should we survey users who logged two workouts?';
    const started=s.holdNext();
    await s.send(prompt); await started; await s.stop();
    await s.button('Try again').waitFor();
    await s.start(); s.setAnswer('Survey the users who repeated the workout.');
    await s.button('Try again').click();
    await s.page.getByText('Survey the users who repeated the workout.',{exact:true}).waitFor();
    assert.equal(s.prepared.length,2);
    for (const body of s.prepared) {
      assert.equal(body.slug,rahul);
      const last = body.messages.findLast(m=>m.role==='user');
      assert.equal(last.content,prompt + '\n[App discussed in this turn: ' + product.name + ']');
      assert.equal(last.appContext.id,product.id);
    }
    assert.equal(await s.page.locator('[data-chat-message]').count(),2);assert.equal(s.free.length,0);
  },{subscription:true,product:true,host:rahul});

  scenario('subscription 9 - closed app leaves revocation pending until the old grant is rejected',async s=>{
    await s.openConnect();await s.pair();const old=s.grant().token;
    await s.stop();await s.button('Disconnect computer').click();
    await s.page.getByText(/Open Sauce Connect on this computer, then retry/).waitFor();
    await s.page.reload();await s.button('Retry disconnect').waitFor();
    assert.equal(await s.page.evaluate(()=>localStorage.getItem('sauce.mac.v1')),null);
    await s.start(); await s.button('Retry disconnect').click();
    await s.button('Pair this browser').waitFor();assert.equal(s.grant(),null);
    const probe=await fetch(endpoint+'/reply',{method:'POST',headers:{origin,authorization:'Bearer '+old,'content-type':'application/json'},body:'{}'});
    assert.equal(probe.status,401);
    await s.page.reload();await s.button('Pair this browser').waitFor();
    assert.equal(await s.page.evaluate(()=>localStorage.getItem('sauce.mac-disconnect.v1')),null);
  },{subscription:true});

  scenario('subscription 10 - six-second video sends real frames to both Codex fixture passes',async s=>{
    await s.openConnect();await s.pair();await s.chat();
    await s.page.locator('input[type=file]').first().setInputFiles(clip);
    await s.page.getByRole('button',{name:'Remove video subscription-review.mp4',exact:true}).waitFor();
    const prompt='Read the three on-screen labels in chronological order.';
    s.setAnswer('The sampled frames arrived.');
    await s.send(prompt,'The sampled frames arrived.');
    assert.equal(s.prepared.length,1);assert.equal(s.generations.length,2);assert.equal(s.free.length,0);
    const video=s.prepared[0].messages.findLast(m=>m.role==='user').video;
    assert.equal(video.name,'subscription-review.mp4');assert.ok(Math.abs(video.duration-6)<0.1);
    assert.ok(video.times.some(t=>t<2)&&video.times.some(t=>t>=2&&t<4)&&video.times.some(t=>t>=4));
    assert.deepEqual(s.generations[0].images,s.generations[1].images);
    assert.ok(new Set(s.generations[0].images.map(i=>i.data)).size>=3);
    assert.ok(s.generations.every(g=>!/KITE 47|PLUM 82|CEDAR 19/.test(g.prompt)));
  },{subscription:true});
}

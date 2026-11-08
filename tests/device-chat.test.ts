import assert from 'node:assert/strict';
import test from 'node:test';
import { POST as prepare } from '../src/app/api/chat/device/route';
import { runMentorRound } from '../src/lib/mentor-round';
import type { HistoryMessage } from '../src/lib/chat-history';

for (const delivery of ['text','voice'] as const) {
  test('the normal mentor ' + delivery + ' route uses the paired computer, retaining mentor research and isolating its session token', async () => {
    const token = 'b'.repeat(64), device = { provider:'openai' as const, model:'Codex', token };
    const routes: string[] = [];
    const request: typeof fetch = async (url, init) => {
      routes.push(String(url));
      if (url === '/api/chat/device') {
        assert.equal(new Headers(init?.headers).has('authorization'),false);
        assert.ok(!String(init?.body).includes(token));
        return prepare(new Request('https://gimmethesauce.com/api/chat/device',init));
      }
      assert.equal(url,'http://127.0.0.1:48765/reply');
      assert.equal(new Headers(init?.headers).get('authorization'),'Bearer ' + token);
      const { prompt, question } = JSON.parse(String(init?.body));
      assert.match(prompt,/Marc Louvion/i); assert.match(prompt,/sourceNotes/); assert.match(question,/first customer/);
      return Response.json({text: delivery === 'voice' ? 'Talk to one customer.<display>Interview notes</display>' : 'Talk to one customer.'});
    };
    const replies: HistoryMessage[] = [];
    await runMentorRound({history:[{role:'user',content:'How do I find my first customer?'}],hostSlug:'marc-louvion',participants:['marc-louvion'],connection:{provider:'openai',model:'Codex',apiKey:'',device},mode:'normal',signal:AbortSignal.timeout(8000),onReply:(_,m)=>replies.push(m),delivery:delivery==='voice'?'voice':undefined,request});
    assert.deepEqual(routes,['/api/chat/device','http://127.0.0.1:48765/reply']);
    assert.equal(replies.at(-1)?.replyStatus,'complete');assert.equal(replies.at(-1)?.content,'Talk to one customer.');
    if(delivery==='voice') assert.equal(replies.at(-1)?.callDisplay,'Interview notes');
  });
}

for (const delivery of ['text', 'voice'] as const) {
  test('paired ' + delivery + ' carries screenshot and video pixels through preparation without exposing the local grant', async () => {
    const screenshot = { id:'screen', name:'shot.png', mediaType:'image/png' as const, dataUrl:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5XcAAAAASUVORK5CYII=' };
    const frames = ['opening','detail','contact sheet'].map(name => ({ ...screenshot, name }));
    const clip = {id:'test',name:'clip.mp4',duration:3,width:320,height:180,times:[0,1,2.95],frames,transcript:'Spoken marker',transcriptSource:'provided' as const,reviewType:'general' as const};
    const device = {provider:'openai' as const,model:'Codex',token:'a'.repeat(64),capabilities:{images:true,web:true}};
    const transcript: HistoryMessage[] = [];
    let localCalls = 0;
    const request: typeof fetch = async (url, init) => {
      if (url === '/api/chat/device') {
        assert.ok(!String(init?.body).includes(device.token));
        return prepare(new Request('https://gimmethesauce.com/api/chat/device',init));
      }
      assert.equal(url,'http://127.0.0.1:48765/reply');
      const body = JSON.parse(String(init?.body));
      assert.deepEqual(body.images,[screenshot,...frames]);
      assert.match(body.prompt,/Spoken marker/); assert.match(body.prompt,/contact sheet/);
      assert.ok(!body.prompt.includes(screenshot.dataUrl)); assert.equal(body.webMode,'auto');
      localCalls++;
      return Response.json({text:'Reviewed the attached frames.'});
    };
    await runMentorRound({history:[{role:'user',content:'Read the clip.',images:[screenshot],video:clip}],
      hostSlug:'marc-louvion',participants:['marc-louvion'],connection:{provider:'openai',model:'Codex',apiKey:'',device},
      mode:'normal',delivery:delivery === 'voice' ? 'voice' : undefined,signal:AbortSignal.timeout(5000),request,onReply:(_slug,m) => transcript.push(m)});
    assert.equal(localCalls,1);assert.equal(transcript.at(-1)?.replyStatus,'complete');
  });
}

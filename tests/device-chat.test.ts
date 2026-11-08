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

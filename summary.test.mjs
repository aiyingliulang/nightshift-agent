import test from 'node:test';
import assert from 'node:assert/strict';
import {summarize} from './summary.mjs';
import {readFileSync} from 'node:fs';
import {render} from './shift.mjs';

test('one observation has no gaps',()=>{
  assert.deepEqual(summarize([{at:'2026-12-17T00:00:00Z',data:{sonar:'OK'}}]),
    {elapsed:0,maxGap:0,unverified:0});
});

test('the morning handoff agrees with the original journal',()=>{
  const events=readFileSync(new URL('./runs/night/events.jsonl', import.meta.url),'utf8')
    .trim().split('\n').map(JSON.parse);
  assert.deepEqual(summarize(events.filter(e=>e.step==='observe')),
    {elapsed:22234.828,maxGap:301.775,unverified:75});
  assert.match(render(events),/301\.775/);
});

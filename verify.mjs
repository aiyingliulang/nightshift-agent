import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const events=readFileSync(process.argv[2],'utf8').trim().split('\n').map(line=>JSON.parse(line));
const plug=process.argv.includes('--plug');
const steps=events.map(e=>e.step);
assert.equal(steps[0],'start');
assert.equal(steps.at(-1),'done');
assert.equal(events[0].round,0);
let previous = -Infinity;
for (const event of events) {
  const timestamp = Date.parse(event.at);
  assert.ok(timestamp >= previous, 'Invalid or out-of-order timestamp at '+event.at);
  previous = timestamp;
}
const scans=events.filter(e=>e.step==='observe');
assert.ok(scans.length);
assert.equal(events.at(-1).round,scans.length);
const span=Date.parse(scans.at(-1).at)-Date.parse(scans[0].at);
if (plug) {
  assert.deepEqual(steps,['start','observe','Scout','resume','Editor','done']);
  assert.equal(events[3].data,'Scout');
} else {
  assert.ok(span>=21600000,'Less than six hours of observations');
  assert.equal(steps.includes('resume'),false,'Run was interrupted');
  assert.equal(events.length,scans.length*3+2);
  assert.ok(Date.parse(scans.at(-1).at)-Date.parse(events[0].at)>=events[0].data.duration,
    'Schedule ended early');
  for (let i=1;i<scans.length;i++) {
    const gap=Date.parse(scans[i].at)-Date.parse(scans[i-1].at);
    assert.ok(gap>0 && gap<600000,'Unexpected gap at '+scans[i].at);
  }
}
for (const [i,scan] of scans.entries()) {
  assert.equal(scan.round,i+1);
  const batch=plug ? [events[1],events[2],events[4]] : events.slice(1+3*i,4+3*i);
  assert.ok(batch.every(e=>e.round===scan.round));
  assert.deepEqual(batch.map(e=>e.step),['observe','Scout','Editor']);
  assert.ok(batch[1].data.note.trim() && batch[2].data.reply.trim() && batch[2].data.action.trim());
}
console.log('PASS', {rounds:scans.length,observedSeconds:span/1000,plug});

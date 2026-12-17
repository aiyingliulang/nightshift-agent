import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {shift} from './shift.mjs';

for (const failure of ['Scout','Editor','none']) {
  test('one completed round with interruption at '+failure, async t=>{
    const dir=mkdtempSync(join(tmpdir(),'daybreak-'));
    t.after(()=>rmSync(dir,{recursive:true,force:true}));
    const calls=[];
    const args={dir,duration:0,interval:1,
      observe(){calls.push('observe');return {repo:'test',head:'abc',sonar:'HTTP 404',dependencies:[]}},
      analyse(name){
        if (failure===name && !calls.includes('failed')) {
          calls.push('failed');
          throw new Error('interrupted');
        }
        calls.push(name);
        return {action:'Review gate'};
      }};
    if (failure!=='none') await assert.rejects(shift(args),/interrupted/);
    await shift(args);
    await shift(args);
    assert.deepEqual(calls.filter(x=>x!=='failed'),['observe','Scout','Editor']);
    const note=readFileSync(join(dir,'morning.md'),'utf8');
    assert.match(note,/HTTP 404/);
    assert.match(note,/Hold for review/);
  });
}

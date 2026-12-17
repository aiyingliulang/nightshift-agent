import test from 'node:test';
import assert from 'node:assert/strict';
import {actions,facts} from './policy.mjs';

const item={name:'example',installed:'1.0.0',latest:'1.0.0'};
test('missing Cloud project cannot suggest a package upgrade',()=>{
  const options=actions(facts({sonar:'HTTP 404',dependencies:[item]}));
  assert.equal(options.length,1);
  assert.match(options[0],/unverified/);
});
test('unavailable registry and actual version drift are separate',()=>{
  const evidence=facts({sonar:'ERROR',dependencies:[
    {...item,latest:'HTTP 503'}, {...item,name:'other',latest:'1.0.1'}
  ]});
  assert.deepEqual(evidence.changes,['other']);
  assert.deepEqual(evidence.unknown,['example']);
  const options=actions(evidence);
  assert.equal(options.length,3);
  assert.match(options[0],/hold the merge/);
});
test('green gate still needs a revision check',()=>{
  assert.match(actions(facts({sonar:'OK',dependencies:[item]}))[0],/matches main/);
});

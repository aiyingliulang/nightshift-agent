import {analyse} from './analysis.mjs';
import {localModel} from './model.mjs';
import {observe} from './observe.mjs';
import {shift} from './shift.mjs';

const id = process.argv[2] ?? 'night';
if (!/^[a-z0-9_-]{1,48}$/i.test(id)) throw new Error('Invalid shift ID');
const provider = localModel();
await shift({
  dir:'runs/'+id, observe,
  duration: process.argv.includes('--once') ? 0 : 22200000,
  interval: 300000,
  analyse: (name,data) => analyse(provider,name,data)
});

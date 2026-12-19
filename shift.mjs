import {summarize} from './summary.mjs';
import {existsSync, mkdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';

function replace(file, data) {
  writeFileSync(file+'.tmp', data, {flush:true});
  renameSync(file+'.tmp', file);
}

export function render(events) {
  const scans = events.filter(e => e.step === 'observe');
  const notes = events.filter(e => e.step === 'Editor');
  const {elapsed,maxGap,unverified} = summarize(scans);
  const latest = scans.at(-1);
  const {repo,head,sonar,dependencies,project} = latest.data;
  const lines = ['# Daybreak  /  Morning brief', '',
    `[main @ ${head}](https://github.com/${repo}/tree/${head}) · ${latest.at} · ${notes.length} completed rounds`, '',
    `Observed ${elapsed} s · longest gap ${maxGap} s · ${unverified}/${scans.length} readings without a green gate`, '',
    `**[Sonar gate](https://sonarcloud.io/dashboard?id=${project}) · ${sonar}**`,
    sonar === 'OK' ? 'Latest project gate is green. Verify the revision before merging.' :
      'Hold for review. Confirm project access and inspect the latest analysis.', '',
    'Package | Locked | Latest', '---|---|---',
    ...dependencies.map(d => [d.name,d.installed,d.latest].join(' | ')), '',
    '## Editor suggestion', '', '    '+notes.at(-1).data.action.replaceAll('\n','\n    '), '',
    '## Changes since clock-in', ''];
  let prior;
  for (const scan of scans) {
    const signature = JSON.stringify(scan.data);
    if (signature !== prior) lines.push(`- ${scan.at} · ${scan.data.head} · gate ${scan.data.sonar} · ${scan.data.dependencies.map(d=>d.name+' '+d.latest).join(', ')}`);
    prior = signature;
  }
  return lines.join('\n')+'\n';
}

export async function shift({dir,observe,analyse,duration,interval}) {
  mkdirSync(dir,{recursive:true});
  const log = dir+'/events.jsonl';
  const events = existsSync(log) ? readFileSync(log,'utf8').trim().split('\n').map(line=>JSON.parse(line)) : [];
  function record(round,step,data) {
    const event = {at:new Date().toISOString(),round,step,data};
    events.push(event);
    replace(log,events.map(e=>JSON.stringify(e)).join('\n')+'\n');
    console.log(JSON.stringify(event));
  }
  if (!events.length) record(0,'start',{duration,interval});
  const start = events[0];
  const until = Date.parse(start.at)+start.data.duration;
  if (events.at(-1).step==='done') return;
  if (events.length>1) record(events.at(-1).round,'resume',events.at(-1).step);
  for (let round=1;;round++) {
    const saved = step => events.find(e=>e.round===round && e.step===step);
    const snapshot = saved('observe');
    if (!snapshot) record(round,'observe',await observe());
    if (!saved('Scout')) record(round,'Scout',await analyse('Scout', saved('observe').data));
    if (!saved('Editor')) record(round,'Editor',await analyse('Editor', saved('Scout').data));
    replace(dir+'/morning.md',render(events));
    if (Date.parse(saved('observe').at)>=until) {
      record(round,'done',{elapsedMs:Date.now()-Date.parse(start.at)});
      return;
    }
    await wait(Math.max(0,Date.parse(saved('observe').at)+start.data.interval-Date.now()));
  }
}

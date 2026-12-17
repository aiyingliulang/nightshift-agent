export function facts({sonar,dependencies}) {
  const changes=[], unknown=[];
  for (const {name,installed,latest} of dependencies) {
    if (!/^\d+\.\d+\.\d+/.test(latest)) unknown.push(name);
    else if (installed!==latest) changes.push(name);
  }
  return {sonar,changes,unknown};
}

export function actions({sonar,changes,unknown}) {
  const options=[];
  if (sonar==='ERROR') options.push('Inspect failed Sonar conditions and hold the merge.');
  else if (sonar!=='OK') options.push('Check the Sonar project key and access. The quality gate is unverified.');
  if (changes.length) options.push('Review release notes for '+changes.join(', ')+'.');
  if (unknown.length) options.push('Retry registry checks for '+unknown.join(', ')+'.');
  if (!options.length) options.push('No dependency drift detected. Verify the green analysis matches main.');
  return options;
}

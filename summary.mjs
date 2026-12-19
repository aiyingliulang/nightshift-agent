// Reviewed Tirion draft, see evidence/summary.md.
export function summarize(scans) {
  if (!scans.length) {
    return { elapsed: 0, maxGap: 0, unverified: 0 };
  }

  const firstScan = scans[0];
  const lastScan = scans[scans.length - 1];
  const elapsed = (Date.parse(lastScan.at) - Date.parse(firstScan.at)) / 1000;
  let maxGap = 0;
  for (let i = 1; i < scans.length; i++) {
    const gap = Date.parse(scans[i].at) - Date.parse(scans[i - 1].at);
    maxGap = Math.max(maxGap, gap / 1000);
  }
  const unverified = scans.filter(scan => scan.data.sonar !== 'OK').length;
  return {elapsed, maxGap, unverified};
}

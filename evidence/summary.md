# Tirion session sess_1681fffb7b014549 · December 19, 2026

```javascript
function summarize(scans) {
  if (!scans.length) {
    return { elapsed: 0, maxGap: 0, unverified: 0 };
  }

  const firstScan = scans[0];
  const lastScan = scans[scans.length - 1];

  const elapsed = Date.parse(lastScan.data.sonar) - Date.parse(firstScan.data.sonar);
  const maxGap = lastScan.data.sonar === "OK" ? 0 : Math.max(...scans.map(scan => scan.data.sonar === "OK" ? 0 : scan.data.sonar));
  const unverified = scans.filter(scan => scan.data.sonar !== "OK").length;

  return { elapsed, maxGap, unverified };
}
```

This is the raw draft. The integrated version exports the function, reads timestamps from at instead of Sonar status, converts milliseconds to seconds and computes gaps between adjacent observations.

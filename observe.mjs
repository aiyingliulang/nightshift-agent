import lock from './package-lock.json' with {type:'json'};

const repo = 'aiyingliulang/nightshift-agent';
const project = process.env.SONAR_PROJECT || repo.replace('/', '_');
const github = 'https://api.github.com/repos/' + repo;
const registry = 'https://registry.npmjs.org/';
const gate = 'https://sonarcloud.io/api/qualitygates/project_status?projectKey=';

async function read(url, select) {
  try {
    const response = await fetch(url, {signal: AbortSignal.timeout(15000)});
    if (!response.ok) return 'HTTP ' + response.status;
    return select(await response.json()) ?? 'unknown';
  } catch {
    return 'unavailable';
  }
}

export async function observe() {
  const packages = Object.keys(lock.packages[''].dependencies);
  const [head, sonar, ...versions] = await Promise.all([
    read(github + '/commits/main', data => data.sha?.slice(0, 12)),
    read(gate + encodeURIComponent(project), data => data.projectStatus?.status),
    ...packages.map(name => read(registry + encodeURIComponent(name) + '/latest', data => data.version))
  ]);
  const dependencies = packages.map((name,i) => ({
    name, installed: lock.packages['node_modules/'+name].version, latest: versions[i]
  }));
  return {repo, head, project, sonar, dependencies};
}

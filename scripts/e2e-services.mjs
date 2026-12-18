import { spawn, spawnSync } from 'node:child_process';

const windows = process.platform === 'win32';
const npm = windows ? 'npm.cmd' : 'npm';
const children = [
  spawn(npm, ['run', 'dev:backend'], { stdio: 'inherit', shell: windows }),
  spawn(npm, ['run', 'dev:frontend'], { stdio: 'inherit', shell: windows }),
];
let stopping = false;
let exited = 0;

function stopTree(child) {
  if (windows && child.pid) {
    spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' });
  } else {
    child.kill('SIGTERM');
  }
}

function stop() {
  if (stopping) return;
  stopping = true;
  for (const child of children) stopTree(child);
}

process.on('SIGINT', stop);
process.on('SIGTERM', stop);
for (const child of children) {
  child.on('error', (error) => {
    console.error(error);
    process.exitCode = 1;
    stop();
  });
  child.on('exit', (code) => {
    exited += 1;
    if (!stopping && code !== 0) process.exitCode = code ?? 1;
    stop();
    if (exited === children.length) process.exit();
  });
}

const endpoints = ['http://localhost:3000/api/health', 'http://localhost:5173'];
const deadline = Date.now() + 120_000;
while (!stopping && Date.now() < deadline) {
  const ready = await Promise.all(endpoints.map(async (url) => {
    try {
      const response = await fetch(url);
      return response.ok;
    } catch {
      return false;
    }
  }));
  if (ready.every(Boolean)) break;
  await new Promise((resolve) => setTimeout(resolve, 250));
}
if (!stopping && Date.now() >= deadline) {
  console.error('Frontend/backend did not become ready within 120 seconds.');
  process.exitCode = 1;
  stop();
}

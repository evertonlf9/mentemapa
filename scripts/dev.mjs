import { spawn, spawnSync } from "node:child_process";

const windows = process.platform === "win32";
const npm = windows ? "npm.cmd" : "npm";
const sharedBuild = spawnSync(npm, ["run", "build:shared"], {
  stdio: "inherit",
  shell: windows,
});
if (sharedBuild.status !== 0) process.exit(sharedBuild.status ?? 1);
const children = [
  spawn(npm, ["run", "dev:frontend"], { stdio: "inherit", shell: windows }),
  spawn(npm, ["run", "dev:backend"], { stdio: "inherit", shell: windows }),
];
let stopping = false;
function stop() {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill("SIGTERM");
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
for (const child of children)
  child.on("exit", (code) => {
    if (!stopping && code !== 0) process.exitCode = code ?? 1;
    stop();
  });

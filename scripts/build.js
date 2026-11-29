const { spawnSync } = require('node:child_process');
const path = require('node:path');

const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error('Run this script through npm.');

const env = { ...process.env };
delete env.npm_config_allow_scripts;

const clientDir = path.join(__dirname, '..', 'client');

function run(args) {
  const result = spawnSync(process.execPath, [npmCli, ...args], {
    cwd: clientDir,
    env,
    stdio: 'inherit',
  });

  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}

run(['ci', '--ignore-scripts', '--include=dev']);
run(['run', 'build']);

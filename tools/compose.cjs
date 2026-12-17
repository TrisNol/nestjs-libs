const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { spawnSync } = require('node:child_process');

const root = resolve(__dirname, '..');
const versionPattern =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*))*))?$/;

function readVersion(manifest) {
  let contents;
  try {
    contents = JSON.parse(readFileSync(manifest, 'utf8'));
  } catch (error) {
    throw new Error(`Cannot read ${manifest}: ${error.message}`);
  }
  const { version } = contents;
  if (
    typeof version !== 'string' ||
    version.length > 128 ||
    !versionPattern.test(version)
  ) {
    throw new Error(
      `Invalid Docker-compatible semantic version in ${manifest}: ${JSON.stringify(version)}`,
    );
  }
  return version;
}

function main(args) {
  const env = {
    ...process.env,
    FRONTEND_VERSION: readVersion(resolve(root, 'apps/frontend/package.json')),
    NESTJS_SERVER_VERSION: readVersion(
      resolve(root, 'apps/nestjs-server/package.json'),
    ),
  };
  const result = spawnSync(
    'docker',
    ['compose', '--project-directory', root, ...args],
    {
      cwd: root,
      env,
      stdio: 'inherit',
    },
  );
  if (result.error) throw result.error;
  if (result.signal)
    throw new Error(`Docker Compose terminated by ${result.signal}`);
  return result.status;
}

if (require.main === module) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { readVersion };

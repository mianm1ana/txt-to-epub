// Local facts only. Works in a new worktree before npm dependencies are present.
import { existsSync, readFileSync } from 'node:fs';
import { DEFAULT_PRESET_ID, PRESETS } from '../src/presets/index.js';

const project = (relative) => new URL('../' + relative, import.meta.url);
const readJson = (file) => JSON.parse(readFileSync(project(file), 'utf8'));
const pkg = readJson('package.json');
const lock = readJson('package-lock.json');

function dependency(name) {
    const manifest = 'node_modules/' + name + '/package.json';
    const expected = lock.packages['node_modules/' + name]?.version;
    if (!existsSync(project(manifest))) return 'missing';
    return readJson(manifest).version === expected ? 'matched' : 'version-mismatch';
}

const packages = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).sort();
const dependencies = Object.fromEntries(packages.map(name => [name, dependency(name)]));
const scripts = Object.keys(pkg.scripts).filter(name => name.startsWith('verify:'));
const facts = {
    node: process.versions.node,
    presets: PRESETS.map(({ id, name }) => ({ id, name })),
    defaultPreset: DEFAULT_PRESET_ID,
    checks: scripts,
    dependencies,
    optional: {
        playwright: existsSync(project('node_modules/playwright/package.json')),
        puppeteer: existsSync(project('node_modules/puppeteer/package.json')),
    },
};

console.log(JSON.stringify(facts, null, 2));
if (process.argv.includes('--strict') && Object.values(dependencies).some(status => status !== 'matched')) {
    process.exitCode = 1;
}

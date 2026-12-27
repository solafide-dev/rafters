// node tests/examples.mjs                       every example: does it start, build, find its sermons and come out clean in the report?
// node tests/examples.mjs grace                 this one, or several
// node tests/examples.mjs --sermons FOLDER      with the sermon pages in that folder and not its own: another church's, or another form of them
//                         --quick               measured only: no pictures, and so no check that text can be read
//
// Starting and building go side by side, a few at a time; what needs a browser goes one after the other. Playwright as in tests/README.md.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawn } from 'node:child_process';
const KIT = path.join(import.meta.dirname, '..'), args = process.argv.slice(2);
const i = args.indexOf('--sermons'), sermons = i < 0 ? '' : path.resolve(args.splice(i, 2)[1]);
const quick = args.includes('--quick'), named = args.filter((a) => !a.startsWith('--'));
const all = fs.readdirSync(path.join(KIT, 'examples')).filter((e) => (named.length ? named.includes(e) : true) && fs.existsSync(path.join(KIT, 'examples', e, 'church.js')));
const at = fs.mkdtempSync(path.join(os.tmpdir(), 'examples-test-'));
const run = (cwd, file, ...more) => new Promise((done) => { let out = ''; const p = spawn(process.execPath, [file, ...more], { cwd, env: { ...process.env, PLAYWRIGHT_DIR: process.env.PLAYWRIGHT_DIR || process.cwd() } }); p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (out += d)); p.on('close', (code) => done({ code, out })); });
const wrong = new Map(all.map((e) => [e, []]));
const began = Date.now(), waiting = [...all];
const start = async () => {
  for (let e; (e = waiting.shift());) {
    const to = path.join(at, e); fs.mkdirSync(to);
    if (sermons) fs.cpSync(sermons, path.join(to, 'sermon-pages'), { recursive: true });
    for (const [what, r] of [['starting', await run(KIT, 'start.mjs', to, '--from', e)], ['building', await run(to, 'kit/run.mjs', 'build')]]) if (r.code !== 0) wrong.get(e).push(`${what}: ${r.out.slice(-600)}`);
  }
};
await Promise.all([start(), start()]);
for (const e of all) {
  if (!wrong.get(e).length) {
    const s = await run(KIT, 'tests/sermons.mjs', path.join(at, e));
    if (s.code !== 0) wrong.get(e).push(...s.out.split('\n').filter((l) => l && !l.startsWith('ok')));
    const l = await run(path.join(at, e), 'kit/look.mjs', '--no-build', ...(quick ? ['--no-pictures'] : []));
    const f = path.join(at, e, 'look/report.json'), found = l.code !== 0 || !fs.existsSync(f) ? [{ kind: 'the report did not finish', what: l.out.slice(-600) }] : JSON.parse(fs.readFileSync(f, 'utf8'));
    for (const x of found) wrong.get(e).push(`${x.kind}: ${x.what}\n     on ${JSON.stringify(x.on)?.slice(0, 200)}`);
    console.log(`${wrong.get(e).length ? 'FAIL' : 'ok  '} ${e}: ${l.out.match(/\d+ pages.*measured.*/)?.[0] || ''}`);
  } else console.log(`FAIL ${e}`);
  for (const w of wrong.get(e)) console.log('   - ' + w);
}
const bad = [...wrong.values()].filter((w) => w.length).length;
console.log(`${all.length} examples, ${bad} with something wrong, ${Math.round((Date.now() - began) / 1000)}s. They are in ${at}`);
process.exit(bad ? 1 : 0);

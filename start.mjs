#!/usr/bin/env node
// node start.mjs <folder>                      the bones, in that folder ('.' for the one you are in)
// node start.mjs <folder> --from <example>     one of the examples, whole
// node start.mjs --list                        the examples
// node start.mjs --save <example> <folder>     keep the website in that folder as an example
// node start.mjs --save <example> <folder> --again     the same, over the one of that name
//
// --from also works where the bones are already, as long as nothing in their src/ has been changed.
// Nothing else that is already in the folder is overwritten: a sermon-pages/ of the church's own stays, and so does its church.js.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const KIT = import.meta.dirname, SAMPLE = path.join(KIT, 'sample-sermons'), PHOTOS = path.join(KIT, 'sample-photos');
const BONES = path.join(KIT, 'bones'), EXAMPLES = path.join(KIT, 'examples');
// What makes an example: these are its own. All else is the bones'.
const OWN = ['src', 'public', 'church.js', 'ABOUT.md'];
// It is shown with the sample sermons, or with a sermon-pages/ of its own when it has one. Its example.json says what else it needs:
//   packages  the packages beyond the bones' own, such as its fonts
//   photos    which of sample-photos/ it shows: they are kept once for all the examples, and go into the src/photos/ of a website begun from it
//   words     names and other short words of the made-up church, for `npm run look` to find if they are still on a page
const needs = (e) => { const f = path.join(EXAMPLES, e, 'example.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; };
const packages = (dir) => JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
const SKIP = new Set(['example.json', 'node_modules', 'dist', '.astro', 'look', 'sermon-pages']);
const args = process.argv.slice(2);
const stop = (words) => { console.error(words); process.exit(1); };
const walk = (dir, under = '') => (fs.existsSync(path.join(dir, under)) ? fs.readdirSync(path.join(dir, under), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(dir, path.join(under, e.name)) : [path.join(under, e.name)])) : []);
const option = (name) => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1]; };
const examples = () => fs.readdirSync(EXAMPLES).filter((e) => fs.existsSync(path.join(EXAMPLES, e, 'church.js')));
const about = (e) => fs.readFileSync(path.join(EXAMPLES, e, 'ABOUT.md'), 'utf8').split('\n').find((l) => l && !l.startsWith('#')) || '';
// Which sermons a folder of sermon pages holds, and which form of each.
const made = (dir) => { const f = path.join(dir, 'made.json'); return fs.existsSync(f) ? JSON.stringify(Object.entries(JSON.parse(fs.readFileSync(f, 'utf8')).sermons || {}).map(([id, s]) => [id, s.as]).sort()) : ''; };
const same = (a, b) => fs.existsSync(a) && fs.existsSync(b) && fs.readFileSync(a).equals(fs.readFileSync(b));

/**
 * Everything an example says and shows, so that `npm run look` can tell what of it is still on a page: the words between tags, in
 * quotes and in Markdown, wherever they are written; the facts of its church; and every picture, by what is in the file.
 */
function saysAndShows(dir, church) {
  const words = new Set(), pictures = {};
  const add = (t) => { t = t.replace(/\\(['"`])/g, '$1').replace(/&(nbsp|#160);/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); if (t.length >= 20 && t.split(' ').length >= 4) words.add(t); };
  const quoted = (code) => { for (const m of code.replace(/^\s*(\/\/|\*).*$/gm, '').matchAll(/'((?:\\.|[^'\\\n])*)'|"((?:\\.|[^"\\\n])*)"|`((?:\\.|[^`\\])*)`/g)) for (const part of (m[1] ?? m[2] ?? m[3]).split(/\$\{[^}]*\}|<[^>]*>/)) add(part); };
  for (const top of ['src', 'public']) for (const f of walk(path.join(dir, top)).map((f) => path.join(top, f))) {
    const file = path.join(dir, f);
    if (/\.(jpe?g|png|webp|avif|gif|svg)$/i.test(f)) pictures[createHash('sha256').update(fs.readFileSync(file)).digest('hex')] = f;
    if (/\.(m?[jt]s|json)$/.test(f)) quoted(fs.readFileSync(file, 'utf8'));
    if (/\.mdx?$/.test(f) && !/CREDITS/.test(f)) for (const l of fs.readFileSync(file, 'utf8').split('\n')) l.replace(/\]\([^)]*\)/g, '').split(/[*_`#>[\]|]+/).forEach(add);
    if (/\.(astro|html|svg)$/.test(f)) {
      const all = fs.readFileSync(file, 'utf8').replace(/<style[\s\S]*?<\/style>/g, ''), front = all.match(/^---[\s\S]*?\n---/)?.[0] || '', body = all.slice(front.length);
      quoted(front);
      for (const [t] of body.matchAll(/(?<=[>}])[^<>{}]+(?=[<{])/g)) add(t);
      for (const [, t] of body.matchAll(/=("[^"]*")/g)) quoted(t);
      for (const [t] of body.matchAll(/\{[^{}]*\}/g)) quoted(t);
    }
  }
  const { place, temporaryPlace: other } = church;
  const facts = [church.name, church.description, church.phone, church.email, church.give, place.name, place.street, place.note, other?.name, other?.street, other?.note, ...church.elsewhere.map((e) => e.href)].filter((t) => t && !t.includes('[['));
  return { words: [...words], facts, pictures };
}
const copy = (from, to) => fs.cpSync(from, to, { recursive: true, force: false, errorOnExist: false, filter: (f) => !SKIP.has(path.basename(f)) });

if (args.includes('--list')) {
  for (const e of examples()) console.log(`${e}\n  ${about(e)}\n  ${path.join(EXAMPLES, e)}   (see sheet-desktop.png and sheet-phone.png there)\n`);
} else if (args.includes('--save')) {
  const name = option('--save'), from = args[args.indexOf('--save') + 2];
  if (!name || !from || !fs.existsSync(path.join(from, 'church.js'))) stop('node start.mjs --save <name> <the folder of the website>');
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) stop(`An example's name is small letters, figures and hyphens: not "${name}"`);
  const to = path.join(EXAMPLES, name);
  if (fs.existsSync(to) && !args.includes('--again')) stop(`There is an example named ${name} already: ${to}. Add --again to put this one in its place.`);
  const before = needs(name);
  if (fs.existsSync(to)) { const kept = path.join(to, 'ABOUT.md'); const words = fs.existsSync(kept) && fs.readFileSync(kept); fs.rmSync(to, { recursive: true }); if (words && !fs.existsSync(path.join(from, 'ABOUT.md'))) { fs.mkdirSync(to); fs.writeFileSync(kept, words); } }
  for (const f of OWN) if (fs.existsSync(path.join(from, f))) copy(path.join(from, f), path.join(to, f));
  if (!fs.existsSync(path.join(to, 'ABOUT.md'))) fs.writeFileSync(path.join(to, 'ABOUT.md'), `# ${name}\n\n[[In one line: how this website is put together]]\n`);
  // The photographs it has from sample-photos/ stay there. Those it shows are named, and any it only had at hand is left out.
  const shared = walk(PHOTOS).filter((f) => same(path.join(PHOTOS, f), path.join(from, 'src/photos', f)));
  for (const f of shared) fs.rmSync(path.join(to, 'src/photos', f));
  const written = walk(to).filter((f) => /\.(astro|m?[jt]s|css|mdx?|json)$/.test(f)).map((f) => fs.readFileSync(path.join(to, f), 'utf8')).join('\n');
  const photos = shared.filter((f) => f === 'CREDITS.md' || written.includes(path.basename(f)));
  // What it looks like, for whoever is choosing: the last pictures `npm run look` took.
  for (const size of ['desktop', 'phone']) { const sheet = [`sheet-${size}-light.png`, `sheet-${size}.png`].map((f) => path.join(from, 'look', f)).find((f) => fs.existsSync(f)); if (sheet) fs.copyFileSync(sheet, path.join(to, `sheet-${size}.png`)); }
  const base = packages(BONES).dependencies;
  // Its sermons stay with it when they are not the sample's.
  const its = path.join(from, 'sermon-pages');
  if (made(its) && made(its) !== made(SAMPLE)) { fs.cpSync(its, path.join(to, 'sermon-pages'), { recursive: true }); console.log('Its sermon pages are not the sample ones, so they are kept with it.'); }
  const more = Object.fromEntries(Object.entries(packages(from).dependencies).filter(([n]) => !base[n]));
  const { words = [] } = before;
  fs.writeFileSync(path.join(to, 'example.json'), JSON.stringify({ packages: more, photos, words }, null, 2) + '\n');
  console.log(`Kept in ${to}. Say in its ABOUT.md how it is put together and which parts hang together, and in its example.json, under words, the names of made-up people and places.`);
} else {
  const from = option('--from');
  const to = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--from');
  if (!to) stop('Where to? node start.mjs <folder>, or . for the one you are in');
  if (from && !examples().includes(from)) stop(`There is no example "${from}". There is: ${examples().join(', ')}`);
  const at = path.resolve(to);
  if ([KIT, BONES].includes(at)) stop('That is the kit itself. Start in a folder of the website\'s own.');
  if (fs.existsSync(path.join(at, 'src'))) {
    // Only bones that nobody has touched give way to an example.
    const changed = walk(path.join(at, 'src')).filter((f) => !same(path.join(at, 'src', f), path.join(BONES, 'src', f)));
    if (!from) stop(`${at} has a src/ already. Start in a folder without one.`);
    if (changed.length) stop(`${at} has a src/ with work in it (${changed.slice(0, 3).join(', ')}). To see the example, start it in another folder.`);
    fs.rmSync(path.join(at, 'src'), { recursive: true });
    if (same(path.join(at, 'church.js'), path.join(BONES, 'church.js'))) fs.rmSync(path.join(at, 'church.js'));
    else console.log('Your church.js is kept. The menu in it is yours to fit to the pages of the example.');
  }
  fs.mkdirSync(at, { recursive: true });
  const was = new Set(fs.readdirSync(at));
  if (from) {
    for (const f of OWN) if (fs.existsSync(path.join(EXAMPLES, from, f))) copy(path.join(EXAMPLES, from, f), path.join(at, f));
    const { photos = [], words: names = [] } = needs(from);
    for (const f of photos) copy(path.join(PHOTOS, f), path.join(at, 'src/photos', f));
    // Not what every website begins with, such as "Skip to the content".
    const church = async (dir) => (await import(pathToFileURL(path.join(dir, 'church.js')).href)).default;
    const mine = path.join(EXAMPLES, from), its = saysAndShows(mine, await church(mine)), common = saysAndShows(BONES, await church(BONES));
    const words = its.words.filter((t) => !common.words.includes(t));
    for (const hash of Object.keys(common.pictures)) delete its.pictures[hash];
    for (const f of photos) if (/\.(jpe?g|png|webp|avif)$/i.test(f)) its.pictures[createHash('sha256').update(fs.readFileSync(path.join(PHOTOS, f))).digest('hex')] = path.join('src/photos', f);
    fs.mkdirSync(path.join(at, 'kit'), { recursive: true });
    fs.writeFileSync(path.join(at, 'kit/example.json'), JSON.stringify({ name: from, church: its.facts[0], words, facts: [...new Set([...its.facts, ...names])], pictures: its.pictures }, null, 1) + '\n');
    if (was.has('sermon-pages')) console.log('The sermon-pages/ that is here is kept, and the example is shown with those.');
    else { const its = path.join(mine, 'sermon-pages'); fs.cpSync(fs.existsSync(its) ? its : SAMPLE, path.join(at, 'sermon-pages'), { recursive: true }); }
  }
  for (const f of fs.readdirSync(BONES)) if (!SKIP.has(f) && !(from && OWN.includes(f))) copy(path.join(BONES, f), path.join(at, f));
  const more = from && needs(from).packages;
  if (more) {
    const pack = packages(at);
    Object.assign(pack.dependencies, more);
    fs.writeFileSync(path.join(at, 'package.json'), JSON.stringify(pack, null, 2) + '\n');
  }
  const guide = fs.readFileSync(path.join(KIT, 'AGENTS.md'), 'utf8').replaceAll('{EXAMPLES}', examples().map((e) => `| \`${e}\` | ${about(e)} |`).join('\n')).replaceAll('{KIT}', KIT);
  // The guide may be here from the bones; then it is written again in its place.
  const ours = (f) => was.has(f) && fs.readFileSync(path.join(at, f), 'utf8').startsWith("# Making a church's website with");
  const name = !was.has('AGENTS.md') || ours('AGENTS.md') ? 'AGENTS.md' : 'KIT-GUIDE.md';
  fs.writeFileSync(path.join(at, name), guide);
  if (!was.has('.gitignore')) fs.writeFileSync(path.join(at, '.gitignore'), 'node_modules/\ndist/\n.astro/\nlook/\n');
  console.log(`${from ? `The example ${from}` : 'The bones'} are in ${at}. Installing what they need…`);
  const done = spawnSync('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: at, stdio: 'inherit', shell: process.platform === 'win32' });
  if (done.status !== 0) stop('npm install did not finish. Run it again in that folder.');
  console.log(`\nReady. Read ${name} first; it is short.`);
  if (!from) console.log(`These are the bones, which have no look. To begin from a whole website instead, look at the examples (node ${path.join(KIT, 'start.mjs')} --list)\nand, before changing src/:  node ${path.join(KIT, 'start.mjs')} . --from ${examples().join('   or   --from ')}`);
}

// node tests/start.mjs     beginning a website: what is kept, what is put in, what is left of an example; map links; the two forms of sermon pages.
// Playwright as in tests/README.md. It installs once, in a folder of its own.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const KIT = path.join(import.meta.dirname, '..'), at = fs.mkdtempSync(path.join(os.tmpdir(), 'start-test-'));
let bad = 0; const ok = (what, yes, more = '') => { if (!yes) bad++; console.log(`${yes ? 'ok  ' : 'FAIL'} ${what}${yes ? '' : ': ' + String(more).slice(0, 700)}`); };
const run = (cwd, ...a) => { const r = spawnSync(process.execPath, a, { cwd, encoding: 'utf8', env: { ...process.env, PLAYWRIGHT_DIR: process.env.PLAYWRIGHT_DIR || process.cwd() } }); return { code: r.status, out: r.stdout + r.stderr }; };
const write = (f, what) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof what === 'string' ? what : JSON.stringify(what)); };
const read = (f) => fs.readFileSync(f, 'utf8'), change = (f, how) => fs.writeFileSync(f, how(read(f)));

/** Plain sermon pages without a frame, with the things that may be missing: no passage, no picture, no speaker. Not any church's. */
function plainSermons(to, { form = 1, base = '/sermons/' } = {}) {
  const one = (n, more) => ({ id: `2020-01-0${n}-test-${n}`, href: `${base}sermon/2020-01-0${n}-test-${n}/`, title: `Test ${n}`, date: `2020-01-0${n}`, date_text: `January ${n}, 2020`, speaker: '', passage: '', passage_href: '', summary: '', topics: [], picture: '', minutes: null, plays: '', action: 'Read', players: [], ...more });
  const list = [one(3, {}), one(2, { speaker: 'Second speaker' }), one(1, { speaker: 'First speaker', passage: 'Romans 8:1' })];
  const page = (p, kind, title, canonical) => { write(path.join(to, 'inside/pages', p, 'top.html'), `<div class="ck ck-top"><h1>${title}</h1></div>`); write(path.join(to, 'inside/pages', p, 'main.html'), '<div class="ck ck-main"><p class="ck-row">Plain words.</p></div>'); return { path: p, href: base + p, kind, section: kind === 'sermon' ? 'all' : kind, title, description: title, picture: '', canonical: canonical || `https://faithalone.dev${base}${p}`, scripts: [] }; };
  write(path.join(to, 'inside/site.json'), { form, kit: 'test', url: `https://example.org${base}`.replace(/\/$/, ''), base, title: 'Sermons', church: 'Test', language: 'en', count: 3, styles: [`${base}assets/ck.css`], sections: [{ kind: 'search', label: 'Search', href: base }, { kind: 'all', label: 'All', href: `${base}all/` }], listen: null, must_show: [{ about: 'credit', html: 'A line that must be shown.', text: '' }], topics: [] });
  write(path.join(to, 'inside/sermons.json'), list);
  write(path.join(to, 'inside/pages.json'), [page('', 'search', 'Sermons'), page('all/', 'all', 'All'), ...list.map((s, i) => page(`sermon/${s.id}/`, 'sermon', s.title, i ? '' : 'https://old.example.org/sermon/test-3/'))]);
  write(path.join(to, 'inside/files/assets/ck.css'), '.ck { display: block }'); write(path.join(to, 'inside/files/made.json'), { inside: 'x' });
}

{
  // ---- an example, in a folder that has the church's own sermon pages ----
  const site = path.join(at, 'site'); plainSermons(path.join(site, 'sermon-pages')); write(path.join(site, 'BRIEF.md'), 'ours');
  const bones = path.join(at, 'site'); run(KIT, 'start.mjs', bones);
  const example = 'grace', s = run(KIT, 'start.mjs', site, '--from', example);
  ok('an example starts', s.code === 0, s.out);
  ok("the church's own sermon pages are kept, and nothing is put in with them", fs.existsSync(path.join(site, 'sermon-pages/inside/site.json')) && fs.readdirSync(path.join(site, 'sermon-pages')).length === 1);
  ok('an example takes the place of untouched bones, with one guide', !fs.existsSync(path.join(site, 'KIT-GUIDE.md')) && fs.existsSync(path.join(site, 'src/facts.js')));
  const photos = JSON.parse(read(path.join(KIT, 'examples', example, 'example.json'))).photos;
  ok('the photographs the examples share are put in', photos.length > 0 && photos.every((f) => fs.readFileSync(path.join(site, 'src/photos', f)).equals(fs.readFileSync(path.join(KIT, 'sample-photos', f)))));
  ok('what was in the folder is as it was', read(path.join(site, 'BRIEF.md')) === 'ours');
  ok('versions are exact', Object.values(JSON.parse(read(path.join(site, 'package.json'))).dependencies).every((v) => /^\d/.test(v)) && fs.existsSync(path.join(site, 'package-lock.json')));
  ok('the guide has no empty places', !/\{(KIT|EXAMPLES|NAME)\}/.test(read(path.join(site, 'AGENTS.md'))));
  ok('a second start does not write over work', (() => { const f = path.join(site, 'src/styles/site.css'), was = read(f); fs.writeFileSync(f, was + '/* ours */'); const r = run(KIT, 'start.mjs', site, '--from', example); const still = read(f).endsWith('/* ours */'); fs.writeFileSync(f, was); return r.code !== 0 && still; })());

  // ---- pages without a frame; and two pages that are not for search engines ----
  write(path.join(site, 'src/pages/unlisted.astro'), '<html lang="en"><head><title>Unlisted</title><meta name="robots" content="noindex, follow"></head><body><h1>Unlisted</h1></body></html>');
  change(path.join(site, 'astro.config.mjs'), (t) => t.replace('integrations:', "redirects: { '/old-address': '/sundays/' },\n  integrations:"));
  let b = run(site, 'kit/run.mjs', 'build'); const page = (p) => read(path.join(site, 'dist', p, 'index.html'));
  ok('sermon pages without a frame are taken', b.code === 0 && page('sermons/sermon/2020-01-01-test-1').includes('Plain words.') && page('sermons/all').includes('A line that must be shown.'), b.out);
  if (b.code === 0) {
    const map = read(path.join(site, 'dist/sitemap.xml'));
    ok('a page marked noindex is not in the site map, nor one that only sends on to another', page('unlisted').includes('noindex') && page('old-address').includes('/sundays/') && !/unlisted|old-address/.test(map) && map.includes('/sundays/</loc>'), map);
    ok('made.json is served with them', fs.existsSync(path.join(site, 'dist/sermons/made.json')));
    ok('the address ChurchKit names is the canonical one, and such a page is not in the site map', page('sermons/sermon/2020-01-03-test-3').includes('rel="canonical" href="https://old.example.org/sermon/test-3/"') && !read(path.join(site, 'dist/sitemap.xml')).includes('test-3') && read(path.join(site, 'dist/sitemap.xml')).includes('test-2'));
  }
  // ---- what is left of the example ----
  const left = () => { const r = run(site, 'kit/look.mjs', '--no-pictures'); if (r.code) return [{ what: r.out }]; return JSON.parse(read(path.join(site, 'look/report.json'))).filter((f) => f.kind.startsWith("Still the example's")); };
  change(path.join(site, 'church.js'), (t) => t.replace(/name: 'Faith Alone Church'/, "name: 'A Church'"));
  let found = left().map((f) => f.what).join('\n');
  ok('words of the example that stand in a .js file are found', found.includes('It is God’s word, it is true, and it is enough.'), found);
  ok('and words in a page, a short name, and the icon', found.includes('Children worship with their parents.') && found.includes('"John Doe"') && found.includes('src/icon.svg'), found);
  // Take every page of it away but one, which shows a photograph that is kept outside src/photos.
  fs.renameSync(path.join(site, 'src/pages'), path.join(at, 'pages-away')); fs.mkdirSync(path.join(site, 'public/pictures'), { recursive: true });
  for (const to of ['a-picture.webp', 'public/pictures/a-picture.webp']) fs.copyFileSync(path.join(site, 'src/photos/pulpit-bible.webp'), path.join(site, to));
  const bare = (body) => `<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Ours</title><meta name="description" content="Ours"></head><body style="margin:20px"><h1>Ours</h1>${body}</body></html>`;
  write(path.join(site, 'src/pages/index.astro'), bare('<img src="/pictures/a-picture.webp" alt="A picture" style="width:200px">'));
  change(path.join(site, 'church.js'), (t) => t.replace(/icon: '[^']*'/, "icon: 'ours.svg'").replace(/sharePicture: '[^']*'/, "sharePicture: ''")); write(path.join(site, 'ours.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9"><circle r="9"/></svg>');
  found = left().map((f) => f.what); ok('a photograph outside src/photos is found where a page shows it', found.length >= 1 && found.every((w) => w.includes('a-picture.webp')) && found.some((w) => w.includes('public/pictures')), found.join('\n'));
  write(path.join(site, 'src/pages/index.astro'), bare('<p>Our own words.</p>'));
  found = left().map((f) => f.what); ok('when no page has anything of it, nothing is said, though its files are still in the folder', !found.length, found.join('\n'));

  // ---- a newer form, another address ----
  plainSermons(path.join(site, 'sermon-pages'), { form: 2 }); b = run(site, 'kit/run.mjs', 'build'); ok('a form newer than the kit knows stops the build, and says so', b.code !== 0 && b.out.includes('newer form (2)'), b.out);
  plainSermons(path.join(site, 'sermon-pages'), { base: '/talks/' }); b = run(site, 'kit/run.mjs', 'build'); ok('pages made for another address stop the build, and say so', b.code !== 0 && b.out.includes('were made for the address https://example.org/talks'), b.out);
  fs.renameSync(path.join(site, 'sermon-pages'), path.join(at, 'sermons-away')); b = run(site, 'kit/run.mjs', 'build'); ok('with no sermon pages it builds', b.code === 0, b.out);

  // ---- map links ----
  const { mapLink } = await import(pathToFileURL(path.join(site, 'kit/church.mjs')).href);
  const place = { name: '', street: '1 High Street', city: 'Town', region: '', postcode: '', map: '' };
  ok('a map for an address', mapLink(place).includes('1%20High%20Street'));
  ok("the church's own link", mapLink({ ...place, map: 'https://maps.example/x' }) === 'https://maps.example/x');
  for (const [what, p] of [['no address', { ...place, street: '', city: '' }], ['only a town', { ...place, street: '' }], ['brackets', { ...place, street: '[[Street]]' }], ['one that is not real', { ...place, map: false }]]) ok(`no map for ${what}`, mapLink(p) === '', mapLink(p));
}
console.log(`${bad ? `${bad} wrong` : 'All as it should be'}. The website is in ${at}`); process.exit(bad ? 1 : 0);

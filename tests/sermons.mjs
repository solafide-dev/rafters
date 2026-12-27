// node tests/sermons.mjs FOLDER     a website that was built: does everything below /sermons/ still work inside its frame?
// Playwright as in tests/README.md.
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
import { createRequire } from 'node:module';
const dist = path.resolve(process.argv[2], 'dist');
const pw = [process.cwd(), process.argv[2], process.env.PLAYWRIGHT_DIR].filter(Boolean).map((p) => { try { return createRequire(path.resolve(p, 'x.js'))('playwright'); } catch { return null; } }).find(Boolean);
if (!pw) { console.error('No Playwright here: see tests/README.md'); process.exit(1); }
// Every name of ChurchKit's begins with ck- when its pages were made without a frame.
const ck = fs.existsSync(path.join(dist, 'sermons/assets/ck.css')) ? 'ck-' : '', n = (s) => s.replace(/([.#])~/g, `$1${ck}`);
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' };
const server = http.createServer((q, r) => { let f = path.join(dist, decodeURI(q.url.split('?')[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const site = `http://127.0.0.1:${server.address().port}`;
// What to search for is taken from the sermons that are there: a long word, and a passage one was preached on.
const plain = (h) => h.replace(/<script[\s\S]*?<\/script>|<button[\s\S]*?<\/button>|<[^>]+>/g, ' ');
const each = fs.readdirSync(path.join(dist, 'sermons/sermon')).map((d) => fs.readFileSync(path.join(dist, 'sermons/sermon', d, 'index.html'), 'utf8')).filter((h) => h.includes(`class="${ck}ref"`));
if (!each.length) { console.error('No sermon here has a passage in its words, so this cannot test them.'); process.exit(1); }
const word = plain(each[0].match(/<p [^>]*data-t=[\s\S]*?<\/p>/g).join(' ')).match(/\b[a-z]{7,12}\b/)[0];
const passage = each.map((h) => h.match(new RegExp(`class="${ck}pill"[^>]*>\\s*([1-3]? ?[A-Z][a-z]+ \\d+)`))?.[1]).find(Boolean);
if (process.argv.includes("--say")) console.log(word, passage);
const browser = await pw.chromium.launch(); let bad = 0;
const ok = (what, yes, more = '') => { if (!yes) bad++; console.log(`${yes ? 'ok  ' : 'FAIL'} ${what}${yes ? '' : ' ' + more}`); };
try {
  const p = await browser.newPage({ viewport: { width: 1200, height: 800 } });  p.setDefaultTimeout(5000); const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  const missing = []; p.on('response', (r) => { if (r.status() === 404 && r.url().startsWith(site)) missing.push(r.url()); });
  await p.goto(site + '/sermons/'); 
  ok('the search box does not take the keyboard as the page opens', await p.evaluate(() => document.activeElement === document.body));
  await p.fill(n('#~q'), word); await p.waitForSelector(n('.~result')); ok('search finds words', await p.locator(n('.~result')).count() > 0);
  const link = await p.locator(n('.~result .~title')).first().getAttribute('href'); ok('a result leads to a page below /sermons/', link.startsWith('/sermons/sermon/'), link);
  ok('the search is in the address', p.url().includes('q=' + word));
  await p.goto(site + link); await p.waitForSelector(n('.~transcript mark')); ok('the words are marked on the page', await p.locator(n('.~transcript mark')).count() > 0); ok('and can be stepped through', await p.locator(n('#~match-nav')).isVisible());
  const page = link.split('?')[0];
  const times = await (await p.goto(site + page), p.locator(n('.~transcript p[data-t]')).evaluateAll((a) => a.map((e) => +e.dataset.t)));
  const t = times[Math.floor(times.length / 2)];
  await p.goto(`${site}${page}?t=${t}`); await p.waitForTimeout(700);
  ok('?t= shows the spot', await p.evaluate(([ck, t]) => { const b = document.getElementById(ck + 't' + t).getBoundingClientRect(); return b.top < innerHeight && b.bottom > 0; }, [ck, t]));
  const ref = p.locator(n('a.~ref')).first(); await ref.scrollIntoViewIfNeeded(); await ref.click(); await p.waitForSelector(n('#~verse-pop .~verses sup, #~verse-pop-body sup'));
  const near = await p.evaluate((ck) => { const a = document.querySelector(`a.${ck}ref`).getBoundingClientRect(), b = document.getElementById(ck + 'verse-pop').getBoundingClientRect(); return [Math.abs(b.top - a.bottom) < 60 || Math.abs(a.top - b.bottom) < 60 || b.top <= 13, b.left >= 0 && b.right <= innerWidth]; }, ck);
  ok('a passage opens, with its words, beside the link', near.every(Boolean), String(near));
  await p.keyboard.press('Escape'); ok('Escape closes it', !(await p.locator(n('#~verse-pop')).isVisible()));
  const players = await p.locator('[data-player]').count(); if (players > 1) { await p.locator(n('.~switch-player:visible')).click(); ok('audio and video can be changed over', await p.locator('[data-player=youtube]').isVisible()); } 
  await p.goto(site + '/sermons/?q=' + encodeURIComponent(passage)); await p.waitForTimeout(700); ok('a passage can be searched for', await p.locator(n('#~ref-hits .~row')).count() > 0);
  await p.goto(site + page); await p.emulateMedia({ media: 'print' }); ok('printing leaves the frame out and keeps the words', await p.evaluate((ck) => { if (ck) document.documentElement.classList.add('ck-printing'); const h = document.querySelector('nav a, footer'); return !h.checkVisibility() && document.querySelector(`.${ck}transcript`).checkVisibility(); }, ck));
  ok('no errors on any page', !errors.length, errors.join('; ')); ok('no missing files', !missing.length, missing.join(' '));
} catch (e) { bad++; console.log('FAIL ' + e.message.split('\n').slice(0, 4).join(' ')); } finally { await browser.close(); server.close(); }
process.exit(bad ? 1 : 0);

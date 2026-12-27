// node tests/look.mjs FOLDER     does the report see what is wrong, and leave alone what is not?
// FOLDER is any website made with this kit, installed: its node_modules are used. Playwright as in tests/README.md.
//
// Every page in FAULTS has one fault, which must be reported, with the right name. Every page in FINE looks to a
// program as if it had one, and has none: nothing may be said about it.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
const website = path.resolve(process.argv[2] || '.'), KIT = path.join(import.meta.dirname, '../bones/kit');
const sharp = createRequire(path.join(website, 'x.js'))('sharp');
const at = fs.mkdtempSync(path.join(os.tmpdir(), 'look-test-'));

const WIDE = 'Wider than the screen', OUT = 'Sticks out of its container', EDGE = 'Text touching the edge of the screen', OVER = 'One thing over another', CUT = 'Text cut off', PALE = 'Text that cannot be read against its background';
const two = 'A sentence that is long enough to go over two lines on a phone, and then on to a third.';
const FAULTS = {
  'too-wide': [WIDE, '<div style="width:500px;background:#ddd">Five hundred</div>'],
  'between-two-widths': [WIDE, '<style>@media (min-width:700px) and (max-width:719px){.x{width:760px}}</style><div class="x">Only at a few widths</div>'],
  'very-wide-only': [WIDE, '<style>@media (min-width:2000px){.x{width:110vw}}</style><div class="x">Only on a very wide screen</div>'],
  'table-past-margin': [OUT, '<div style="padding:0 20px;max-width:300px;background:#eee"><table style="width:310px"><tr><td>a<td>b</table></div>'],
  'off-its-board': [OUT, '<div style="width:120px;background:#333;color:#fff"><span style="white-space:nowrap">1 Thessalonians 5:23</span></div>'],
  'out-of-the-bottom': [OUT, `<div style="width:200px;height:40px;background:#ddd">${two}</div>`],
  'at-the-edge': [EDGE, '<p style="margin:0 -20px">Against the glass</p>'],
  'written-over': [OVER, '<div style="position:relative;height:60px"><p style="position:absolute;margin:0;top:10px">The first of the two</p><p style="position:absolute;margin:0;top:13px;left:30px">and the second</p></div>'],
  'written-over-far-down': [OVER, '<div class="far" style="position:relative;height:60px;margin-top:4000px"><p style="position:absolute;margin:0;top:10px">The first of the two</p><p style="position:absolute;margin:0;top:13px;left:30px">and the second</p></div>'],
  'lines-into-each-other': [OVER, `<p style="line-height:0.35;width:200px">${two}</p>`],
  'covered': [OVER, '<div style="position:relative"><p>The words under a box</p><div style="position:absolute;left:60px;top:-10px;width:50px;height:60px;background:#c33"></div></div>'],
  'cut-off': [CUT, '<div style="overflow:hidden;width:150px;white-space:nowrap">These words are not all to be seen</div>'],
  'half-a-bar': ['A bar that stops partway', '<style>body{padding:0!important}section{max-width:250px;background:#eef;padding:20px}</style><section>Stops</section><p style="padding:0 20px">.</p>'],
  'pale': [PALE, '<p style="color:#bbb">Pale words on white</p>'],
  'white-on-white': [PALE, '<p style="color:#fff">Not to be seen at all</p>'],
  'pale-first-letter': [PALE, '<style>.x::first-letter{color:#eec;font-size:5em;float:left;line-height:1}</style><p class="x">Once there was a pale letter</p>'],
  'pale-sticker': [PALE, '<p style="display:inline-block;rotate:-12deg;margin:40px 0;background:#fe5;color:#d92;padding:8px">Sample of a sticker</p>'],
  'pale-in-a-box': [PALE, '<label>Search <input placeholder="Pale words in a box"></label><style>input::placeholder{color:#ccc;opacity:1}</style>'],
  'dark-on-dark-picture': [PALE, '<div style="background:url(/dark.jpg);padding:20px;color:#222">Dark words on a dark picture</div>'],
  'half-see-through': [PALE, '<p style="opacity:.35">Black, and hardly there</p>'],
  'never-appears': ['Text that never appears', '<p style="opacity:0">Waiting for a script</p>'],
  'stretched': ['Stretched pictures', '<img src="/dark.jpg" alt="" style="width:200px;height:200px;max-width:none">'],
  'soft': ['Pictures drawn larger than they are', '<img src="/dark.jpg" alt="" style="width:290px"><style>@media (min-width:1000px){img{width:1000px!important}}</style>'],
  'no-alt': ['Pictures with no alt text', '<img src="/dark.jpg" style="width:200px">'],
  'no-keyboard': ['Cannot be reached by keyboard', '<div style="cursor:pointer">Press here</div>'],
  'no-name': ['Controls with no name', '<button style="width:40px;height:40px"></button>'],
  'dead-link': ['Broken links and missing files', '<a href="/nowhere/">Nowhere</a>'],
  'script-breaks': ['Errors while the page ran', '<script>throw new Error("broken on purpose")</script>'],
  'font-file-gone': ['Fonts that did not load', '<style>@font-face{font-family:Gone;src:url(/gone.woff2)}</style><p style="font-family:Gone,serif">In another font</p>'],
  'font-from-elsewhere': ['Fonts that did not load', '<style>@import url(http://fonts.invalid/css?family=Besley)</style><p style="font-family:\'Besley of Nowhere\',serif">In another font</p>'],
  'brackets': ['Not filled in yet', '<p>[[The name of the town]]</p>'],
};
const FINE = {
  'border-in-its-colour': '<p style="border:3px solid;padding:2px;color:#b00">Words in a frame of their own colour</p><p style="outline:4px solid currentColor;color:#060;line-height:1">An outline too</p><p style="border-bottom:4px solid currentColor;line-height:.8;display:inline-block">Underlined by a border</p>',
  'turned-sticker': '<div style="background:#111;padding:40px"><span style="display:inline-block;rotate:-14deg;background:#fe3;color:#111;padding:2px 6px">Sample</span></div>',
  'drop-capital': '<style>.x::first-letter{color:#b10;font-size:4.5em;float:left;line-height:.8;padding-right:6px}</style><p class="x" style="width:260px">Dear reader, here is a letter that begins with a large red one, as a book from an old press does.</p>',
  'drop-capital-on-a-block': '<style>.x::first-letter{background:#811;color:#fff;font-size:3em;float:left;padding:4px}</style><p class="x">In it</p>',
  'border-through-its-box': '<p style="display:inline-block;border:7px solid;line-height:.55;font-size:22px;color:#036;padding:1px 4px">Listen</p>',
  'tight-heading': '<div style="background:#111;color:#fff;font-size:20px">Above it, white on black</div><h2 style="font-size:60px;line-height:.72;margin:0">TIGHT</h2><div style="background:#111;color:#fff">Below it too</div>',
  'tall-font': '<style>@font-face{font-family:Tall;src:local("DejaVu Sans"),local("Liberation Sans"),local("Arial");ascent-override:180%;descent-override:90%}</style><div style="font-family:Tall;line-height:1.1"><p style="margin:0">The first line of these</p><p style="margin:0">The second line of these</p><p style="margin:0;background:#222;color:#fff">And a dark one next to it</p></div>',
  'lines-close': `<p style="line-height:.85;font-size:40px;width:290px;margin:10px 0">Close lines, and all to be read</p>`,
  'gradient-words': '<p style="background:linear-gradient(90deg,#a00,#00a);background-clip:text;-webkit-background-clip:text;color:transparent;font-size:40px">Two inks</p>',
  'emoji': '<p>Lunch 🍞🧀 on Sunday</p>',
  'sticky-bar': `<div style="position:sticky;top:0;background:#fff">A bar that stays</div>${`<p>${two}</p>`.repeat(12)}`,
  'shelf': '<div style="overflow-x:auto;white-space:nowrap">A row of things that is pushed along with a finger, from one side to the other</div>',
  'full-width': '<div style="margin:0 -20px;padding:0 20px;background:#eee">A band from edge to edge</div>',
  'cut-with-dots': '<div style="overflow:hidden;text-overflow:ellipsis;width:150px;white-space:nowrap">These words end in three dots</div>',
  'only-four-lines': `<p style="display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;width:200px">${two} ${two}</p>`,
  'behind-the-words': '<div style="position:relative"><span aria-hidden="true" style="position:absolute;font-size:60px;color:#eee;z-index:-1">1517</span><p>Words upon a large pale number</p></div>',
  'for-readers-aloud': '<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">Only read aloud</span><a href="/" style="position:absolute;left:-9999px">Skip</a><p>.</p>',
  'skip-link-that-waits': '<div style="position:relative;height:110px"><a href="/" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);color:#888">Skip to the content</a><p style="position:absolute;left:0;top:0;margin:0;font-size:30px;line-height:1.2;color:#888">Large words where it waits<br>and more of them below<br>and a third line</p></div>',
  'label-over-picture': '<div style="position:relative;width:200px"><img src="/dark.jpg" alt="" style="width:200px;display:block"><b style="position:absolute;left:10px;bottom:10px;background:#fff">On the picture</b></div>',
  'one-over-one-hidden': '<div style="position:relative;height:40px"><p style="position:absolute;margin:0">Under it, not seen</p><p style="position:absolute;margin:0;background:#fff;width:200px;height:30px">Over it</p></div>',
  'words-on-dark-picture': '<div style="background:url(/dark.jpg);padding:20px;color:#fff;text-shadow:0 1px 2px #000">White on a dark picture</div>',
  'fonts-of-computers': '<p style="font-family:Georgia,serif">One that this machine may lack</p>',
  'wide-letters': '<p style="letter-spacing:.3em">SPACED</p><p style="writing-mode:vertical-rl">Down the side</p>',
};

const page = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><meta name="description" content="${title}"><style>*{box-sizing:border-box}body{margin:0;padding:20px;font:16px/1.5 sans-serif;color:#111;background:#fff}h1{font-size:20px}</style></head><body><h1>${title.replaceAll('-', ' ')}</h1>${body}</body></html>`;
const put = (f, what) => { fs.mkdirSync(path.dirname(path.join(at, f)), { recursive: true }); fs.writeFileSync(path.join(at, f), what); };
put('church.js', "export default { name: 'A test', url: 'https://example.org', icon: '', sharePicture: '' };");
for (const f of fs.readdirSync(KIT)) if (/^look.*\.mjs$/.test(f)) put('kit/' + f, fs.readFileSync(path.join(KIT, f)));
fs.symlinkSync(path.join(website, 'node_modules'), path.join(at, 'node_modules'), 'junction');
put('dist/dark.jpg', await sharp({ create: { width: 400, height: 300, channels: 3, background: '#23262b' } }).jpeg().toBuffer());
// A menu whose button does nothing; and a page with nothing in its head.
put('dist/index.html', page('Home', '<button aria-expanded="false">Menu</button><nav style="display:none"><a href="/">Home</a></nav>'));
put('dist/bare/index.html', '<!doctype html><html><body style="padding:20px"><h1>Bare</h1></body></html>');
// Two that only send their reader on: one to a page that is there, one to none.
const sends = (to) => `<!doctype html><title>Redirecting</title><meta http-equiv="refresh" content="0;url=${to}"><meta name="robots" content="noindex"><body><a href="${to}">On</a></body>`;
put('dist/sends-on/index.html', sends('/fonts-of-computers/')); put('dist/sends-nowhere/index.html', sends('/not-there/'));
for (const [n, [, body]] of Object.entries(FAULTS)) put(`dist/${n}/index.html`, page(n, body));
for (const [n, body] of Object.entries(FINE)) put(`dist/${n}/index.html`, page(n, body));

let bad = 0;
const ok = (what, yes, more = '') => { if (!yes) bad++; if (!yes || process.argv.includes('--all')) console.log(`${yes ? 'ok  ' : 'FAIL'} ${what}${yes ? '' : ': ' + more}`); };
const run = (...args) => { const r = spawnSync(process.execPath, ['kit/look.mjs', '--no-build', ...args], { cwd: at, encoding: 'utf8' }); if (r.status !== 0) { console.log(r.stdout, r.stderr); process.exit(1); } return JSON.parse(fs.readFileSync(path.join(at, 'look/report.json'), 'utf8')); };
const said = [];
const names = [...Object.keys(FAULTS), ...Object.keys(FINE)].map((n) => `/${n}/`);
// Named in handfuls: a run without names takes pictures of the first 40 pages only.
for (const some of [['/', '/bare/', ...names.slice(0, 30)], names.slice(30)]) for (const f of run(...some)) for (const where of Array.isArray(f.on) ? f.on : Object.keys(f.on)) said.push([where.split(' ')[0], f.kind, f.what, f.at]);
// Hundreds of sermons: not every page is measured, and the ones that differ are. Each fault here is on one page alone.
const many = path.join(at, 'dist/sermons/sermon'), odd = { 57: ['the longest title', 'A title with a very great number of words in it that goes on for longer than all others', 'Romans 1'], 111: ['the longest passage', 'Short', 'Romans 1:1 to 16:27, and 1 Corinthians 1'], 173: ['no passage', 'Short', ''], 209: ['no picture', 'Short', 'Romans 1', true] };
for (let i = 1; i <= 260; i++) { const [, title, passage, bare] = odd[i] || ['', 'Short', 'Romans 1']; put(`dist/sermons/sermon/n${String(i).padStart(3, '0')}/index.html`, page(title, `${bare ? '' : '<meta property="og:image" content="/pictures/x.jpg">'}<p class="passages"><a href="/">${passage}</a></p>${odd[i] ? '<div style="width:3000px">Wide</div>' : ''}`).replace('<a href="/"></a>', '')); }
put('dist/pictures/x.jpg', fs.readFileSync(path.join(at, 'dist/dark.jpg'))); put('dist/sermons/index.html', page('Sermons', ''));
const about = (n) => said.filter(([w]) => w === `/${n}/`);
for (const [n, [kind]] of Object.entries(FAULTS)) ok(`${n}: found`, about(n).some(([, k]) => k === kind), about(n).map((f) => f.slice(1).join(' = ')).join(' | ') || 'nothing was said');
for (const n of Object.keys(FINE)) ok(`${n}: let alone`, !about(n).length, about(n).map((f) => f.slice(1).join(' = ')).join(' | '));
const whole = run('--no-pictures');
{ const wide = whole.filter((f) => f.kind === WIDE).flatMap((f) => Object.keys(f.on)); for (const [i, [what]] of Object.entries(odd)) ok(`of 260 sermons, the one with ${what} is measured`, wide.includes(`/sermons/sermon/n${i.padStart(3, '0')}/`)); }
ok('a fault far down is marked where it is', about('written-over-far-down').some(([, k, , at]) => k === OVER && at[1] > 4000), JSON.stringify(about('written-over-far-down')));
ok('a menu that does not open: found', said.some(([w, , what]) => w === '/' && /Enter on its button/.test(what)));
for (const what of ['no <title>', 'no description', 'no lang', 'viewport']) ok(`${what}: found`, about('bare').some(([, , w]) => w.includes(what)));
{ const all = whole.flatMap((f) => (Array.isArray(f.on) ? f.on : Object.keys(f.on)).map((w) => [w.split(' ')[0], f.what])), on = (n) => all.filter(([w]) => w === `/${n}/`).map(([, what]) => what);
  ok('a page that only sends on: let alone', !on('sends-on').length, on('sends-on').join(' | ')); ok('a page that sends on to nowhere: found, and only that', on('sends-nowhere').length === 1 && on('sends-nowhere')[0].includes('/not-there/'), on('sends-nowhere').join(' | ')); }
// What it takes, said without a look; and what it does not know, refused without one.
{ const ask = (...a) => spawnSync(process.execPath, ['kit/look.mjs', ...a], { cwd: at, encoding: 'utf8', env: { ...process.env, PLAYWRIGHT_DIR: '' } }), looked = () => fs.statSync(path.join(at, 'look/report.json')).mtimeMs, before = looked();
  for (const a of ['--help', '-h']) { const r = ask(a); ok(`${a} says what it takes`, r.status === 0 && ['--no-build', '--no-pictures', '/visit/'].every((x) => r.stdout.includes(x)), r.stdout + r.stderr); }
  for (const a of [['--no-picture'], ['--no-build', '--fast'], ['visit/']]) { const r = ask(...a); ok(`${a.join(' ')} is refused, by name`, r.status === 1 && r.stderr.includes(`Not known here: ${a.at(-1)}.`), r.stdout + r.stderr); }
  ok('neither looked at anything', looked() === before); }
console.log(`the report: ${Object.keys(FAULTS).length + 6} faults and ${Object.keys(FINE).length + 1} things that are none, ${bad} wrong`);
console.log(`The pages are in ${at}`);
process.exit(bad ? 1 : 0);

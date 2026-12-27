# light

Night blue and stained glass: every sermon has a leaded window of its own, drawn by the website, and the preached word comes first.

**How it is put together**

- The first page opens on a verse and the newest sermon beside its window, with the four before it and a search box below. Then Sunday, the five beliefs, the elders and staff, and the week, all on white.
- **Nobody has to draw a window.** `src/windows.js` chooses its emblem from the words in a sermon's title, then from its topics: a cross, a crown, a book, a fountain, a shield for faith (Ephesians 6:16), an anchor for hope (Hebrews 6:19), and
  others. A sermon that matches none takes one in turn, by its week, and keeps it. The passage stands at its foot.
- Every inner page opens as a sermon does: its window at the left, its name and a verse at the right. The page says which emblem: wheat for the Lord's Table, a vine for church life, a sheep for the elders, who keep God's flock.
- `/life/` goes through the week a day at a time. `/what-we-believe/` gives each belief its emblem, the words of Scripture it rests on, and a sermon.
- Four short names in the menu, always in view: there is no menu button on a phone.
- Vollkorn for headings, Figtree for the rest. The colors of the glass are in `windows.js`, all others at the top of `site.css`.

## What hangs together

- **The windows:** `windows.js` (which emblem, which glass), `Window.astro` (the drawing), `Emblem.astro` (what is in the middle). A new emblem needs a line in `emblems`, a color in `GLASS_OF`, and its drawing. Used on the first page, in
  `Opening.astro`, and by `emblemOfBelief` for the beliefs on the first page and `/what-we-believe/`.
- **`Opening.astro`** is the top of every inner page and of every sermon, in `src/pages/sermons/[...path].astro`.
- **The times:** `church.js` has Sunday's, `src/facts.js` the rest. The services keep their `key`, `school` and `worship`: `facts.js` finds them by it, and the first page, `/sundays/` and `/life/` use them.
- **The week on `/life/`** is made from the `day` of each thing in `facts.js`. One without a day, under `life`, stands on Sunday; under `outreach`, it stands in "Beyond our walls".
- **Beliefs:** each names a sermon by its folder; one that does not exist is left out and does no harm. The verse of each is in `what-we-believe.astro`, by the belief's `id`.
- **`id`s in `facts.js`** are the places on `/life/` and `/what-we-believe/` that the first page links to.
- **`/leaders/`** is not in the menu, so that it stays on one line on a phone. The first page and the footer lead to it. With more than four names, use `kit/Menu.astro`.
- **That everything is generated** is said in the strip (`testChurch` in `facts.js`), the footer, `/about/`, the sermon layout, and the small lines with the class `sample`. A real church takes all of them out.
- `Mark.astro` is the logo, in the header and the footer.

**What a church needs for it.** Sermons, with titles and passages: the first page is built on the newest five. With fewer it shows those, and with none only the verse. Few photographs are needed, because the glass is the color: the
congregation singing, a meal, and portraits taken alike are enough to begin.

**What it would suit.** A church where preaching is at the center and a new sermon comes every week. The windows are plain emblems, with no figures in them.

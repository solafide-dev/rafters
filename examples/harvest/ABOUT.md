# harvest

Wheat gold and deep green-blue: verses of harvest over a great painting of one, and after each the church's own people doing what the verse says.

**How it is put together**

- The pictures of harvest are pieces of one painting, *The Harvesters* by Pieter Bruegel the Elder (1565), which is in the public domain. `src/photos/CREDITS.md` says where the scan is from.
- The first page opens on the whole of it and "Give thanks to the LORD, for He is good". Then a piece and a verse go before each part: harvesters eating, and the fellowship meal; reapers in the wheat, and the food pantry and missionaries;
  sheaves, and the newest sermon. The painting says what the verse says, and the photograph beside it shows it in the church.
- Every inner page opens on a piece of harvest, with its name and a verse below. So do the sermon pages, on a lower one.
- White sheets, thin rules, large quiet type: Alegreya throughout, in italics for Scripture. The colors are the painting's: the far shore, the shade, the wheat.

## Your own photographs, or no pictures at all

A church does not need the painting. `src/scenes.js` lists the six pieces by name, and every page takes them from there. For each one, any of three:

1. **Keep the painting.** It is free for anybody to use. Keep `CREDITS.md`, and `painting` in `scenes.js`, which names it at the foot of every page. `npm run look` goes on listing these pictures as the example's: that is right, and may stay.
2. **Put in a photograph of your own**: a field near the church, an orchard, a vegetable garden, a table being laid. At least 2400 pixels wide, with nobody's face near the edge. Put it in `src/photos/`, write its name after `src`, and change its
   `alt` and `at`. The verses stay; change one only when your picture says something else.
3. **Leave `src` empty** (`src: ''`), and the website draws the harvest in that place: `draw` says which view, a field, wheat from near, or sheaves, and `sky` a morning, noon or evening one. Nothing else is needed: with all six empty it is still a harvest website, from the first page to the sermons.

They can be mixed, a photograph here and drawn wheat there. When none of the painting is left, write `export const painting = null;`, and delete its files and the first part of `CREDITS.md`. The church's photographs beside the verses are
always its own: its door, its table, its pantry, its pulpit.

## What hangs together

- **The harvest:** `scenes.js` (which pictures), `Harvest.astro` (shows one, or draws it), `Scene.astro` (one with a verse over it), `Top.astro` (one at the top of a page). Its height is set where it is used, by the class `harvest`.
- **A verse and the part after it** belong together on the first page. When a part goes, its `<Scene>` goes too. The one about the sermon is left out by itself when there are no sermons.
- **The times:** `church.js` has Sunday's, `src/facts.js` the rest. The services keep their `key`, `school` and `worship`: `facts.js` finds them by it, and the first page and `/sundays/` use them.
- **Beliefs:** each names a sermon by its folder; one that does not exist is left out and does no harm. The verse of each is in `what-we-believe.astro`, by the belief's `id`.
- **`id`s in `facts.js`** are the places on `/life/` that the first page links to.
- **That everything is generated** is said in the strip (`testChurch` in `facts.js`), the footer, `/about/`, the sermon layout, and the small lines with the class `sample`. A real church takes all of them out.
- `Logo.astro` is the logo, in the header.

**What a church needs for it.** Photographs of people doing things together, above all a shared meal and some work for others, and portraits. For the harvest itself, nothing: see above.

**What it would suit.** A church in farming country or a small town, or any church known for its table and its care for neighbors.

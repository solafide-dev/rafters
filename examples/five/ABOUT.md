# five

The five beliefs of the Reformation as the five ribbons of the pulpit Bible: each has a color, and each is shown in something the church does.

**How it is put together**

- The first page opens on the open pulpit Bible with five ribbons hanging over it, blue, gold, red, purple and green. Each leads to its own band below: the belief in large words on its color, and beside it a photograph and a line that begins
  "So we": so we read it, so we give, so we pray, so we preach him, so we worship.
- `/life/` is sorted the same way, by what each belief leads the church to do, below a plain list of the week. `/what-we-believe/` gives each belief the words of Scripture it rests on and a sermon.
- Every other page has one ribbon at the top, in the color that fits it. On `/sundays/` a ribbon runs down beside the order of worship.
- A sermon on one of the five has its color behind the title. Any other sermon has blue.
- Libre Franklin throughout, large and heavy, on white. The five colors are deep enough to carry white words; keep them so if you change them.

## What hangs together

- **The five:** `src/five.js` takes the beliefs from `src/facts.js` and adds to each its ribbon, photograph, verse, "So we" line, links, and `things`: the `id`s of what `/life/` shows below it. The color of each is `--r-` and its `id`, in `site.css`.
  Used by the first page, `/life/`, `/what-we-believe/`, the sermon layout, and the colored line above the footer.
- **Something new in the church's life** goes in `facts.js`, and its `id` under `things` in `five.js`. One that is in no `things` is not on `/life/`, though the week's list links to it.
- **More or fewer than five:** the row of ribbons is drawn for five (`.ribbons a:nth-child` in `index.astro`, `nav` in `what-we-believe.astro`, `.edge` in `Page.astro`). A church that says it otherwise, in three or in six, changes those too.
- **`Top.astro`** is the top of `/leaders/`, `/life/` and `/about/`: a name, a verse, and which ribbon. `.tail` in `site.css` cuts the end of every ribbon.
- **The times:** `church.js` has Sunday's, `facts.js` the rest; `week` there puts both in order. The services keep their `key`, `school` and `worship`: `facts.js` finds them by it.
- **Beliefs and sermons:** each belief names a sermon by its folder. One that does not exist is left out and does no harm.
- **That everything is generated** is said in the strip (`testChurch` in `facts.js`), the footer, `/about/`, the sermon layout, and the small lines with the class `sample`. A real church takes all of them out.
- `Logo.astro` is the logo, in the header.

**What a church needs for it.** That it holds these five, and can say in a line where each is seen in its life. A photograph of its own Bible on its own pulpit, one photograph for each of the five, and portraits. The opening needs a picture with
plain space above the Bible, for the ribbons.

**What it would suit.** A Reformed or Presbyterian church that wants its beliefs, and what comes of them, to be the first thing a visitor sees.

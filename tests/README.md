# Tests

```sh
npm install --prefix tests && npx --prefix tests playwright install --only-shell chromium     # once
export PLAYWRIGHT_DIR="$PWD/tests"

node tests/start.mjs                  # beginning a website: what is kept, what is left of an example, the site map, map links, both forms of sermon pages
node tests/examples.mjs               # every example starts, builds, passes the next test, and has nothing in the report. Or name some
node tests/sermons.mjs FOLDER         # in a website that was built: search, players, transcripts, passages, printing
node tests/look.mjs FOLDER            # the report: finds each fault put there on purpose, and leaves alone what only looks like one
```

`FOLDER` is a website begun with `start.mjs`. Each opens one browser and closes it, so run them one after the other on a small machine. They work in folders of their own among
the system's temporary files, say where, and leave them there to be looked at.

When the report says something that is not so, put the page that did it in `FINE` in `look.mjs`; when it misses something, in `FAULTS`. Then mend it.

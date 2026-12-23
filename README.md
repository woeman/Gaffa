# Gaffa

A phone-sized morning page that opens on the news. Below that: insurance, words and facts, puzzles, comics, pictures, a guitar riff, a radio and a little football.

- `index.html` is the page. There is no build step. When a file in `js/` or `css/` changes, raise the `?v=` numbers in it together, so phones never mix old and new files.
- `js/` holds the code and the hand-written data, `css/` the four looks, `art/` the pictures, `guitar/` the sounds.

## The news

- `js/news.js` reads the stories that [Lull](https://github.com/woeman/lull) publishes each morning at `https://woeman.github.io/lull/data/daily/`: `index.json`, the newest `YYYY-MM-DD.json`, and `markets.json` if it is there. Gaffa has no API key and must never have one.
- Two shapes work. One story in the file's top level (the first version), or a `stories` list of up to four with a `long` read each. `docs/daily-news.md` in the Lull repository describes the fields.
- The home page shows the lead with its picture, then a row for each other story. A story about a death or an injury never gets a picture. Each price in `markets.json` is drawn with its past year (`year`, one value a week) and a dashed average (`yearAverage`); without those it is just the figure.
- Lenses come from `frameworks` and `spotlight`, inside each story or at the top of a one-story file. The lead shows them open, the others behind a "Lenses" row, and a story without any shows nothing. On a story about a death or an injury they start closed.
- Everything fetched is shown as plain text. Links must be https. Pictures come only from Lull's `data/daily/art/`, and a story about a death or an injury runs without one.
- The page always says which day the stories are from. If they cannot be reached it shows the last copy saved on the phone, and failing that the hand-written items.
- `index.html?sample=news` shows four sample stories from `tools/sample-news/`.
- The Japan, Korea and insurance items in `js/data-daily.js` and `js/data-insurance.js` were looked up by hand on 23 December 2026, like the football, and do not update.

## Installing it as an app

- `manifest.webmanifest`, `icons/` and `sw.js` let phones and computers install the page. `js/install.js` is the "Get the app" page.
- `sw.js` always asks the network first and only falls back to its saved copy, so a new version shows at the next opening. It never keeps the news. An app left open checks for a new version when someone comes back to it, by comparing the `?v=` numbers in `index.html`, so raise them with every change.
- `icons/icon.svg` is the icon, and `icons/icon-small.svg` is the same drawing with fewer, thicker lines for browser tabs. The 512, 192 and 180 pixel PNGs come from the first and the 48 from the second.

## The rest

- `js/data-insurance.js` holds the insurance page: famous losses, odd policies, history, a quiz, trade words and made-up sites to look over. Every real item keeps its source beside it. `serious: true` means people were hurt or killed, so it is told without jokes and stays out of the orb. Nothing from the news goes in the orb either.
- `js/data-daily.js` holds the daily cards and quizzes. `docs/daily-sources.md` has the source of each newer one.
- `js/comics.js` holds the comics. A strip that lists three pictures in `art` (saved as `art/comics/<strip id>/1.webp` to `3.webp`, 1080 by 930, no lettering) shows them with its words as real text. Without pictures it shows a stand-in drawing.
- `js/radio.js` and `music/` are the radio: eight slow instrumentals, off until turned on. Credits are in `music/CREDITS.md`.
- Scores, notes, names and pictures stay on the phone that uses it. Never commit personal notes or API keys here.

Guitar sounds are from GeneralUser GS by S. Christian Collins (licence in `guitar/`).

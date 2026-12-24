# Gaffa

A phone-sized morning app. It opens on a big orb with the day's headline under it. A bar along the bottom leads to the news, insurance, things to play, and everything else: comics, pictures, a guitar riff, a radio and a little football.

- `index.html` is the page. There is no build step. When a file in `js/` or `css/` changes, raise the `?v=` numbers in it together, so phones never mix old and new files.
- `js/` holds the code and the hand-written data, `css/` the four looks, `art/` the pictures, `guitar/` the sounds.

## Pages, cards and the orb

- `js/pages.js` holds the bottom bar (`TABS`), the one orb at the top of every page, and `deck()`, which shows a page as cards: one at a time, with Back, a count and Next. The card number is in the address (`#news/2`), so coming back from a story returns to it. Swiping sideways, or the arrow keys, turns the card, and past the last card moves along the bar. Every swipe also has a button.
- The first page must fit the screen without scrolling. Other pages are kept short, and only a full story, a lens, the settings and the long lists should need much scrolling.
- A page belongs under a tab through `UNDER` in `js/pages.js`. Anything not listed is under More. If insurance is switched off, its tab goes too.
- `js/surprise.js` is what a flick of the orb brings up: a word, an idiom or a fact from Lull. Nothing repeats until everything has been out once, apart from the word and idiom of the day, which can each turn up once a day. Three times in four it picks from the topics ticked under "What you like"; with none ticked it mixes everything. An interest that is switched off takes its topic with it.
- `js/data-lull-facts.js` is a fixed copy made by `node tools/lull-facts.mjs ../lull` from Lull's almanac and its live stations. Each station fact keeps its source. Do not edit it by hand.
- `tools/fit.html` opens every page at 390 x 844, 360 x 640 and 1280 x 800, in all four looks and text sizes, and lists anything that does not fit, along with checks on the orb, the cards and the keys. It takes about three minutes; `?quick=1` tries the small phone only. Run it before each release.

## The news

- `js/news.js` reads the stories that [Lull](https://github.com/woeman/lull) publishes each morning at `https://woeman.github.io/lull/data/daily/`: `index.json`, the newest `YYYY-MM-DD.json`, and `markets.json` if it is there. Gaffa has no API key and must never have one.
- Two shapes work. One story in the file's top level (the first version), or a `stories` list of up to four with a `long` read each. `docs/daily-news.md` in the Lull repository describes the fields.
- The first page shows the lead's headline. The News page has a card for each story, then the day's comic if there is one, then the prices, two to a card. A story about a death or an injury never gets a picture, and one about an evacuation only gets a drawing made for it. Each price in `markets.json` is drawn with its past year (`year`, one value a week) and a dashed average (`yearAverage`); without those it is just the figure.
- Lenses come from `frameworks` and `spotlight`, inside each story or at the top of a one-story file. A story's own page shows its main lens (`spotlight.lens`) open, with a menu for the others. On a News card they are folded behind "Look through a lens". A story without any shows nothing.
- `comic` in the day file is the daily comic: a title and three `panels`, each with a `file` (1080 by 930, the top quarter empty), `alt`, `who` and `says`. It shows after the stories on the News page and first on the Comics page, which keeps the last one, with its date, on days without. A comic with a piece missing, one about a sad story, or one whose pictures will not load is left out.
- Pictures whose names start with a date were drawn by AI for that day. The rest are old engravings from The Cedent. The page credits each kind.
- Everything fetched is shown as plain text. Links must be https. Pictures come only from Lull's `data/daily/art/`.
- The page always says which day the stories are from. If they cannot be reached it shows the last copy saved on the phone, and failing that the hand-written items.
- `js/bubble.js` is Bubble Gauge, a daily look at whether AI is in a bubble, on a News card and a page of its own. It reads `bubble.json` from the same place, and Lull's `docs/bubble-gauge.md` has the rules. `js/bubble-art.js` and `css/bubble-art.css` are copies of Lull's. `index.html?bubble=test#bubble` shows a saved day.
- The chart of the day is `js/daychart.js`. It reads `chart-of-the-day.json`, which Lull makes each morning from public figures (`docs/daily-charts.md` there), and shows the day's chart with one surprising true thing about it: last but one on the News page, and on its own page from More and the Menu. `js/chart.js` and `css/chart.css` do the drawing and are copies of Lull's `chart-draw.js` and `chart-draw.css`, so change them there first. The figures and the sentence are never written by AI.
- `index.html?sample=news` shows four sample stories, one with all eight lenses, and a comic from `tools/sample-news/`.
- The Japan, Korea and insurance items in `js/data-daily.js` and `js/data-insurance.js` were looked up by hand on 23 December 2026, like the football, and do not update.

## Installing it as an app

- `manifest.webmanifest`, `icons/` and `sw.js` let phones and computers install the page. `js/install.js` is the "Get the app" page.
- `sw.js` always asks the network first and only falls back to its saved copy, so a new version shows at the next opening. It never keeps the news. An app left open checks for a new version when someone comes back to it, by comparing the `?v=` numbers in `index.html`, so raise them with every change.
- `icons/icon.svg` is the icon, and `icons/icon-small.svg` is the same drawing with fewer, thicker lines for browser tabs. The 512, 192 and 180 pixel PNGs come from the first and the 48 from the second.

## The rest

- `js/data-insurance.js` holds the insurance page: famous losses, odd policies, history, a quiz, trade words and made-up sites to look over. Every real item keeps its source beside it. `serious: true` means people were hurt or killed, so it is told without jokes. Nothing from the news or the insurance pages goes in the orb.
- `js/data-daily.js` holds the daily cards and quizzes. `docs/daily-sources.md` has the source of each newer one.
- `js/words.js` is Full Circle (make words from nine letters, always with the middle one) and `js/allotment.js` is The Allotment (find the words that fit a clue, and the path that runs between two sides and names what they share). Both read `data/words.json`, fetched when one is first opened. Boards are saved by name, so the list can change without breaking them.
- `data/words.json` is made by `tools/make-words.mjs` from `tools/circle-words.txt`, `tools/allotment-themes.txt` and SCOWL, a free word list by Kevin Atkinson and others, in British and Australian spellings. Its licence is `data/LICENSE-SCOWL.txt` and must stay with the list. `tools/not-words.txt` holds the words left out. To add a theme or a nine-letter word, edit those files, run the tool, then `node tools/check-words.mjs`, which checks every puzzle on its own.
- `js/data-books.js` holds the book of the week: 26 books, each with an economist, a philosopher, a psychologist or another thinker who fits it. `js/books.js` shows them, `css/books.css` styles them and `docs/book-sources.md` has the sources. A new one comes out each Monday, by the phone's clock, starting with the week of 21 December 2026, and after the last it goes back to the first. Add new books at the end, so the order of the others does not move.
- `js/comics.js` holds the comics. A strip that lists three pictures in `art` (saved as `art/comics/<strip id>/1.webp` to `3.webp`, 1080 by 930, no lettering) shows them with its words as real text. Without pictures it shows a stand-in drawing.
- `js/radio.js` and `music/` are the radio: eight slow instrumentals, off until turned on. Credits are in `music/CREDITS.md`.
- Scores, notes, names and pictures stay on the phone that uses it. Never commit personal notes or API keys here.

Guitar sounds are from GeneralUser GS by S. Christian Collins (licence in `guitar/`).

# Gaffa

A phone-sized morning page: football, insurance, words and facts, puzzles, news, comics, pictures, a guitar riff and a radio.

This is a first prototype. Football and news were looked up by hand on 23 December 2026 and do not update.

- `index.html` is the page. There is no build step.
- `js/` holds the code and the day's data, `css/` the four looks, `art/` the pictures, `guitar/` the sounds.
- `js/data-insurance.js` holds the insurance page: famous losses, odd policies, history, a quiz, trade words and made-up sites to look over. Every real item keeps its source beside it. `serious: true` means people were hurt or killed, so it is told without jokes and stays out of the orb.
- `js/radio.js` and `music/` are the radio: eight slow instrumentals, off until turned on. Credits are in `music/CREDITS.md`.
- Scores, notes, names and pictures stay on the phone that uses it. Never commit personal notes or API keys here.

Guitar sounds are from GeneralUser GS by S. Christian Collins (licence in `guitar/`).

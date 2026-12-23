# Gaffa | The five-minute test

**Open on Hull v Liverpool.** Two followed sides meet, the game falls on different dates in England and Australia, and the comic has a joke about exactly that. That is an edition. At present the front page spends its best space explaining how to change itself.

[Eight illustrated alternatives and the recommended look](ART-DIRECTION.md)

## What I checked

Live GitHub Pages in a 390 × 844 browser viewport, then source at f304eeb on main. Walked the three welcome steps, Home, Menu and every destination in the route table (js/app.js 217–218). Opened Built for you, Football, Today’s cards, Puzzles, News, Engineering, Comics, Pictures including What’s this?, Guitar, Settings, About and The desk. Opened Five Letters, both Sudoku sizes, Kakuro, Five questions, Capitals and The Deep through its first prompt. Compared all four home designs at Largest and checked Normal. This was browser emulation, without a physical handset, assistive technology or a timed reader study. I did not complete every game, test audio, use a personal image, reset data or verify external reporting. The fixed 23 December edition and samples are intentional. Predictions below are editorial judgement.

## The first two minutes

- **0–15 seconds.** “One page for your mornings” is clear. Bigger text and Skip are useful. The empty note immediately sends someone to The desk to finish assembling their own welcome. Hide that space until there is a note.
- **15–50 seconds.** Eleven interests and four teams look like homework. The verbs are easy but there is no evidence yet for deciding whether The Deep deserves a tick. First likely exit, partway down the list. Default to the prepared edition with a single “Change what I see” link.
- **50–75 seconds.** The build animation lists Liverpool, the orb and four topics. It looks like three clubs have gone missing. Then a second confirmation is required. Skip the animation and open the edition.
- **75–120 seconds.** Home and Menu are obvious. Surprise me is the strongest invitation. “Keep this one” concerns the style, and tapping Liverpool edits preferences when the natural expectation is fixtures. Second likely exit, after the first accidental edit. At Normal I could see the two sides but no kick-off. At Largest even the teams were below the fold. The first visit risks ending before the first useful fact.

**Proposed five minutes.** 30 seconds for the fixture and comic, 90 for one reported event and one decision, 150 for a puzzle, 30 for a dry closing line. The rest can wait in Menu. At 390 × 844 with Largest selected, require both clubs, local day and time, and a clear next action without scrolling. Keep the UK date attached even when the line wraps.

## Ease of use

- Keep the 19 / 22 / 26 px root sizes and generous 1.5 body leading. The two As cycle straight from Largest to Normal (js/app.js 214). Open a three-choice sheet with a check beside the current size. Put the same control on Welcome.
- Home, Aa and Menu measured 54 px tall at Largest. Keep the labelled top bar and bottom Back to home. Both Home routes worked. Add “All puzzles” during play so the only visible escape needn’t be a trip back through the front page. Preserve a return position when opening a story.
- The menu’s explanations are useful for The Deep and Pictures. Group the twelve rows into Read, Play and Settings. Move About and setup tools into Settings. Replace “Built for you” with “Choose topics”. Team names should open team details.
- Contrast on solid panels is strong. Calculated primary / secondary text against each CSS solid colour (css/gaffa.css 25–42) gives Swiss 18.0 / 8.8, Ink 13.9 / 7.4, Glass 12.2 / 8.9 and Archive 15.3 / 9.4 to one. These are colour-pair checks only. Test textures, disabled keys and outlines separately. Add a visible mark for a correctly placed letter alongside the colour.
- Five Letters at Largest leaves only the first keyboard row visible below the empty grid. Keys measured 33 × 79 px. Tall keys still invite sideways misses. Collapse instructions after first use, offer the phone keyboard and keep the active row visible above it. Keep Quick Sudoku as the default. Full has roughly 38 px per cell, so highlight the active row and column and allow correction without penalty.

## What earns a place

| Section | Editorial decision |
|---|---|
| Football and Comics | Keep both local and English clocks, scarves and No spoilers. Pair the fixture with “Which means I cannot lose. Or win.” That earns more affection than a greeting. On quiet days show the nearest game once, then one compact line per remaining club. |
| News and markets | Lead with one dated, sourced Japan or Korea item. Separate the reported event, a plausible exposure and the missing evidence. Do not speculate about fault after a fatality. Show an index move only when there is a useful comparison or consequence. |
| Engineering | Keep the voltage bench. Make a prediction before switching 33 to 132 kV, then explain the sixteenfold loss reduction at the stated assumptions. Drop the screwdriver introduction. The Buchholz paragraph works as a reveal after an alarm history. As a lead it reads like revision. |
| Cards | Keep the Swiss soldiers behind “nostalgia” and the office translation ending “nobody has started”. Retire obvious idiom definitions such as “elephant in the room” from the lead. One strong card beats four categories to browse. |
| Puzzles | Promote one unfinished or short game. Keep The Deep for the pleasure of dredging up an obscure answer. Tell people it checks a finite answer list. Capitals and general knowledge belong on the shelf. Cut the weekly comparison and run from the morning. |
| Guitar and Pictures | Keep Play it and Slower together with the tab. Feature the riff once a week and let it stay available. Postcards are an occasional tool. Move them off Home. |
| About, The desk and check-in | Project provenance and setup belong off the reading path. Remove the mood survey and free text. A direct “More from Korea” on a story makes the effect obvious. Keep the finite closing line. |

## The four looks

**Swiss** holds together best in daylight. The red action, striped sphere and tight black nameplate have a common graphic language. Loosen the lettering just enough to separate the f pair. Shrink the sphere to a section mark.

**Ink** is the best reading surface for a longer case. The warm paper, black wash and book face work together. The outlined pills look borrowed from a settings screen. Use simple ruled story links and keep texture out of small print.

**Glass** is a coherent night option. The submerged sphere and mint button make sense with The Deep. The hairline title loses presence beside the heavy buttons. Give it one more weight and keep the glow outside text.

**Archive is weakest.** The planet promises astronomy, the display serif promises a rare book, and the typewriter buttons promise a filing system. At Largest the interest row starts with a lone Liverpool chip. Keep the dark ground and brass. Replace the planet with a small engraved stand, restrict mono to dates and scores, use one readable face for actions and remove the chips. Make a chosen look persist by default. Offer daily rotation as an opt-in.

## Ten insurance pieces worth arguing over

Use fictional cases. One question, a reveal with the strongest counterargument and a short list of evidence that could change the answer. No score for agreeing with the editor.

1. **Two feeds, one trench.** A plant claims independent power. Show two incomers, then reveal a shared cable crossing. Ask which drawing to request before crediting redundancy. Compare source diversity with physical separation.
2. **The spare that fits on paper.** A transformer can arrive in six weeks. The route survey is four years old. Ask for the earliest credible restart. Reveal a bridge restriction, foundation work and commissioning slots on a timeline.
3. **The dry factory.** A flood misses the works and closes the only approved supplier. Put a named supplier extension beside an unnamed one. Ask which address, trigger and sublimit need checking before discussing the loss.
4. **One wall, two estimates.** Draw a warehouse split by a rated wall. Ask for two loss scenarios. Reveal conveyors through the wall and a door test record. Invite a revised estimate and identify the decisive assumption.
5. **The misleading restart.** A line returns at 60% after eight weeks. Reveal finished stock, a seasonal peak and customer requalification. Ask when lost sales actually begin and which bottleneck governs recovery.
6. **The expensive cheap fix.** Offer temporary production for 40,000 per week against 65,000 of threatened weekly gross profit. Reveal only half the output can be saved. Compare the avoided loss with cost, then inspect the fictional extra expense wording.
7. **A port in common.** Plot three apparently unrelated risks on a bay. Reveal one container terminal and shared substation. Ask which accumulations a postcode report missed and where double counting might creep in.
8. **Renewal by blind auction.** Present two years of identical sums insured and a smaller premium. Reveal exchange rates, imported machinery and debris costs. Ask for a bridge from reported to like-for-like exposure before calling the change a discount.
9. **The unnoticed occupancy change.** Compare survey photos a year apart. Same roof, taller racks, different packaging. Ask which protection assumption now needs fresh evidence. Reveal the storage schedule beside the design basis.
10. **Seventy-two hours.** Put two shocks and a later fire on a clock. Supply two invented event clauses. Let the reader slide the window, count deductibles and identify what still depends on causation.

## Three reasons to return

1. **First whistle.** The next local kick-off, one spoiler-safe reveal and a single line from the touchline. End it there.
2. **One more fact.** Ask “Would you still count both feeds?” One tap reveals the trench and the alternative interpretation. No submission required.
3. **Last square.** Offer one quick grid or resume yesterday’s unfinished one. Finish with a deadpan line. No countdown, missed-day message, points debt or reminders.

## Faults and reproduction

**Reproduced in the live browser**

| Steps | Observed and expected | Source at reviewed commit |
|---|---|---|
| Sudoku → Full → New puzzle → Fill one for me → Home → Puzzles → Sudoku | The new board showed 6, 2, 8 as its first visible digits after the hint. It reopened on the original 5, 2, 3 board. Resume the chosen seed and values. | js/puzzles.js 90–93, 101–105. The slot is keyed by seed but entry always starts the daily seed. |
| Kakuro → New puzzle → Fill one for me → Home → Kakuro | The first across sum changed from 7 to 24, then reverted to 7. Keep the selected puzzle index with its cells and separate daily from extra boards. | js/puzzles.js 111–113, 131–135. Same daily reset, different key. |

**Source findings with test steps, not live reproductions**

- Five Letters → use six unsuccessful guesses. The loss panel also prints “That is worth 50 points” even though only a win calls the award function. Gate the note on a win and show the actual points added. See js/puzzles.js 3–5, 51, 63.
- Five Letters → finish the daily word → Another word → type two letters on a different word → Home → reopen. A single saved slot is replaced when the word changes and the extra selection is local. Persist the selected word separately. See js/puzzles.js 41–45, 53, 63.
- Home → What’s on your plate? → Machinery or Storm or flood → open News. The confirmation says the topic gets priority but neither option can contribute a topic weight. Only Earthquake, Fire and Storage are mapped. Disable unsupported choices or map them before promising a change. See js/app.js 114, 127–129.

## Cut first

Delete the staged build, empty-note instructions, theme sales pitch, editable topic strip, six-game directory on Home, score comparison, screwdriver joke and end-of-page questionnaire. Keep the orb as the icon on Surprise me. Give it no instruction paragraph. The test for a new module is which existing minute it replaces.

## Top ten changes

| Rank | Change | Why it matters | Size | Page |
|---|---|---|---|---|
| 1 | Put the fixture and local kick-off above the fold at Largest | Delivers the answer on opening | Medium | Home |
| 2 | Open the prepared page immediately | Removes fifteen initial decisions and a wait | Small | Welcome |
| 3 | Persist active boards and extra words separately | A trip Home must never erase work | Medium | Sudoku, Kakuro, Five Letters |
| 4 | Publish one evidence-led case with a reveal | Gives the brief a distinctive reason to return | Large | News, Engineering |
| 5 | Show one puzzle with Resume and a shelf link | Reduces choice and scrolling | Medium | Home, Puzzles |
| 6 | Keep the active guess and keys together | Makes large text playable | Medium | Five Letters |
| 7 | Move topic editing into Settings and open teams on tap | Prevents accidental preference changes | Medium | Home, Menu |
| 8 | Put the strip beside its fixture and cut empty blocks | Makes the humour land while the context is fresh | Small | Home, Comics |
| 9 | Keep one look and show explicit size choices | Preserves familiarity each morning | Small | Settings, top bar |
| 10 | Remove unsupported check-in promises and misleading points copy | Keeps feedback trustworthy | Small | News, Five Letters |

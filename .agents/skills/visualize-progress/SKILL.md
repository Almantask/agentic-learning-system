---
name: visualize-progress
description: >-
  Updates the animated kingdom website in progress-site/ after learning activity:
  castles grow or get repaired after study, and fall under attack after ignored pings.
  Use whenever a study session, Feynman debrief, or concept review finishes, whenever
  the weekly study ping fires or turns out to have been ignored, and when the user
  asks to see or update their progress or kingdom.
---

# Visualize Progress Skill

`progress-site/` has one page per syllabus: `leadership.html`, `projects.html`, `ai.html`. Each is an animated fantasy kingdom with the state of that kingdom underneath: population, happiness, castle, threat, and recent events. The page never lists topics or what was learned; that stays in the vault.

Two things are kept apart:

- **How well the kingdom is doing follows from facts.** `scripts/kingdom.py` works it out from logged sessions and pings. Never edit `data/` by hand, and never soften or exaggerate it.
- **What the change looks like is not scripted.** You invent something new every time, so the learner has something to explore.

## Rules of the Kingdom

| What happened | Effect |
| :--- | :--- |
| One weekly ping ignored | Scouts appear in all three kingdoms and runs end. No damage. |
| Two or more ignored in a row | Each one damages all three castles and adds a wave of attackers. |
| A finished session | Drives off that kingdom's attackers and repairs its castle. Stops further damage everywhere. |
| Two or more successful sessions in a row | That kingdom grows, at most once a calendar week. |
| A syllabus module ticked | That kingdom changes. |

A change is any random mix of towers, landmarks, and smaller things, from a single pond to a tower with four new buildings. Growth has no limit, because syllabi keep gaining topics. Never tell the user how many changes or modules are left.

**Population** rises with sessions, most of all when the kingdom grows, and falls with every attack. **Happiness** is two thirds progress and one third the last three entries in `00 Home/Motivation Log.md`, using the score at the end of the session. An entry that links a logged session counts for that kingdom; any other entry counts for all three. So log motivation before running the script.

A ping counts as ignored when no session happened between it and the next ping. A castle never falls completely.

## A) After a Finished Session

1. Judge the outcome from what the user showed in the session:
   - `success`: they explained, recalled, or applied the idea themselves, including its limits.
   - `partial`: they took part, but needed the answer given or left the main question open.
   - Abandoned before any real attempt: don't log it.
2. Log it. `--learned` is one plain sentence about what they can now do or explain. It stays in the log, not on the page. For a review without a session note, leave out `--note`.

   ```powershell
   python .agents/skills/visualize-progress/scripts/kingdom.py session --kingdom ai --topic "Prompt caching" --outcome success --note "2026-12-13 Harnesses and RAG Architecture Lab" --learned "Explained which part of a prompt is cached and why order matters."
   ```

   Running it again with the same note corrects the entry. Use `--date YYYY-MM-DD` for an earlier session. If the topic fits none of the three syllabi, ask which kingdom it belongs to.
3. Invent one addition for that kingdom (see below).

## B) When the Weekly Ping Fires

1. Run this first. It judges the previous ping and records the new one:

   ```powershell
   python .agents/skills/visualize-progress/scripts/kingdom.py ping
   ```

   Run it only for a real weekly ping, not for a manual scan.
2. If any kingdom now shows `scouts` or `waves`, invent one addition for the kingdom studied least recently. Give it a `when`, so it leaves once the threat does.
3. Tell the user in one sentence what happened to the kingdoms, then go on to the study prompt. State it as a fact, without guilt.

## Inventing an Addition

Write one new file, `progress-site/additions/<kingdom>/YYYY-MM-DD-<slug>.js`:

```js
Kingdom.add({
  date: '2026-12-19',
  found: 'What the learner can spot, in one sentence.',
  layer: 'front',              // or 'sky', which is drawn behind the land
  when: s => s.waves > 0,      // optional: only while this is true
  draw(kit, t) { /* t is seconds; draw everything from it */ },
});
```

- **Anything in the world can change.** New walls, towers, buildings inside the castle, more people, surrounding villages, gardens, wilder nature, creatures, festivals. Under threat: new kinds of enemies, burnt buildings, ruined land, people fleeing. These are examples, not a menu.
- **Start from the learning.** Find a picture for the mechanism of the idea itself, not a generic reward. Someone who knows the topic should smile once they get it.
- **Use the `spark`** that `kingdom.py` prints. It is a random form, place, mood, motion, and material. Use at least three of the five.
- **Don't repeat yourself.** Read the `found` lines in `additions/` first. Choose a different kind of thing, a different place, and different motion from the last five. Don't copy an old file and change its colors.
- **Surprise the learner.** Vary the scale: sometimes a detail that takes a minute to spot, sometimes something that fills the sky. Don't tell them in chat what it is; say only that something new is there.
- **No text** in the drawing: no letters, numbers, labels, or signs.
- **Attackers suit the cause.** After missed pings, invent what is threatening this kingdom now. Don't just add more soldiers.

`kit` provides `c` (the canvas context), `W` 1280, `H` 640, `rand(n)` (repeatable, 0 to 1), `mix`, `grad`, `poly`, `oval`, `box`, `line`, `at(x, y, size, direction, fn)`, `fire`, `smoke`, `flag`, `soldier`, `knight`, `villager`, `groundY(x)`, `hillY(x)`, `riverX(y)`, `theme`, `state`, and `castle` (`x`, `ground`, `reach`, `keepTop`, `wallTop`). See `progress-site/scene.js` for their arguments. Don't call `Math.random()` inside `draw`, because it makes the picture flicker. Only the 12 newest additions per kingdom are drawn.

## Check It

1. Run `python .agents/skills/visualize-progress/scripts/kingdom.py build` so the page picks up the new file.
2. Open the page in a browser and look at it: the addition is visible and moving, it doesn't cover the castle gate, the state below it matches the script's output, and the console shows no `Addition failed`. Add `?preview=scouts`, `siege`, `ruin`, `repelled`, `growing`, or `thriving` to see other states without changing the data, and `&seed=123` to repeat one visit. If you have no browser, run `node --check` on the file and say that you couldn't look at it.
3. Give the user the page path. The public copy at https://almantask.github.io/agentic-learning-system/ updates when `main` is pushed, so `found` texts must not contain anything private. Commit or push only if the user asks. If `unloggedSessions` lists a session that really was finished, log it too.

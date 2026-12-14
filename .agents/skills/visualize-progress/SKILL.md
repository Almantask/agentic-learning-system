---
name: visualize-progress
description: >-
  Updates the animated kingdom website in progress-site/ after learning activity. Every
  learning is an event that changes a kingdom in ways nobody can know beforehand.
  Use whenever a study session, Feynman debrief, or concept review finishes, whenever
  the weekly study ping fires or turns out to have been ignored, and when the user
  asks to see or update their progress or kingdom.
---

# Visualize Progress Skill

`progress-site/` has one page per syllabus: `leadership.html`, `projects.html`, `ai.html`. Each is an animated fantasy kingdom with the state of that kingdom underneath: population, happiness, castle, threat, and an event log. The page never lists topics or what was learned; that stays in the vault.

## Every Learning Is an Event

Something happens in the kingdom each time the user learns, and nobody knows what until it has happened: not the user, and not you. There is no list of rewards and penalties here, on purpose.

- **The script rolls the consequences.** `scripts/kingdom.py` gives each event a random seed and works out what it did to the kingdom. Accept whatever it rolls. Never run it again for a better result, edit `data/` by hand, or soften or exaggerate the outcome.
- **You invent what it looks like.** The drawing is new every time, for this learning only.
- **Never predict.** Don't tell the user what a session will bring, what they need to do to get something, or what they would lose by stopping. If they ask, say that nobody knows.

Only these are certain:

- Learning never harms a kingdom.
- Neglect does harm it in the end. One ignored ping is only a warning.
- **The less of a syllabus is finished, the bigger the events,** good and bad. `kingdom.py` prints this as `size`, from 1 at the start to 0.25 at the end. It counts ticked modules.
- **A finished syllabus (`done`) leaves a strong castle that never deteriorates.** Learning new topics still grows it.

### Every Visible Change Is Logged

The **Events** list on the page has one entry for each thing that changed in the picture: a tower that rose, a hut that burned, attackers who fled. An entry says what happened in the kingdom, not how a number moved.

- `scene.js` writes the entries for rolled changes by comparing the picture before and after each event. You don't write those.
- Your drawing is logged through its `found` sentence, on its `date`. The page keeps the newest one secret until the user opens it.
- If you give the rolled world a new kind of change in `scene.js`, add its sentence to `describe()` there too. Nothing may change in the picture without an entry. Light, weather, and passing visitors are the exception, because they differ on every visit.

The motivation log also affects the kingdom, so log motivation before running the script.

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
2. If any kingdom now shows `scouts` or `waves`, invent one addition for the kingdom studied least recently that isn't `done`. Give it a `when`, so it leaves once the threat does.
3. If something changed, say only that something happened in the kingdoms and link the page, without guilt. Then go on to the study prompt.

## Inventing an Addition

Write one new file, `progress-site/additions/<kingdom>/YYYY-MM-DD-<slug>.js`:

```js
Kingdom.add({
  date: '2026-12-19',
  found: 'What happened, as an event: one sentence, past tense.',
  layer: 'front',              // or 'sky', which is drawn behind the land
  when: s => s.waves > 0,      // optional: only while this is true
  draw(kit, t) { /* t is seconds; draw everything from it */ },
});
```

- **Anything in the world can change.** There is no menu. Buildings, people, creatures, land, weather, customs, and things that have no name yet are all fair game. If your first idea is what anyone would expect after a study session, drop it and find another.
- **Start from the learning.** Find a picture for the mechanism of the idea itself, not a generic reward. Someone who knows the topic should smile once they get it.
- **Use the `spark`** that `kingdom.py` prints. It is a random form, place, mood, motion, and material. Use at least three of the five.
- **Don't repeat yourself.** Read the `found` lines in `additions/` first. Choose a different kind of thing, a different place, and different motion from the last five. Don't copy an old file and change its colors.
- **Match the `size` of that kingdom.** Near 1, change the landscape: something that fills the sky or reshapes the valley. Around 0.6, one clear new feature. Near 0.25, a small detail that takes a minute to spot. This applies to threats too.
- **Never threaten a finished kingdom.** If `done` is true, don't invent threats for it.
- **Keep the surprise.** Don't tell the user in chat what it is or what the script rolled; say only that something happened.
- **No text** in the drawing: no letters, numbers, labels, or signs.
- **Threats are inventions too.** After ignored pings, invent what is troubling this kingdom now. Don't just add more soldiers.

`kit` provides `c` (the canvas context), `W` 1280, `H` 640, `rand(n)` (repeatable, 0 to 1), `mix`, `grad`, `poly`, `oval`, `box`, `line`, `at(x, y, size, direction, fn)`, `fire`, `smoke`, `flag`, `soldier`, `knight`, `villager`, `groundY(x)`, `hillY(x)`, `riverX(y)`, `theme`, `state`, and `castle` (`x`, `ground`, `reach`, `keepTop`, `wallTop`). See `progress-site/scene.js` for their arguments. Don't call `Math.random()` inside `draw`, because it makes the picture flicker. Only the 12 newest additions per kingdom are drawn.

## Check It

1. Run `python .agents/skills/visualize-progress/scripts/kingdom.py build` so the page picks up the new file.
2. Open the page in a browser and look at it: the addition is visible and moving, it doesn't cover the castle gate, the state below it matches the script's output, the event log has an entry for each change, and the console shows no `Addition failed`. Add `?preview=scouts`, `siege`, `ruin`, `repelled`, `growing`, `thriving`, or `finished` to see other states without changing the data, and `&seed=123` to repeat one visit. If you have no browser, run `node --check` on the file and say that you couldn't look at it.
3. Give the user the page path. The public copy at https://almantask.github.io/agentic-learning-system/ updates when `main` is pushed, so `found` texts must not contain anything private. Commit or push only if the user asks. If `unloggedSessions` lists a session that really was finished, log it too.

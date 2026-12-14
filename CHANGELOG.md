# Release Notes

## Unreleased

### Changed

- **Every learning is now an event with an unknown outcome:** the fixed list of rewards and penalties is gone. What a session or an ignored ping does is rolled at random when it is logged, and the pages no longer say what to do to get a result.
- **Every visible change is logged as an event:** the list under each kingdom now says what happened, such as a tower rising or a hut burning down, instead of only showing numbers. The newest drawing stays secret until you open it.
- **Damage stays put:** what broke stays broken until it is repaired, instead of being re-rolled at each event.
- **Changes follow total progress:** kingdoms change a lot early in a syllabus and less as more of it is finished. This applies to both growth and damage.
- **A finished syllabus protects its castle:** the castle is completed and never deteriorates again. Studying new topics still makes it grow.

## 0.2.0 (2026-12-14)

Progress is now something to look at: three animated kingdoms that grow when I study and fall under attack when I don't.

### New

- **Progress kingdoms:** an animated page each for leadership, project management, and AI, showing the castle's condition, population, happiness, threats, and recent events. [See them live](https://almantask.github.io/agentic-learning-system/).
- **Changes that can't be predicted:** growth and damage are random, the light and weather differ on every visit, and the agent draws something new after each session or ignored ping.
- **`visualize-progress` skill:** updates the kingdoms after sessions, debriefs, reviews, and weekly pings.
- **Three syllabi:** leadership, project management, and AI and prompt engineering, with an index that says what to study next. Topics raised in sessions are added to them.
- **Motivation log:** a short diary of where motivation rose or dropped, filled in after each session. It also affects happiness in the kingdoms.
- **Automatic publishing:** pushing kingdom changes to `main` tests them and deploys the site to GitHub Pages.

### Changed

- The session, debrief, and review skills now finish by updating the kingdoms.
- The session template and the two existing session notes link to their syllabus.
- The weekly scan lists sessions that are missing from the syllabi, and no longer counts the syllabus index as a curriculum.

### To do after updating

- Switch on **Weekly Learning & Decision Review** in Antigravity's Automations dashboard. Without it, no pings are recorded and the kingdoms are never attacked.

## 0.1.0 (2026-12-13)

The first working version of the learning system.

- **Obsidian vault** for sessions, concepts, sources, quotes, and decisions, with templates and tracking views.
- **Seven agent skills:** study roadmaps, Socratic sessions, Feynman debriefs, quote extraction, author contradictions, mental models for decisions, and visual quizzes.
- **Quote tools** that pull full paragraphs with timestamps from YouTube videos and local audiobooks.
- **Weekly scan** of concepts and decisions that are due for review.
- **First two sessions:** skills vs. agents, and harnesses and RAG (Retrieval-Augmented Generation).

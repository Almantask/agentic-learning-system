---
title: "Project Management Syllabus"
date: "2026-12-14"
tags:
  - curriculum
domain: "Project Management"
status: active
spiral_pass: 1
goal: "I can decide whether a project deserves to exist, commit to it with odds that hold up when scored, and rescue, shrink, or stop it before the evidence is obvious to everyone."
---

# Project Management Syllabus

Part of my [[Learning Syllabus]].

**Outcome:** I can decide whether a project deserves to exist, commit to it with odds that hold up when scored, and rescue, shrink, or stop it before the evidence is obvious to everyone.

**Skip:** Scrum ceremonies, ticket hygiene, Gantt chart basics, and certification vocabulary.

## What Mastery Looks Like

A competent manager delivers most projects and explains the misses well. I can also:

- **Give odds, not dates,** with a scored record showing that my 80% means about 80%.
- **Say no to a project, or halve it,** using its economics rather than my team's capacity.
- **Separate risks I can price from things I can't know yet,** and run the two differently.
- **Write stop conditions before the start** and act on them when it costs me something.
- **Walk into someone else's troubled project** and defend a rescue, re-scope, or stop decision within two weeks.

**How an outsider could tell:** my `05 Decisions/` folder, without commentary, shows dated forecasts, what happened, and at least one decision that was unpopular at the time.

## Entry Diagnostic

Answer cold, in writing, 15 minutes each. A strong answer gives numbers, names the best rejected alternative, and says what would reverse it. If it survives the agent's attack, skip the study in the listed modules; tick each one once its evidence exists, past projects included.

1. A sponsor wants one date for a platform migration nobody here has done before. You have data on 12 loosely similar projects, three of them disasters. What do you say, and refuse to say? *(Skips 3)*
2. Four teams are fully booked, yet everything ships late. Finance blocks hiring. Which one policy do you change, and what number should move first? *(Skips 4)*
3. Two projects need the same three engineers. One is worth more; the other is shorter, with a regulatory date. Order them, and name the fact that would flip it. *(Skips 7)*
4. A project has spent 70% of its budget, every report is green, and one engineer privately says the integration can't work. What do you do this week? *(Skips 11)*
5. A fixed-price vendor is late and raising change requests. Switching costs six months. What did the contract get wrong, and what is your move now? *(Skips 12)*
6. You inherit a late project that your own manager championed. What evidence would make you recommend stopping, and who must decide? *(Skips 10 and 14)*

## How to Work Through It

- About 210 hours including the capstone: roughly 15 months at 3 to 4 hours a week if this were my only syllabus. Log forecasts from week one, because they need time to resolve.
- Use real projects, with names and commercial figures removed. If no live case fits, use a public one and mark it a rehearsal; modules 1 and 6 and the capstone must be live.
- Log evidence with the [[Decision Template]], including odds and a review date. Small forecasts can share one running table.

## Pass 1: Judge the Bet

- [ ] **1. Calibration.** When I say I'm 80% sure, how often am I right? *(10 h, plus 5 min a day)*
  - **Study:** [*How to Measure Anything*](https://www.goodreads.com/book/show/444653.How_to_Measure_Anything), Douglas Hubbard, ch. 5. [*Superforecasting*](https://www.goodreads.com/book/show/23995360-superforecasting), Philip Tetlock and Dan Gardner, ch. 3, on scoring.
  - **Practice:** Log three small work forecasts a week that resolve within a month. Also write 90% ranges for 20 past facts I can look up in our own data.
  - **Evidence:** 30 resolved forecasts whose Brier score (average squared gap between the odds given and what happened) beats always quoting the average success rate. At least 16 of the 20 ranges contain the truth.
- [ ] **2. Should this project exist?** What happens if we do nothing, and whose solution am I being asked to deliver? *(8 h)*
  - **Study:** [*How Big Things Get Done*](https://www.goodreads.com/book/show/61327449-how-big-things-get-done), Bent Flyvbjerg and Dan Gardner, ch. 2 and 3. [*Industrial Megaprojects*](https://ipaglobal.com/resources/books/industrial-megaprojects-2nd-edition-ed-merrow) (2nd ed.), Edward Merrow, ch. 4 and the opening section on seven mistakes.
  - **Practice:** For three approved projects, write the goal without naming the solution, the cost of doing nothing, and two cheaper alternatives.
  - **Evidence:** One proposed project changed, shrunk, or declined because of this exercise, with a logged prediction of what happens instead.
- [ ] **3. Forecasting from past projects.** Which past projects count as similar, and what if the disasters are the point rather than the exceptions? *(12 h)*
  - **Study:** [*How Big Things Get Done*](https://www.goodreads.com/book/show/61327449-how-big-things-get-done), ch. 6. [*Thinking, Fast and Slow*](https://www.goodreads.com/book/show/11468377-thinking-fast-and-slow), Daniel Kahneman, ch. 23. [IT project cost overruns](https://arxiv.org/abs/2210.01573), Flyvbjerg and others, 2022.
  - **Contested:** Love and Ahiaga-Dagbui, ["Debunking fake news in a post-truth era"](https://hdl.handle.net/20.500.11937/68682) (2018), reject Flyvbjerg's causes of overrun; he and others reply in ["Five things you should know about cost overrun"](https://ora.ox.ac.uk/objects/uuid:1995349e-a5c7-4d85-98f4-d0c00cce2d75) (2018). Before quoting Standish's Chaos figures, read Eveleens and Verhoef, ["The Rise and Fall of the Chaos Report Figures"](https://www.cs.vu.nl/~x/chaos/chaos.pdf).
  - **Practice:** Tabulate 10 or more past projects, cancelled ones included: first promised date, actual date, scope change. Forecast the next one using three definitions of "similar".
  - **Evidence:** The table, plus a logged forecast for a current project: 50%, 80%, and 95% dates, with the comparison group defended.
- [ ] **4. Flow and queues.** Why does keeping everyone busy slow delivery, and how much slack is worth paying for? *(10 h)*
  - **Study:** [*The Principles of Product Development Flow*](https://www.goodreads.com/book/show/6278270-the-principles-of-product-development-flow), Donald Reinertsen: the sections on queues, variability, batch size, and limits on work in progress.
  - **Practice:** Trace five finished items from request to release, separating work from waiting. Simulate a team at 70%, 85%, and 95% load.
  - **Evidence:** A measured wait-to-work ratio, and one policy changed, with its predicted effect scored after six weeks.
- [ ] **5. Appetite and scope.** What is this problem worth, before I know the solution's cost? When is fixed time with flexible scope a fiction? *(8 h)*
  - **Study:** [Shape Up](https://basecamp.com/shapeup), Ryan Singer, ch. [3](https://basecamp.com/shapeup/1.2-chapter-03), [5](https://basecamp.com/shapeup/1.4-chapter-05), [8](https://basecamp.com/shapeup/2.2-chapter-08), and [14](https://basecamp.com/shapeup/3.5-chapter-14).
  - **Tension:** It describes one company that chooses its own work. Which parts survive an external date, a regulator, or three dependent teams?
  - **Practice:** Shape one real piece of work to two budgets, one a third of the other. Name what is cut and who objects.
  - **Evidence:** A project finished inside its appetite through cuts agreed beforehand, or a logged account of why the cuts failed.

## Pass 2: Run It Under Uncertainty

- [ ] **6. Delivery odds from real data.** When does counting finished items beat estimating, and when does history stop applying? *(14 h)*
  - **Study:** [When Will It Be Done?](https://leanpub.com/whenwillitbedone), Daniel Vacanti, ch. 5 to 8. ["What We Do and Don't Know about Software Development Effort Estimation"](https://web-backend.simula.no/sites/default/files/publications/Simula.simula.2440.pdf), Magne Jørgensen, IEEE Software, 2014.
  - **Tension:** Vacanti says not to estimate at all; Jørgensen reviews what makes estimates better. Test both on my own data.
  - **Practice:** Build a Monte Carlo forecast (thousands of simulated futures drawn from past throughput). Run it as of five past dates, against the team's estimates at the time.
  - **Evidence:** That comparison, then eight weekly forecasts on a live project, scored, with every change of odds explained.
  - **Returns to:** 1, 3, and 4. When those forecasts disagree, which do I defend?
- [ ] **7. Cost of delay and sequencing.** What does a month's delay cost in money, and does the order survive my being wrong by half? *(10 h)*
  - **Study:** [Reinertsen](https://www.goodreads.com/book/show/6278270-the-principles-of-product-development-flow) on the economic view and on sequencing.
  - **Contested:** [SAFe (Scaled Agile Framework)](https://framework.scaledagile.com/wsjf) scores this with added relative points. What do the points hide? See [this critique](https://blackswanfarming.com/safe-and-weighted-shortest-job-first-wsjf/).
  - **Practice:** Price the delay of five real items with someone from finance or product. Sequence them, then vary each input by half.
  - **Evidence:** One real ordering decision changed by the numbers, with the main assumption logged and checked later.
  - **Returns to:** 4 and 5, now with competing owners.
- [ ] **8. Dependencies and critical chain.** Should safety sit in each task, in one shared buffer, or nowhere? Which dependencies should I remove, not manage? *(10 h)*
  - **Study:** [*Critical Chain*](https://www.goodreads.com/book/show/848514.Critical_Chain), Eliyahu Goldratt. Then Herroelen and Leus, ["On the Merits and Pitfalls of Critical Chain Scheduling"](https://lirias.kuleuven.be/retrieve/e15b0b03-5edb-4405-954c-fe78393c4cfe), 2001 (the link is the 2000 research report).
  - **Contested:** The novel argues by story; the paper tests its rules by simulation. Which claims survive?
  - **Practice:** Map a cross-team project. Calculate the odds that all inputs arrive on time, then remove or weaken two dependencies.
  - **Evidence:** A live plan with one visible buffer, a written rule for when its use triggers action, and a record of that rule being applied.
  - **Returns to:** 4 and 6, when several teams' delays combine.
- [ ] **9. Risk, uncertainty, and the unknown.** When should I plan harder, when run parallel attempts, and when ship to learn? *(16 h)*
  - **Study:** [*Managing the Unknown*](https://www.goodreads.com/book/show/636543.Managing_the_Unknown), Christoph Loch, Arnoud De Meyer, and Michael Pich, ch. 2 and 4 to 7. ["Performing a Project Premortem"](https://hbr.org/2007/09/performing-a-project-premortem), Gary Klein, Harvard Business Review, 2007; check whether the research behind it measured better outcomes or something else. [Lost Roots](https://cmr.berkeley.edu/2010/11/53-1-lost-roots-how-project-management-came-to-emphasize-control-over-flexibility-and-novelty), Sylvain Lenfle and Christoph Loch, 2010.
  - **Tension:** [*How Big Things Get Done*](https://www.goodreads.com/book/show/61327449-how-big-things-get-done), ch. 4 and 7, against [*The Lean Startup*](https://www.goodreads.com/book/show/10127019-the-lean-startup), Eric Ries, ch. 6 and 8. Which project traits decide it? Test my rule on an AI (Artificial Intelligence) feature whose achievable quality is unknown.
  - **Practice:** Run a pre-mortem (assume the project has failed, then explain why). Sort the causes into priceable risks and real unknowns. Give each unknown an experiment, an owner, and a date.
  - **Evidence:** Three warning signs with thresholds, set in advance. Later, a record of which fired, which stayed silent, and what surprised me.
  - **Returns to:** 2 and 3, for projects with no honest comparison group.
- [ ] **10. Governance and real agreement.** Who can change or stop the project? Do sponsors agree, or have they not noticed that they don't? *(10 h)*
  - **Study:** [*Industrial Megaprojects*](https://ipaglobal.com/resources/books/industrial-megaprojects-2nd-edition-ed-merrow) (2nd ed.), ch. 6, 7, and 15. [Universal Credit: early progress](https://www.nao.org.uk/reports/universal-credit-early-progress/), UK National Audit Office, 2013.
  - **Practice:** Ask each key stakeholder separately to rank date, scope, cost, and quality, and to define failure. Show them the conflicts together.
  - **Evidence:** A one-page agreement naming who decides what, what each review may conclude, and the stop conditions. At least one review used it to change the project.
  - **Returns to:** 2 and 5, when the appetite belongs to someone else.
- [ ] **11. Status that survives bad news.** How would I learn that a green project is red, and why might my own sponsorship make that harder? *(8 h)*
  - **Study:** [The Pitfalls of Project Status Reporting](https://sloanreview.mit.edu/article/the-pitfalls-of-project-status-reporting), Mark Keil and others, 2014. [*The Mythical Man-Month*](https://www.goodreads.com/book/show/13629.The_Mythical_Man_Month), Frederick Brooks, ch. 14.
  - **Practice:** Replace one colour-coded report with odds, change since last time, warning signs, and the decision needed. Collect private odds from five people close to the work.
  - **Evidence:** Six consecutive updates, plus one case where bad news reached a decision-maker while at least two options were still open.
  - **Returns to:** 1, 9, and 10, now with reputations at stake.

## Pass 3: Contracts, Portfolios, and Endings

- [ ] **12. Contracts and vendors.** Which risks can a contract really move, and which come back to me with a markup? *(12 h)*
  - **Study:** [*Contract Strategies for Major Projects*](https://www.goodreads.com/book/show/63918750-contract-strategies-for-major-projects), Edward Merrow: the ten principles, and the chapters on incentives and risk. The contracts chapter of [*Practices for Scaling Lean & Agile Development*](https://www.goodreads.com/book/show/6707989-practices-for-scaling-lean-agile-development), Craig Larman and Bas Vodde, with a free adaptation, the [Agile Contracts Primer](https://www.agilecontracts.org/agile_contracts_primer.pdf). [US auditors on HealthCare.gov contracting](https://oig.hhs.gov/reports/all/federal-marketplace-inadequacies-in-contract-planning-and-procurement), 2015.
  - **Caution:** Merrow's data comes from industrial construction. Argue what carries over to software.
  - **Practice:** Mark up a real or published statement of work. For each key clause, write how a vendor under pressure would respond, and what leaving would cost.
  - **Evidence:** The mark-up with written objections from someone who negotiates contracts for a living, plus a logged prediction of the first dispute.
  - **Returns to:** 9 and 10, when part of the team has a different employer.
- [ ] **13. Programmes and portfolios.** How can every project look sensible while the whole set fails? Which project should I not start? *(14 h)*
  - **Study:** [Understanding Fire Fighting in New Product Development](https://dspace.mit.edu/handle/1721.1/3961), Nelson Repenning, 2001.
  - **Practice:** List everything in flight across several teams, unofficial work included, against real capacity. Simulate one late project borrowing people from the others.
  - **Evidence:** A proposal to pause or end something, presented to its owners, with the effect on the remaining dates predicted and scored after a quarter.
  - **Returns to:** 4, 7, and 8, where one queue now feeds another.
- [ ] **14. Rescue, re-scope, or stop.** Am I persisting because the odds are good or because I chose this? If it's worth saving, what must stop this week? *(18 h)*
  - **Study:** [Cutting Your Losses](https://sloanreview.mit.edu/article/cutting-your-losses-extricating-your-organization-when-a-big-project-goes-awry/), Mark Keil and Ramiro Montealegre, 2000. ["Cleaning Up the Big Muddy"](https://gwern.net/doc/psychology/cognitive-bias/sunk-cost/2012-sleesman.pdf), Dustin Sleesman and others, 2012, a meta-analysis of why people persist. [HealthCare.gov case study](https://oig.hhs.gov/reports/all/2016/healthcaregov-case-study-of-cms-management-of-the-federal-marketplace), US Health and Human Services Inspector General, 2016.
  - **Contested:** [*The Mythical Man-Month*](https://www.goodreads.com/book/show/13629.The_Mythical_Man_Month), ch. 2 and 18, against Tarek Abdel-Hamid, ["The Dynamics of Software Project Staffing"](https://www.researchgate.net/publication/3187058_The_Dynamics_of_Software_Project_Staffing_A_System_Dynamics_Based_Simulation_Approach), 1989. When does adding people help, and at what price?
  - **Practice:** Work one public failure in stages, writing my decision before reading on. Then review a troubled project I don't own: fresh forecast, remaining cost and value only, three options including stopping.
  - **Evidence:** A two-week review delivered to the person who decides, with odds for each option and a 90-day check.
  - **Returns to:** 3, 5, 10, and 11, when the people involved have already committed in public.
- [ ] **15. Learning that changes the next project.** Did the process work, or did we get lucky? *(8 h)*
  - **Study:** ["Do Team and Individual Debriefs Enhance Performance? A Meta-Analysis"](https://cebma.org/assets/Uploads/Tannenbaum-Cerasoli.pdf), Scott Tannenbaum and Christopher Cerasoli, 2013. Do the tasks studied resemble projects lasting months?
  - **Practice:** Audit all my logged decisions, scoring each before looking at the result. Find my most repeated error.
  - **Evidence:** A personal rulebook of at most one page, each rule traced to two or more cases, and one rule that changed a later project's plan.
  - **Returns to:** 1, with a year of data instead of a month.

### Capstone

- [ ] **Own one consequential project from proposal to audit.** *(40 h beyond the job itself, over 6 to 9 months)*
  - **Choose:** At least three months long, with two or more teams or a vendor, and a real unknown. Start after module 11 and run Pass 3 alongside it.
  - **Before committing:** Log the case against doing it, the comparison group, 50/80/95% dates, cost of delay, warning signs, decision rights, and stop conditions. Give a dated copy to a sceptical peer.
  - **During:** Update the odds every two weeks without editing old entries. At the midpoint, the peer argues for stopping and I answer in writing.
  - **At the end:** The peer and I audit it separately, then compare. Three months later, check whether the promised value arrived.
  - **Passing:** The peer can reconstruct every major decision from the log, evidence changed at least one, and my odds score better than the original single date. A project stopped for the right reasons passes.
  - **Failing, even if it ships on time:** a stop condition was met and quietly rewritten; the odds moved only after everyone knew; the result fell outside my 95% range with no earlier warning; or nobody can show the value. Then I write up the cause and repeat with a new project.

## Topics From My Sessions

Every topic I raise in a session gets a row here. Rows stay after the topic is learned; only the next step changes.

| Topic | Added in | Next step |
| :--- | :--- | :--- |

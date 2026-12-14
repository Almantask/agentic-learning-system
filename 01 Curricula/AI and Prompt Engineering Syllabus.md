---
title: "AI and Prompt Engineering Syllabus"
date: "2026-12-14"
tags:
  - curriculum
domain: "AI Engineering"
status: active
spiral_pass: 1
goal: "I can predict where an AI (Artificial Intelligence) model will fail, choose prompt techniques because I have measured what they do, and run an AI product that strangers keep using at a cost that makes sense."
---

# AI and Prompt Engineering Syllabus

Part of my [[Learning Syllabus]].

**Outcome:** I can predict where an AI (Artificial Intelligence) model will fail, choose prompt techniques because I have measured what they do, and run an AI product that strangers keep using at a cost that makes sense.

**Skip:** how to call a model API (Application Programming Interface), which I can already do, and what each prompting technique is called.

**Don't skip:** what each technique does to the output, and which ones are myths. I test them through the API, so a chat app's hidden instructions can't distort the result.

## What Mastery Looks Like

Beyond a competent developer who uses AI daily, I can:

- **Predict** which cases a model will get wrong.
- **Explain a prompt:** which technique changed the output, by how much, at what cost, and on which models.
- **Measure** whether a change is real, or say my test set is too small to tell.
- **Contain** the damage hostile text can do.
- **Decide** against AI, an agent or the whole product, with numbers.

**How an outsider could tell:** given my test set, logs, costs and usage data, they rerun my main claim and reach the same conclusion.

## Entry Diagnostic

Answer in writing without AI or notes, then have the agent attack the answers. A strong answer skips the module's study, not its evidence.

1. At the lowest randomness setting, a prompt still answers differently in 3 of 40 runs. It also miscounts a list it summarises perfectly. What causes each, and would a better prompt, a tool or a newer model fix it? *Skips 1*
2. The old prompt passes 39 of 50 cases; the new one passes 43 of the same 50. What else must I see before shipping? *Skips 3*
3. After a harmless-looking release, the cached share of input falls from 90% to 5%, and users say the assistant quotes outdated rules. What do I suspect for each, and what do I test first? *Skips 7 and 8*
4. An automated judge agrees with human labels 92% of the time. Humans pass 90% of outputs. How good is the judge? *Skips 11*
5. An assistant reads incoming email, looks up customer records and shows replies with images. Its filter catches 99% of known attacks. Do I ship? *Skips 14*
6. I add six examples to a classification prompt. Accuracy rises, but rare categories now get the label of the last example. What did the examples teach, and how do I keep the gain? *Skips 4*
7. Adding "think step by step, then double-check your answer" triples the cost and lifts the score by 2 points on one model and lowers it on another. Which half of the sentence do I test first, and why might the models differ? *Skips 5*
8. Test scores are rising, weekly returning users are falling, cost per solved case has doubled, and my model retires in 60 days. What do I do first? *Skips 16–18*

## What Lasts and What Expires

**Lasts:** specification, measurement, error analysis, context selection, limiting damage, choosing problems.

**Expires:** model names, prices, context sizes, caching rules, frameworks, prompt wording. Check current vendor docs.

### Prompt Advice: Myth or Not?

Write my own verdict on each row before opening this. The verdicts are where the evidence stood in December 2026, not facts to memorise: much of it comes from older models. The last column shows the module where I test each one on current models.

> [!question]- Open after writing my own verdicts
> | Advice | Evidence so far | Test in |
> | :--- | :--- | :--- |
> | **Often works** | | |
> | Give a few examples | Vendors disagree on when. They may teach format and labels more than the task ([Min et al.](https://arxiv.org/abs/2202.12837)), and did not improve reasoning on one strong model family ([Cheng et al.](https://arxiv.org/abs/2506.14641)) | 4 |
> | Let it check its work against tests or a source | Supported when the feedback is reliable ([Kamoi et al.](https://arxiv.org/abs/2406.01297)) | 5 |
> | **Depends on the model or task** | | |
> | Put long documents first and the question last | [Claude](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) and [Gemini](https://aistudio.google.com/docs/prompting-strategies) guides say yes; [OpenAI's](https://developers.openai.com/api/docs/guides/prompt-engineering) puts context near the end | 4 |
> | "Think step by step" | Helps mainly with maths and logic ([Sprague et al.](https://arxiv.org/abs/2409.12183)); little gain on reasoning models, at extra cost ([Wharton report 2](https://arxiv.org/abs/2506.07142)) | 5 |
> | Ask several times and take the majority answer | Large gains on older models ([Wang et al.](https://arxiv.org/abs/2203.11171)), at several times the cost | 5 |
> | Use XML (Extensible Markup Language) tags or Markdown | Format mattered a lot on smaller models and less on GPT-4 ([He et al.](https://arxiv.org/abs/2411.10541)) | 4 |
> | Repeat the whole prompt | Helped when reasoning was off ([Leviathan et al.](https://arxiv.org/abs/2512.14982)) | 6 |
> | "Forcing JSON (JavaScript Object Notation) hurts reasoning" | Disputed: [Tam et al.](https://arxiv.org/abs/2408.02442) against [Kurt](https://blog.dottxt.ai/say-what-you-mean.html) | 10 |
> | **Weak or mostly myth** | | |
> | "You are a world-class expert" makes answers more accurate | No reliable gain ([Wharton report 4](https://arxiv.org/abs/2512.05858)); [Mullens and Shen](https://arxiv.org/abs/2603.20225) dispute that study's design. Its effect on tone is a separate question | 6 |
> | Offer a tip or make a threat | No significant average effect ([Wharton report 3](https://arxiv.org/abs/2508.00614)); an earlier study of emotional prompts found gains ([Li et al.](https://arxiv.org/abs/2307.11760)) | 6 |
> | Be polite, or be rude | Results conflict ([Wharton report 1](https://arxiv.org/abs/2503.04818); [a 50-question study](https://arxiv.org/abs/2510.04950) favouring rudeness) | 6 |
> | "Double-check your answer", with nothing to check against | Could make reasoning worse on the models tested ([Huang et al.](https://arxiv.org/abs/2310.01798)) | 5 |
> | "CRITICAL: you MUST..." | Can make newer models overuse tools ([Claude guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)) | 4 |
> | Add a rule for every case | Compliance falls as instructions pile up ([Jaroslawicz et al.](https://arxiv.org/abs/2507.11538)) | 12 |
> | "Set temperature to 0" for identical output | No guarantee, and the newest Gemini models ignore the setting ([Gemini guide](https://aistudio.google.com/docs/prompting-strategies)) | 1 |

## Pass 1: Judgment on Small Tasks

Material: my own recurring work. Tools: Antigravity, plus a script that calls two vendors' APIs and records every prompt, output, token count, and cost. Modules 4 to 6 reuse it. Hours are rough.

- [ ] **1. Predict the failure.** (~8 h)
	- **Question:** Which failures come from tokens, attention, sampling or post-training, and which will a better model not fix?
	- **Study:** [*AI Engineering*](https://www.goodreads.com/book/show/216848047-ai-engineering) (Chip Huyen; [free chapter summaries](https://github.com/chiphuyen/aie-book/blob/main/chapter-summaries.md)), ch. 2, "Post-Training" and "Sampling"; [Why Language Models Hallucinate](https://arxiv.org/abs/2509.04664) (Kalai et al.); [Reasoning Models Don't Always Say What They Think](https://arxiv.org/abs/2505.05410) (Chen et al.).
	- **Practice:** Write 40 borderline tasks. Record my probability of a pass and the likely failure, then run each five times on two models.
	- **Evidence:** On the last 20 tasks, my probabilities beat always guessing the pass rate of the first 20.
- [ ] **2. Prompts as specifications.** (~8 h)
	- **Question:** Was the instruction unclear, the context missing, or the task beyond the model? What single test separates them?
	- **Study:** [*AI Engineering*](https://www.goodreads.com/book/show/216848047-ai-engineering), ch. 5, "Prompt Engineering Best Practices"; the [Claude](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) and [Gemini](https://aistudio.google.com/docs/prompting-strategies) guides, noting where they disagree.
	- **Practice:** Specify three weekly tasks: goal, limits, examples, definition of done. Delete one part at a time to see which earn their place.
	- **Evidence:** Before/after results on 15 inputs per task, and a colleague who can pass or fail outputs from the specification alone.
- [ ] **3. Error analysis and noise.** (~12 h)
	- **Question:** How large must a difference be before 30, 100 or 300 cases can show it?
	- **Study:** [*Evals for AI Engineers*](https://www.goodreads.com/book/show/250253767-evals-for-ai-engineers) (Shreya Shankar and Hamel Husain), ch. 3, "Error Analysis"; [Adding Error Bars to Evals](https://arxiv.org/abs/2411.00640) (Evan Miller), sections 4.2 and 5; METR (Model Evaluation and Threat Research), [study update](https://metr.org/blog/2026-02-24-uplift-update/), on measuring speedup.
	- **Practice:** Read 60 outputs from a module 2 task, group failures by cause, and fix the largest group. Separately, do 20 similar work tasks with or without AI by coin flip, guessing the time saved before checking the clock.
	- **Evidence:** A paired before/after on untuned cases, with an uncertainty range and the smallest change I had said I could detect. "No detectable difference" counts. Guessed against measured time saved.
- [ ] **4. Instructions, examples, and layout.** (~12 h)
	- **Question:** What does each part of a prompt change: the content, the format, the tone, or only my confidence in it?
	- **Study:** [*AI Engineering*](https://www.goodreads.com/book/show/216848047-ai-engineering), ch. 5, on in-context learning; [The Prompt Report](https://arxiv.org/abs/2406.06608) (Schulhoff et al.), the taxonomy of text techniques, as a map; [Fantastically Ordered Prompts](https://arxiv.org/abs/2104.08786) (Lu et al.), on example order. Which findings would I expect to fade on newer models?
	- **Practice:** Take three tasks: one to classify, one to extract, one to write. Change one thing at a time: 0, 3, or 10 examples; their order; one wrong example; "do this" or "don't do that"; with or without the reason; document before or after the question; plain text or tags; calm or emphatic wording. Run each several times on two models.
	- **Evidence:** A table of effect, uncertainty range, and extra cost per change, with my prediction written first. At least one popular technique dropped from my daily prompts and one kept, both because of the numbers.
- [ ] **5. Reasoning, splitting, and self-checking.** (~12 h)
	- **Question:** When does more thinking improve the answer, and when does it only make a wrong answer longer and more convincing?
	- **Study:** [To CoT (Chain-of-Thought) or not to CoT?](https://arxiv.org/abs/2409.12183) (Sprague et al.); [When Can LLMs Actually Correct Their Own Mistakes?](https://arxiv.org/abs/2406.01297) (Kamoi et al.); OpenAI's [reasoning best practices](https://developers.openai.com/api/docs/guides/reasoning-best-practices), written for older models.
	- **Practice:** On one logic task and one judgment task, compare a direct answer, "think step by step", low and high reasoning settings, a chain of smaller prompts, a majority vote over five runs, and a self-check with and without something to check against.
	- **Evidence:** Quality against cost and delay for every option on both tasks. A rule for when I pay for more thinking, which picks the best option on a third task before I run it.
- [ ] **6. Myth or mechanism?** (~14 h)
	- **Question:** Does this technique work, did it work on an older model, or did someone get lucky on ten examples?
	- **Study:** The four Wharton reports ([1](https://arxiv.org/abs/2503.04818), [2](https://arxiv.org/abs/2506.07142), [3](https://arxiv.org/abs/2508.00614), [4](https://arxiv.org/abs/2512.05858)), then [Mullens and Shen's objections](https://arxiv.org/abs/2603.20225). Who is right about personas, and on which tasks? [Quantifying Language Models' Sensitivity to Spurious Features](https://arxiv.org/abs/2310.11324) (Sclar et al.), on how much harmless rewording moves a score.
	- **Practice:** *Returns to 3: how big is the noise?* First measure how far the score moves when I only reword the prompt. Then test six claims: persona for accuracy, persona for tone, tips or threats, politeness, repeating the prompt, and one I saw recommended this month.
	- **Evidence:** My own technique catalogue: the claim, the likely mechanism, the models and tasks tested, the effect compared with plain rewording, the verdict, and a retest date. "I can't tell" is a valid verdict. Someone else reruns one verdict and gets the same answer.
- [ ] **7. Context and caching.** (~8 h)
	- **Question:** What earns a place in the window, in what order, and what does it cost in money, delay and accuracy?
	- **Study:** [Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) (Anthropic); [Context Rot](https://www.trychroma.com/research/context-rot) (Hong et al.); caching docs from [OpenAI](https://developers.openai.com/api/docs/guides/prompt-caching) and [Google](https://aistudio.google.com/docs/caching).
	- **Practice:** Explain unaided what was cached in [[2026-12-13 Harnesses and RAG Architecture Lab]]. Run two prompt orderings over 30 questions, then add irrelevant text until answers get worse.
	- **Evidence:** I predicted both bills to within 20%. A chart of accuracy against added noise for one real task.
- [ ] **8. Retrieval.** (~14 h)
	- **Question:** Did search miss the source, or did the model misuse it? When is no search better?
	- **Study:** [*AI Engineering*](https://www.goodreads.com/book/show/216848047-ai-engineering), ch. 6, "RAG" (Retrieval-Augmented Generation); [*Evals for AI Engineers*](https://www.goodreads.com/book/show/250253767-evals-for-ai-engineers), ch. 7, on evaluating it; [Contextual Retrieval](https://www.anthropic.com/engineering/contextual-retrieval) (Anthropic).
	- **Practice:** Test [[Harnesses and RAG Boundary Conditions]] on documents too large to paste. Write 50 questions, some unanswerable. Compare keyword, semantic and hybrid search, and an agent searching plain files.
	- **Evidence:** Search and answers scored separately. One query each that keyword and semantic search miss. My rule for pasting everything instead, checked on a second document set.
- [ ] **9. A problem worth solving.** (~12 h)
	- **Question:** Where is a wrong answer cheap to spot and fix, and who already spends time or money on the problem?
	- **Study:** [*Inspired*](https://www.goodreads.com/book/show/35249663-inspired) (Marty Cagan, 2nd ed.), ch. 51-56, on testing value, feasibility and viability; [*The Mom Test*](https://www.goodreads.com/book/show/52283963-the-mom-test) (Rob Fitzpatrick), "Avoiding bad data" and "Commitment and advancement".
	- **Practice:** Interview eight people who have the problem and don't report to me. Do the job by hand for two, using AI behind the scenes with their knowledge.
	- **Evidence:** Two ideas rejected with reasons. One where three people gave data, time or money. A bet in `05 Decisions/` with the riskiest assumption and a stop condition.

## Pass 2: Build One Small Product

The idea from module 9 is the product from here on. Use only data I have permission to use.

- [ ] **10. Test set first, then the thinnest version.** (~16 h)
	- **Question:** What is the simplest thing that could work, and does it beat a version without AI?
	- **Study:** [*AI Engineering*](https://www.goodreads.com/book/show/216848047-ai-engineering), ch. 4, "Design Your Evaluation Pipeline"; [AI evals FAQ (Frequently Asked Questions)](https://hamel.dev/blog/posts/evals-faq/) (Husain and Shankar), on minimum setup.
	- **Practice:** *Returns to 2 and 3 with real users' inputs.* Collect 100 and lock away 40. Compare a non-AI baseline with a single prompt, at low and high reasoning settings, with and without forced JSON.
	- **Evidence:** Quality, cost and delay per version, with the locked cases opened once. Valid structure and correct content scored separately.
- [ ] **11. Judges I can trust.** (~12 h)
	- **Question:** Can a model grade this, and how would I notice it grading badly?
	- **Study:** [*Evals for AI Engineers*](https://www.goodreads.com/book/show/250253767-evals-for-ai-engineers), ch. 5, "Implementing Automated Evaluators"; [Who Validates the Validators?](https://arxiv.org/abs/2404.12272) (Shankar et al.).
	- **Practice:** For one quality that code can't check, label 120 outputs, at least 40 of them bad. Relabel 30 a week later to check I agree with myself.
	- **Evidence:** On labels the judge never saw, separate rates for good outputs passed and bad outputs caught, against a bar set beforehand. Below the bar, I don't use it.
- [ ] **12. Prompts that run a product.** (~12 h)
	- **Question:** When two instructions conflict, which one wins, and how would I know before a user does?
	- **Study:** [How Many Instructions Can LLMs Follow at Once?](https://arxiv.org/abs/2507.11538) (Jaroslawicz et al.); [The Instruction Hierarchy](https://arxiv.org/abs/2404.13208) (Wallace et al.); [GEPA](https://arxiv.org/abs/2507.19457) (Agrawal et al.), on automatic prompt improvement, against [a 2026 comparison with expert prompts](https://arxiv.org/abs/2603.25169).
	- **Practice:** *Returns to 4 and 6 on my product's prompt.* Plant three conflicts and predict the winner of each. Delete every instruction whose removal changes nothing. Then set my best hand-written prompt against an automatic optimiser, with the same examples and a spending limit.
	- **Evidence:** A shorter prompt with no measurable loss in quality, every change versioned with its test result, and hand-written against optimised scores on cases neither has seen.
- [ ] **13. Workflow, tool or agent.** (~16 h)
	- **Question:** Which measured failure does extra freedom fix, and what new failures does it bring?
	- **Study:** [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) (Anthropic), for patterns (its tooling advice is dated); [Writing effective tools](https://www.anthropic.com/engineering/writing-tools-for-agents) (Anthropic); [Towards a Science of Scaling Agent Systems](https://arxiv.org/abs/2512.08296) (Kim et al.).
	- **Practice:** *Returns to [[Skills vs Agents]] and [[2026-12-12 Skills vs Agents Architecture Lab]].* Run a fixed workflow, one agent, and one with subagents on the same product tasks, five times each. Repeat on an Antigravity setup I really use.
	- **Evidence:** Per design: share of tasks that succeed all five times, cost per success, worst run. One skill, tool or agent removed, or proof that each one pays.
- [ ] **14. Assume the model will be fooled.** (~14 h)
	- **Question:** If an attacker controls the text my product reads, what is the worst it can do, and what outside the prompt stops it?
	- **Study:** [The lethal trifecta](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/) (Simon Willison); [Design Patterns for Securing LLM (Large Language Model) Agents](https://arxiv.org/abs/2506.08837) (Beurer-Kellner et al.); [OWASP (Open Worldwide Application Security Project) LLM Top 10, 2026](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/).
	- **Practice:** *Returns to the soft and hard limits in 13.* Draw every path from untrusted text to private data or an outside action. Plant fake secrets in a test copy and try to steal them.
	- **Evidence:** With the attacker choosing the model's reply, no secret leaves and no forbidden action runs. Remaining risks have an owner. No strangers use the product before this.
- [ ] **15. Earn the right amount of trust.** (~16 h over six weeks)
	- **Question:** Do users check the answers that need checking, and recover when the product is wrong?
	- **Study:** [People + AI Guidebook](https://pair.withgoogle.com/guidebook/) (Google), [Explainability + Trust](https://pair.withgoogle.com/chapter/explainability-trust/) and [Errors + Graceful Failure](https://pair.withgoogle.com/chapter/errors-failing/); [*AI Engineering*](https://www.goodreads.com/book/show/216848047-ai-engineering), ch. 10, "User Feedback".
	- **Practice:** Watch five people use it, having told them some answers are deliberately wrong. Change the design and repeat with five others. Then invite at least 15.
	- **Evidence:** Wrong answers caught, before and after. Weekly use for everyone invited, with at least five returning unprompted in week four. If fewer do, interview those who left, then change the problem or stop.

## Pass 3: Harder Conditions

- [ ] **16. When the test set stops matching reality.** (~14 h over six weeks)
	- **Question:** What do real users do that my tests miss, and which number would warn me first?
	- **Study:** [*Evals for AI Engineers*](https://www.goodreads.com/book/show/250253767-evals-for-ai-engineers), ch. 9, on deployment and judge drift; the [evals FAQ](https://hamel.dev/blog/posts/evals-faq/), on sampling production traces.
	- **Practice:** *Returns to 3 and 11 with live traffic.* Log sessions with private data removed. Each week, read a mix of random, flagged and abandoned ones, and recheck the judge against fresh human labels.
	- **Evidence:** One live failure type my tests missed, now a permanent test. One case where scores and user behaviour disagreed, explained.
- [ ] **17. Cost, delay and fine-tuning.** (~14 h)
	- **Question:** What is the cheapest design above the quality bar, and when would training a model beat prompting or retrieval?
	- **Study:** [*AI Engineering*](https://www.goodreads.com/book/show/216848047-ai-engineering), ch. 7, "When to Finetune", and ch. 9, "Inference Optimization"; OpenAI's [deprecations page](https://developers.openai.com/api/docs/deprecations), on the end of its self-serve fine-tuning.
	- **Practice:** *Returns to 7 and 8 at real volume.* Try caching, less context, a smaller model, and sending only hard cases to a larger one. Write the case for and against fine-tuning.
	- **Evidence:** Cost per success cut by 30% within a preset quality limit, or proof that it can't be. Delay for the slowest 5% of requests.
- [ ] **18. Swap the model, then attack again.** (~14 h)
	- **Question:** Which parts of my product are knowledge about the problem, and which are workarounds for one model?
	- **Study:** [How is ChatGPT's behavior changing over time?](https://arxiv.org/abs/2307.09009) (Chen et al.), for method; two vendors' current migration guides, such as [Claude](https://platform.claude.com/docs/en/about-claude/models/migration-guide) and [OpenAI](https://developers.openai.com/api/docs/guides/latest-model); [The Attacker Moves Second](https://arxiv.org/abs/2510.09023) (Nasr et al.).
	- **Practice:** *Returns to 1, 2, 6 and 14.* Predict what breaks, then move the product and my daily prompts to another vendor. Rerun my technique catalogue on the new model. Give someone who knows the defences a day to break them.
	- **Evidence:** A go or no-go within five working days, with results by failure type, predictions against actuals, and a tested way back. Successful attacks are blocked outside the prompt or have an owner.
- [ ] **19. Price it and defend it.** (~12 h)
	- **Question:** If the next model does the core task for free, why would anyone still pay?
	- **Study:** [*7 Powers*](https://www.goodreads.com/book/show/32816087-7-powers) (Hamilton Helmer), on counter-positioning, switching costs and cornered resources; [AI Pricing: A Reality Check](https://www.bain.com/insights/ai-pricing-a-reality-check-on-effort-usage-and-outcomes/) (Bain).
	- **Practice:** *Returns to 9 with real usage.* Work out margins for light, typical and heavy users. Ask for real payment, or real budget if the tool is internal. Try to rebuild the product in a day with a general assistant.
	- **Evidence:** Three answers to a real price, refusals included. A list, checked with users, of what the one-day copy lacked.
- [ ] **Capstone: run it for three months, then continue, change or stop.** (~40 h)
	- **Start:** Log predictions for returning users, quality and cost per success, plus a stop condition, in `05 Decisions/`.
	- **During:** Ship three changes, each with a prediction and a paired test. Handle one model retirement and one incident, real or rehearsed.
	- **End:** An experienced AI builder reruns my main claim from the raw data and argues for the opposite decision. They also compare 20 pairs of outputs, blind: my daily prompts against a competent colleague's, same model and inputs.
	- **Passes if:** the claim survives, the decision follows from the numbers, ten people who owe me nothing used the product in the last month, and my output wins at least 15 of 20 pairs. If I stop the product early, its logged stop condition replaces the usage test.
	- **Fails if:** usage came from favours or reminders, the stop condition moved after I saw results, locked tests were used for tuning, a known security hole had no owner, or I can't say which change helped.

## Topics From My Sessions

Every topic I raise in a session gets a row here. Rows stay after the topic is learned; only the next step changes.

| Topic | Added in | Next step |
| :--- | :--- | :--- |
| Skills vs. agents: where to draw the boundary | [[2026-12-12 Skills vs Agents Architecture Lab]] | Review [[Skills vs Agents]], then apply it to an agent setup I really use |
| Harnesses and RAG (Retrieval-Augmented Generation): when to retrieve and when to just use the prompt | [[2026-12-13 Harnesses and RAG Architecture Lab]] | Review [[Harnesses and RAG Boundary Conditions]] |
| Prompt caching: what is actually cached | [[2026-12-13 Harnesses and RAG Architecture Lab]] | Explain it unaided, then compare the cost of two prompt orderings |
| Semantic and hybrid search | [[2026-12-13 Harnesses and RAG Architecture Lab]] | Find one query that keyword search misses and one that semantic search misses |

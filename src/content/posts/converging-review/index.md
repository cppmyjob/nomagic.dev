---
title: "My AI plan reviewer said “ready” twice. Then it found three more mistakes, all serious"
description: "Why I check big plans before Claude writes the code, what this saves, what it costs, and how to try it on your own plan."
testedWith: "Claude Code, April to December 2026"
card:
  src: ./card.png
  alt: "What each of nine review rounds found: 15, 8, 9, 8, 5, 6, 5, 5, 2. In rounds 1, 6, 7 and 8 one of them was serious. The skill said “ready” after rounds 4, 5 and 9"
published: 2026-12-24
---

At the beginning of 2026 I was writing complex skills for Claude Code. (A skill is a set of instructions for Claude, and a complex one consists of several files.) I kept running into the same problem: the files contradicted each other. I asked the agent to fix this, again and again, and it kept finding more and more new problems. There was no end to them.

In the end I decided to make a separate skill for this. But just fixing things wasn't enough: it had to keep going until there was nothing left to fix. At first it was one Markdown file with instructions. Then I turned it into a full skill with separate agents, and in June I put the first version on GitHub. It's called [converging-review](https://github.com/cppmyjob/converging-review).

Now it does a very important job for me: it checks plans. Claude writes my code, and before that it writes a plan. I work with [OpenSpec](https://openspec.dev), where a plan is also several files, and they have the same problem. Very often the skill finds something serious that I didn't notice at first. While there's no code yet, fixing it takes a few lines of text. But if nobody notices the mistake, Claude carries it into the code and into the tests. The tests are green, and it doesn't work.

From my experience: after 88 runs on real plans, not once did the first check come up empty. In 62 cases it found a mistake that the skill considers serious: if you did everything by the original plan, it wouldn't work. (The skill keeps a log of every review, the numbers are from there, as of December 24, 2026.)

![88 squares, one for each review. 62 are red: the first check found a serious mistake. 26 are gray: it found only small ones](plans.svg)

For a small plan, about 15 lines, you don't need it: just ask Claude to check it. Below I show how it does on big plans, what it costs and how to try it.

## A real example

Here's one plan from my work. People send documents through a website or through the iPhone and Android apps. The system looks for anything dangerous in a file and rejects the suspicious ones. Sometimes it rejected normal ones too. So it was decided to add a setting for PDF files: accept the file in any case, and just write down what the check found.

Claude wrote in the plan that the apps don't look at the result of the check. The skill looked into their code, and it turned out to be the opposite: if a file is rejected, the app simply doesn't let you press Submit. So the new setting would work on the website, but you still couldn't send such a file from a phone.

![What the plan expected: the check rejects the file, the user presses Submit, the server accepts it anyway. What the app really does: the check rejects the file, the app blocks Submit, the file cannot be sent](phone.svg)

## How it works

The skill works as an orchestrator. The Claude you run it in gives work to agents, collects their answers and fixes the plan. The agents are separate Claudes, each with its own task. This is one round:

![One round. Four agents look for mistakes. If they find nothing, the plan is ready. If they find something, the orchestrator checks it and fixes the plan, and the fifth agent checks the fixes. Then the next round starts with the fixed plan. If there is no progress, the skill asks you what to do](round.svg)

First it starts four agents at once. They all read the same plan, they don't see each other's answers, and each of them looks for its own kind of mistake:

| Agent | What it checks |
|---|---|
| Bureaucrat | Do the files and functions from the plan really exist? |
| Lawyer | Do two parts of the plan contradict each other? |
| Debugger | Does the plan really solve the problem it was written for? |
| On-call | What will break after the release? |

Agents can be wrong too, so the orchestrator checks every finding against the plan and the code. If a mistake is real, the orchestrator fixes it directly in the plan file. Then it starts the fifth agent, which checks the fixes, and everything begins again with the fixed plan.

It ends when a round finds nothing. That's where the name comes from: the mistakes should converge to zero. And if the number stops going down, the orchestrator stops and asks you what to do next.

## Why not just ask Claude to check the plan?

If the plan is small, do exactly that. I tried it on a tiny plan [from the README](https://github.com/cppmyjob/converging-review#a-real-review), 15 lines about how to repair a file upload form. A plain request, “check this plan against the code”, cost 8 cents. The skill cost $2 to $3 and found no more than the plain request did. There's no point in calling four agents for a plan like this.

The bigger the plan, the more a plain request misses. I took two real plans from my work and checked each of them in two ways: with a plain request and with one round of the skill. I ran every check two or three times.

Then I put everything that was found into one list, and two separate Claudes threw out what was false. They didn't know who had found what, so they couldn't play favorites. That left 7 real problems in the first plan and 17 in the second. And this is how many of them each method finds in one go:

| Plan | Plain request | One round of the skill |
|---|---|---|
| 473 lines, 7 problems | 5 or 6, $3 | 5 to 7, $7 to $10 |
| 875 lines, 17 problems | 9 to 11, $6 | 14 or 15, $14 |

This isn't a benchmark, of course: there were only two plans, and I haven't compared anything between 15 and 473 lines. The numbers in the table are for Claude Opus 5.6 at `xhigh` effort. At `medium` the difference was smaller.

If you just ask twice, you get 12 or 13 problems on the second plan, almost as many as the skill finds. But a list is only half the job. You still have to fix the plan, and it's easy to make a mistake there too. I looked at four of my reviews from December: the orchestrator made 72 fixes, and the fifth agent sent back 18 of them, one in four. After a plain request those bad fixes would have stayed in the plan.

You can also tell Claude to check and fix until there are no mistakes left. That's what I started with, and there was no end to it. So the skill does it differently. The plan is read by agents that didn't write it, somebody else checks every fix, and an ordinary script decides if the plan is ready: it counts what the last round found. Claude can't just announce that everything is done.

## Why one round isn't enough

Back to the PDF plan. After the first round Claude fixed it: if the file was a PDF, the server now had to tell the app that everything was fine. The second and third rounds found only small things and had a few questions for me. The fourth and fifth found small things again (a missing test here, an inexact rule there), this time without questions, and both times the skill said “ready”: the way it was set up then, small things didn't count. Claude wrote that one more round was only a formality. I asked for it anyway.

And each of the next three rounds found a serious mistake, all on the same screen of the Android app:

| Round | What the plan said | Why it wouldn't work |
|---|---|---|
| 6 | The server recognizes a PDF by the `.pdf` extension | The file from the app has no extension: its name ends with `pdf` without a dot |
| 7 | And also by the type `application/pdf` | The app sends `*/pdf` |
| 8 | The server moves a saved file to another folder right away | Sometimes the app saves the file first and asks for the result of the check later, and by then the file isn't in the old place |

Any one of them would be enough for a person to get stuck on this screen. And the tests wouldn't help: the test in the plan had the same `application/pdf` in it, so it would pass.

![How many things each of the nine rounds found: 15, 8, 9, 8, 5, 6, 5, 5, 2. In rounds 1, 6, 7 and 8 one of them was serious. The skill said “ready” after rounds 4, 5 and 9](ready.svg)

The Debugger found all three: it goes through the user's steps one by one. Claude made the first two mistakes itself when it was fixing the plan. And the third was there from the very beginning, but nobody noticed it for seven rounds.

After that I changed two things in the skill:

- I added the fifth agent, which checks the fixes. The first version, which I [described on Reddit](https://www.reddit.com/r/ClaudeCode/comments/1umhevs/plan_review_before_implementation_four/), had only four.
- “Ready” now means that a round found nothing at all, not even small things. And if the number doesn't go down for three rounds, the skill stops and asks me.

## What it saves

The time you'd spend looking for bugs in finished code. Without the review Claude would have made the same mistakes, only in the code. Everything is written, the tests are green, it's released. Somebody sends a file from a phone, and it doesn't work. Claude fixes it: now the server recognizes a PDF by the extension. But there's no extension, and it still doesn't work. Now by the type, but the type is different, and again it doesn't work. And every time somebody has to run into the bug, find out where it comes from, fix it, test it and release it again.

With the review these mistakes never got into the code: each of them was fixed in the plan, in a few lines. A week later Claude wrote the code from this plan. In the test the server got exactly what the app sends, and all three cases worked the first time.

## What it costs

The whole review of the 473-line plan, with all rounds and fixes, costs $25 at `medium` effort and $40 at `xhigh`: the first one found 6 of the 7 problems, the second all 7. For 875 lines, by my estimate, it would be about $80. These are all API prices, when you pay for every request. If you have a subscription, you don't pay extra, but the review eats into your limits.

One round takes from 5 to 40 minutes, the whole review from 20 minutes to three hours. Claude works on its own during this time, and asks you about things that neither the plan nor the code answers.

For me it's worth it: I'd rather wait for a few more rounds than look for bugs in finished code. How many hours it saves and how much of my limit it takes, I haven't measured.

## What it doesn't promise

**Almost everything it finds is small.** In the PDF plan nine rounds found about 60 things, and only four of them were serious mistakes. But the skill rarely makes things up: in the same four December reviews the orchestrator threw out only one of 86 findings. (There were fewer fixes, 72, because the agents often report the same thing.)

**The skill itself decides what's serious.** In 62 reviews the first check found something serious, but I have detailed notes for only three of them. In those, everything serious from the first round turned out to be real. I haven't rechecked the others.

**It doesn't always get to zero.** Since I added the fifth agent, I've run 18 reviews. In 17 of them the last round found less than the first, but only 8 got to a clean round. Some went in circles: the skill asked me what to do, and I stopped the review.

**A clean round doesn't mean that the plan is perfect.** Before I measured anything, I had checked the same 875-line plan for work. The fifth round was already clean, but only 10 of the 17 problems had been found. Later I also made the agents stricter, and now they find 14 or 15 right away, in the first round.

## How to try it

1. Install the skill. You need [Claude Code](https://code.claude.com/docs) and one command from the [README](https://github.com/cppmyjob/converging-review#quick-start).
2. Ask Claude to make a plan for some big task.
3. When the plan is ready, type `/converging-review` and the path to it, for example `/converging-review docs/plan.md`. (In plan mode press `Esc` first, you don't need the path there.)

By default the skill runs one round, shows what it found and asks you what to do next: fix everything and go on to the end, fix only this, or change nothing. It makes the fixes directly in the plan files. And if you want the whole review at once, type `/converging-review docs/plan.md until convergence`.

As for effort (that's how thoroughly Claude thinks), try starting with `medium`, see what you get, and then raise it with `/effort`. The higher it is, the more the skill usually finds, but the faster your limits run out.

And if you don't want to install anything, take [one Markdown file](https://github.com/cppmyjob/converging-review/blob/main/converging-review.md) and ask Claude to check the plan with it.

## What's next

Now I almost always check a plan with this skill before I start on the code. In my opinion, this is what lets me write code with as few mistakes as possible, although I don't actually look at that code. Of course, it doesn't solve all the problems of programming: after the plan there's still the code review, which agents do too, and the tests. I'm writing a series of articles about how I think code should be written with agents, when you don't write it by hand. The first two are out: [the whole workflow](/posts/agent-workflow/) and [what it changed, in numbers](/posts/did-ai-make-us-faster/).

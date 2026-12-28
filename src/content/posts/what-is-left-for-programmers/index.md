---
title: "AI agents made code cheaper, but not my attention: what’s left for programmers?"
description: "How AI coding agents are changing our work, what my Claude Code workflow already does, what it still lacks, and one thing worth counting in your own repository."
testedWith: "Claude Code, December 2026"
card:
  src: ./card.png
  alt: "Up to ten agents work for me at once, but I can handle only four tasks at once"
published: 2026-12-28
---

I haven’t written code by hand for about a year now, not counting small edits. Agents write it (in my case it’s Claude Code), and I give them tasks, answer their questions and decide what to fix. The whole process, from the plan to the archive, has eight stages, and I described it in [a separate article](/posts/agent-workflow/). I can work on up to four tasks at once (a task is a ticket), and there can be up to ten agents running at the same time, because I start separate ones for a review, for example. I could start even more agents, but I can’t handle more than four tasks: switching between them gets hard, and my brain starts to boil.

And the more I think about how software development is changing, the more one question worries me: if things go on like this, what will be left for a programmer, and is my process ready for that?

The way I see it, agents will write and read the code, and a programmer will watch how the work is going and judge it by metrics, for example by how many tasks get sent back from QA. I already have the first half: agents do the plan, the code, the review and the test in the browser. The second half isn’t there yet, because I get almost all of my metrics only when I ask an agent to count something.

## What’s changing?

Writing code and finding bugs are getting cheaper. They used to take a person’s time, and now they take a lot less of it. True, they take money instead: in December one of my tasks, with 73 lines of code (without the tests), cost $109 at API prices, that is, if you pay for every request. Of course, this is where a subscription helps.

Since code is getting cheaper, there are more and more changes in repositories. [In the Go project](https://go.dev/blog/llm-era), more than twice as many changes came in over the past three months as in the same months a year ago, but only 30% of the ones from casual contributors get accepted now, and it used to be twice that. For more than fifty years Donald Knuth had been asking readers to send him the mistakes they found in his books, but in November he [temporarily stopped taking them](https://www-cs-faculty.stanford.edu/~knuth/moratorium.html). With AI they come in faster than he can read them, and he checks every one himself.

So writing something and sending it in has become easy, but it’s still a person who has to decide.

## And what isn’t getting cheaper?

Human attention. You can start as many agents as you like, but there’s only one person deciding for all of them. Addy Osmani [compares this](https://addyosmani.com/blog/orchestration-tax/) to a program with many threads and one lock: if you start eight agents, you won’t think any faster, you’ll just have a longer queue waiting for you.

And people already run a lot of them. [At Anthropic](https://www.anthropic.com/institute/scaling-agents), in October a typical employee on a research team had about ten agents working at once at the busiest time of day, and one in ten had at least fifty. On my busiest days I have up to ten. But I still can’t get past four tasks, because in each of them I’m the one who answers the questions, and I’m also the one who decides what to fix.

There are two ways out. You can run only as many agents as you can handle and still read their code properly, and that’s what Osmani recommends. Or you can leave the reading to other agents while you watch how it all works. I went with the second one, but I don’t have many metrics for that yet.

## So you don’t have to read the code anymore?

I hardly read my code, at most I skim through it. The way I see it, reading code with your own eyes is already a thing of the past. But for me that only works because of three things.

First, both the plan and the code are checked by other agents, ones that didn’t write them. Of my 35 tasks that went through all the checks, 23 had a serious mistake in the plan, six had one in the code, and in seven the browser test found one. (Whether it was serious or not was also decided by an agent.) For the plans I use a skill I made, [converging-review](https://github.com/cppmyjob/converging-review). You can install it with one command.

Second, after the agents there’s also a human QA who checks the program. Since I started working with this process, two of my forty-seven tasks have been sent back, and before that it was one in three. But QA still finds something in one task out of five.

Third (and I think this is the most important one), the code itself is prepared for agents. There are rules for how it should be organized: which ready-made components to use, how to write controllers, SQL and forms, and what the agent mustn’t do. These rules are right there in the repositories, the agent follows them when it writes the code, and then the review goes by the same rules. And if you don’t give the agent any, it’ll write the code the way it sees fit.

But not everyone agrees that you can stop reading the code. In the Go project, for example, human review is mandatory. The Go blog says that for a prototype, a game or a quickly built web page it may be enough that it all works, but in banking, healthcare, compilers and libraries a mistake costs too much. For programs like that I agree. Mine is a different case: a website and mobile apps that people use to send documents. But the review looks for security holes here too.

The Go blog also says that if you don’t write or read the code yourself, you stop understanding it and lose valuable experience. That’s true too: sad as it is, the art of programming is dying out.

## Then what should a programmer do?

All that’s left is to watch the process and change it when something goes wrong. For example, I ran into a problem with the fixes for what the review finds.

In the fall they kept going in circles. The review found something, the agent fixed it, and the next review found a mistake in the fix itself, and so on, several times over. At the end of November I asked an agent to count how many new findings turned up in lines that had just been changed. All the findings and the fixes are in files, so the agent could count this for all the tasks, not only mine. After that I kept changing the process and counting again:

| What I changed | New findings per hundred fixes |
|---|---|
| Nothing yet, this is up to November 26 | 37 |
| Added a rule to `CLAUDE.md` (it’s a file with rules for the agent) about how to fix things | 46 |
| Made a separate skill for fixes, that is, a set of ready-made instructions | 34 |
| Since December 23 one more agent has been reading fixes before the commit | 53 so far, but you can’t compare it |

The fewer new findings, the better. The rule about how to fix things didn’t help: the number of new findings didn’t go down. With the new skill there were fewer, but that was only nine days, so it could just be chance. And on December 23 I changed the review itself too, and now it finds more. So you can’t compare the last number with the others.

But fixes that go in circles are already getting caught. Since December 24 the review itself has been noticing when that starts happening in one place. Then a separate agent looks for the common cause, and that’s what has to be dealt with, not every mistake one by one. By December 28 more than ten places like that had turned up.

## What do I already have?

Inside the stages themselves, I’ve already given agents almost everything that can be given to them. They make the plan, check it, write the code, review it and try the program in the browser. They put the plan, the findings and the reports into git, so you can count a lot of things, even after the fact. It’s just that almost nothing gets counted automatically.

Here are the same eight stages and what happens after them. The middle column shows where a person is needed, and the right one shows if there’s a number that tells you how things are going:

![The eight stages of the process and two steps after them. A person is needed at every stage: they answer questions while the agent makes and checks the plan, start the coding, the review and the archiving, decide what to fix, read the test report and merge the code. Only the plan review always has a number. For the code, the review, the fixes, the browser test and the QA check it was counted on request. For the plan, the pull request, the archive and the mistakes found after the release there’s no number](numbers.svg)

## What’s missing?

**Automation.** I start every stage by hand. The agent writes the code and stops, and then I have to notice that and say “review the code”, then “go through the findings”, then “send it to testing”. And when there are four tasks, I have to keep switching between tabs, and it’s really inconvenient.

So that I don’t have to jump between tabs, I’m now completely rebuilding my project [gripterm](https://github.com/cppmyjob/gripterm/tree/control-panel). The idea is to have all the agents in one window, to see which of them is waiting for an answer, and to control them right from there. It’s not a new idea, and some people have already gone down this road. But I want to build it myself, in a way that I think will be convenient both for my process and for other developers. It won’t make decisions for me, but at least I won’t have to look for the agent that has stopped. The new version isn’t ready yet, so it’s too early to use it.

**Metrics.** They’d show how the process is going, and right now I can’t see that. Only [the skill that checks plans](/posts/converging-review/) shows its numbers without being asked, and now the review also notices when fixes go in circles. Everything else was counted by an agent because I asked, and usually just once. So I find out about a problem when I run into it myself, like I did with the fixes. I don’t have a ready-made solution for this yet. I think you could start with three numbers: how many new findings the fixes bring, how many tasks QA sends back, and how many mistakes are found after the release. I haven’t counted the last one at all yet, and without it you can’t tell if the checks themselves work well.

## How to try it

If you work on one task with one agent, you probably don’t need any of this: you can see what’s going on anyway. But if you already have several tasks, try counting at least one thing. Fixes are the easiest, because the git history is all you need for them. Open an agent in your repository and ask it:

> Take the last 50 commits that fix bugs and are more than 30 days old. For each one, check in git if the same lines had to be fixed again within the next 30 days. Don’t count tests, comments or imports. Tell me how many fixes like that there are, and show both commits for each one. Don’t change anything.

For example, in the open-source project [Hono](https://github.com/honojs/hono) different agents counted from 5 to 7 fixes like that out of 50. You can’t compare that with my numbers: mine come from the review findings, not from git. Compare your number only with your own earlier one: change something in your process and count again in a couple of months. Just remember that with fifty fixes a small difference doesn’t mean anything.

And open a few of the cases yourself, because here too it’s an agent that does the counting, and it can be wrong. If your fixes really do have to be redone often, ask a second agent, one that didn’t write it, to read the next fix before the commit. In my case an agent like that found 12 of the 13 known mistakes in five old fixes.

How the whole process works is in [the article about it](/posts/agent-workflow/), and what it changed and what it costs is in [the one with the numbers](/posts/did-ai-make-us-faster/). If you run the count on your own repository, tell me what you got.

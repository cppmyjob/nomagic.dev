---
title: "QA sent back one in three tasks my AI agents did. Now it’s 2 of 47"
description: "Does AI make developers faster? My numbers with Claude Code and OpenSpec: code, bugs, tasks sent back from QA, and the cost per task."
testedWith: "Claude Code and OpenSpec, August to December 2026"
card:
  src: ./card.png
  alt: "A bar chart of the tasks QA sent back to me: 10 of 21 with Cursor, 11 of 41 with Claude Code, 2 of 47 with the process"
published: 2026-12-27
---

In the [previous article](/posts/agent-workflow/) I showed how I've organized my work with AI agents: first a plan and a review of that plan, then the code, a code review, fixes and a test in the browser, and after that a pull request and the archive. Eight stages is quite a lot, and you may wonder why there are so many. After all, you can just give an agent (in my case it's Claude Code) a ticket and ask it to write the code.

That's more or less how I used to work, first with Cursor, then with Claude Code. Little by little it got me two to three times more code than just ChatGPT in the browser, but one in three of my tasks got sent back from QA (that's people, not agents). In the summer of 2026 other agents were already reviewing my big plans, a separate agent was testing the program in the browser, and I mostly looked through the code myself, but I ran all of this by hand. One task in four still got sent back.

[OpenSpec](https://openspec.dev), which I switched to in August, helped me bring these checks together into one process. It's a ready-made workflow: the agent first writes a plan and puts it into files, and only then writes the code from it. You can customize it for your own needs, so I added my own checks to it. Now agents review the code too, and they pass the plan, the findings and the reports to each other through git. With the process I get about as much code as I did before it, but since August only two tasks out of forty-seven have been sent back.

Below I show where these numbers come from and how far you can trust them, what it all costs, and how to try it yourself if you'd like to.

## What changed

In short, agents do help: I get two to three times more code with them than with just ChatGPT, and since I set up the process, hardly any tasks get sent back.

![Top: how much new code I deliver in a week. With ChatGPT 1, with Cursor 1.6, with Claude Code 2.8, with the process 3.4. Bottom: how many of my tasks were sent back from QA. With Cursor 10 of 21, with Claude Code 11 of 41, with the process 2 of 47. In the ChatGPT period there were too few tasks](speed-quality.svg)

At first the only AI I had was ChatGPT in the browser, if that. In March 2025 I got Cursor, that fall I moved to Claude Code, and since August 2026 I've been working with the process based on OpenSpec. I counted the code from git: how many new lines come out in a week, not counting tests, comments and blank lines, with the ChatGPT period taken as 1. The other numbers come from Jira: a task counts as sent back when it goes from testing back to development. Everything is as of December 27, 2026.

Before the process, counting Cursor and Claude Code together, 21 of my 62 tasks were sent back (including 7 of 28 in the summer of 2026), and with the process it's 2 of 47. Almost all of my tasks were and still are checked first by the same person. And it's not that there hasn't been time to send the new ones back yet: before, 17 of 62 were sent back within the first week, and now it's 2 of 41 (the other six aren't a week old yet). It doesn't look like chance either.

True, not everything gets sent back now. Some of what the tester finds goes into separate tickets, and most of those I opened myself. If you count them too, something used to turn up in two tasks out of five, and now it's one out of five, so it only dropped by half.

So the speed came from the agent itself. Tasks also got sent back less often with Claude Code than with Cursor, and it almost stopped when I set up the process. I can't prove that the process is the reason, and I'll explain why below.

## Where the mistakes went

Many of them are now found before the task gets to the tester. Of these forty-seven tasks, 35 went through all three checks (of the plan, of the code and in the browser), and a serious mistake was found in 27 of them, in some at more than one stage. (The other twelve were very small, had no interface, were checked together with another task, or were done back in August, when not everything was ready yet. None of them were sent back, but there are only twelve of them, so that doesn't tell you anything.)

![The eight stages of the process and 35 tasks. The plan review found a serious mistake in 23 of them, the code review in 6, the fixes in 1, the browser test in 7. No serious mistakes were found in 8 tasks](stages.svg)

**The plan review found something serious in 23 tasks.** Most often it means that if you followed the plan to the letter, it wouldn't work. It was like that with the plan from [my article about plan reviews](/posts/converging-review/): you could have sent a file from the website, but not from a phone. And sometimes a plan contradicts itself. There's almost never any code yet at this point, so all you have to fix is text.

**The code review, in 6.** For example, if somebody had attached an ordinary picture to a form, it would have stayed “being checked” forever, and they couldn't have submitted the form. One more mistake turned up at the fixes stage, when the agent was going through the review findings. I didn't count violations of the code rules here, and smaller mistakes were found in most of the tasks.

**The browser test, in 7.** One time the review said the code could be merged, and an hour later the test showed that not a single page would open in the section for employees. The review mostly reads the code, while here the agent opens the program itself and tries to use it.

Each check found things that the one before it had missed, so I kept all three. But even together they don't catch everything: the tester finds something in one task out of five. Both tasks that were sent back had passed all the checks: in one the tester found an old bug with an extra folder in the documents, and in the other they asked for a filter that works like the ones on the other screens. And a few more mistakes were found only after the release, I haven't counted how many in all.

I already had the plan review and the browser test in the summer, and one task in four still got sent back, so those two probably aren't enough on their own. I used to ask agents for a code review only now and then, and with the process it became a permanent step that runs again after every change. I can't say if that's what helped.

## But is it faster?

Yes, but the gain came along with the agent, before there was any process. It feels like I work at least twice as fast, but it's easy to fool yourself, so I decided to count. The number of tasks won't do here: the ones I get are complex, and one takes a day while another takes a month. That leaves the code, and even before the process there was two to three times more of it in a week, so “at least twice” looks right. Of course, more code doesn't mean more value, and I haven't measured the value.

You can't tell from the code if the process itself added anything: the weeks are very different, and 2.8x without it and 3.4x with it are almost the same thing. But I don't see a slowdown either, although there are more checks now: while the agents check one task, I work on another. True, for the first month and a half, while I was putting all of this together, I worked on the actual code half as often, and there was no more of it than with ChatGPT, but later I caught up.

## What about everyone else?

Their numbers are up too. On our team, if you believe Jira, a person closes twice as many tasks on average as in 2022, the last year before ChatGPT. But it's hard to say how much of that comes from agents: a person starts only 1.4 times as many tasks, and the rest is mostly because fewer tasks get stuck. Besides, tasks are now split into smaller ones. And these are tasks, not code, so you can't compare them with my numbers.

In studies the gain is smaller than mine. At [Microsoft](https://arxiv.org/abs/2607.01418), people who started using Claude Code or Copilot CLI merge 24% more pull requests than they would have without them. And a [study from Harvard](https://fion.ac/jellyfish.pdf) (the December 16, 2026 version) looked at 655 companies: with agents they opened 36% more pull requests but closed only 14% more tasks, and even that is only borderline significant.

## Can you trust this?

Not all of it. Jira shows that my tasks have almost stopped getting sent back, but you can argue about the rest:

| Objection | Answer |
|---|---|
| Maybe it's the new model? | Maybe. Opus 5 came out about three weeks before the process, and in that time 3 of my 11 tasks were sent back. Opus 5.5 came out a month after I started the process, and by then I'd finished only seven tasks, one of which was sent back |
| Maybe the tester just sends fewer tasks back? | Partly, yes: overall, other people's tasks get sent back less often too, but the drop isn't as sharp. Also, for almost every task the agent now tells the tester what to check, and sometimes what not to count as a bug |
| Maybe the tasks got smaller? | It doesn't look like it: a typical task used to have 150 to 200 lines of new code, and now it has about 300. And of the big ones, from 500 lines up, only one out of fifteen was sent back |
| Isn't it the agent that decides what's serious? | It is. That's why another agent read the serious ones again: of the 13 tasks where the browser test failed, 7 had something that was actually serious (those are the ones in the chart), and so did about two thirds of the plans that still have records. So instead of 27 tasks it would probably be about twenty |

And the main thing: all of this is about one person and the same set of programs, so it may turn out differently for you.

## What a task costs with Claude Code

A lot, and the checks cost more than the code itself. I worked out the full cost of three tasks from December at API prices, that is, if you pay for every request, and it came out like that for all three. For example, for one with 73 lines of code (without the tests), the plan and the code cost $37 and the checks $72, and more than half of the $72 went to the plan review. (That's Claude Opus 5.5 at `xhigh` effort. Effort is how thoroughly the model thinks.) And in one month, on one of my two machines, there were ten tasks over $100 each, and the most expensive one came to $726.

If you have a subscription, you don't pay extra, but your limits run out fast, and I haven't measured how much of them all this takes. Whether the whole process is worth the money is too subjective to say, but as long as I'm on subscriptions, for me it is. And really small tasks don't need all of it, so I skip some of the stages for them.

All this also takes attention. I'm the one who answers the agents' questions and decides what to fix, and I can't handle more than four tasks at once: switching gets hard, and my brain starts to boil.

## How to try it

If you want to try this yourself, here's how you can do it at the moment. Or wait: I'm planning a few more articles that describe the whole process.

1. Install my skill [converging-review](https://github.com/cppmyjob/converging-review#quick-start), which is a set of ready-made instructions for Claude Code (it takes one command from the README). Then ask the agent to make a plan for one big task and save it to a file, for example `docs/plan.md`, and type `/converging-review docs/plan.md`. (In plan mode press `Esc` first, you don't need the path there.) The skill runs one round of review, shows what it found and asks you what to do next. For me such a round at `xhigh` effort takes from 5 to 40 minutes and costs $7 to $14 at API prices. At `medium` it's cheaper.
2. When the code is written, commit it and type `/code-review` in a new session. Claude Code already has this skill. I have my own for code reviews, and I haven't compared the two.
3. Start the program, and ask the agent to open it in a browser and try to use it. For that the agent has to be connected to a browser, I use [Playwright MCP](https://github.com/microsoft/playwright-mcp). If the program needs a login, log in yourself.

You don't have to do everything at once. In my case the plan review finds the most, and it's easier to fix things while there's no code, although the review alone won't stop tasks from getting sent back. And if you don't want to install anything, take [one Markdown file](https://github.com/cppmyjob/converging-review/blob/main/converging-review.md) and ask the agent to check the plan with it, one round to start with.

I brought these steps together into one process with OpenSpec, and you can already try that too. How all eight stages are built on it, and what you need to prepare in the repository, is in the [previous article](/posts/agent-workflow/). I haven't published my other skills yet.

There will also be stories from real life in this series: where the process helped and where it didn't. And if you do try it, tell me how it went, especially if you got the opposite result.

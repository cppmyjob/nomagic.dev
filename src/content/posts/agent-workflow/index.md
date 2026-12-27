---
title: "My OpenSpec workflow with Claude Code: from Jira ticket to merged PR"
description: "How I work with AI agents: a plan in OpenSpec, a plan review, code, code review, fixes and a browser test. Eight stages and a diagram of who does what."
testedWith: "Claude Code 2.1 and OpenSpec 2.2, December 2026"
card:
  src: ./card.png
  alt: "The eight stages of one task: plan, plan review, code, code review, fixes, test, PR, archive. Other agents check the work at the plan review, the code review and the test. After the fixes the code goes back to review"
published: 2026-12-26
---

I'd like to share how I've organized work with AI agents at my company. This way you can write good code with as few bugs as possible. I think a programmer of any level can handle it, and even people with only a basic idea of what programming is, as long as the repository is prepared. I built the process on [OpenSpec](https://openspec.dev), a workflow for spec-driven development (SDD), because it already has a good foundation and plenty of room to customize it for your own needs.

In short, an agent (in our case Claude Code) first makes a plan, then writes the code from it, and other agents check both. People answer questions, decide what to fix in the code, and merge it.

I'm planning a series of articles about this process, and this is the first one. For now it's just an overview, I'll go into more detail in the next articles. There's a lot of material, and there's no way to fit it all in at once. So, as they say, we'll eat the elephant one bite at a time.

Here's who does what at each stage:

![A diagram of the OpenSpec workflow in eight stages, from top to bottom. The developer owns the task: plan, plan review, code, code review, fixes, test, pull request, archive. The PM answers questions during the plan, the plan review, the code review and the test. The lead reads the plan if asked, reviews the code, merges it and moves the review to the archive. The test agent gets a handoff and returns a report, and after the merge and the deploy a human QA checks the ticket. After the fixes, and after the changes that come out of the test, the code is reviewed again](process-wide.svg)
![A diagram of the OpenSpec workflow in eight stages, from top to bottom. The developer owns the task: plan, plan review, code, code review, fixes, test, pull request, archive. The PM answers questions during the plan, the plan review, the code review and the test. The lead reads the plan if asked, reviews the code, merges it and moves the review to the archive. The test agent gets a handoff and returns a report, and after the merge and the deploy a human QA checks the ticket. After the fixes, and after the changes that come out of the test, the code is reviewed again](process-phone.svg)

Like everybody else, we work from tickets (we use Jira), and the description of the ticket is the starting point for the whole process. One developer, for example me, takes the task from start to finish, and the others join in when they're needed. The dashed boxes are things that don't happen in every task, and if a stage isn't needed, it's simply skipped. The red arrow means that after any change the code goes back to review. And lines like `/git-review-code` are skills: ready-made instructions for the agent, so that you don't have to explain the same thing to it every time.

## How I run it

When you first get to know OpenSpec, you run into a whole lot of commands that you have to use in one case or another. But in fact you don't need to remember their names. The developer writes in plain words, for example “make a plan for this ticket” or “review the code”, and the agent works out which skill to use. You just keep the diagram above in your head and ask for this or that step in plain words.

So I usually say something like “start a new workflow” and drop in a link to the Jira ticket. We work with Jira through MCP, so the agent reads the ticket itself and starts looking into the task.

We keep OpenSpec in a separate repository, not together with the code. It's more convenient because we don't have a monorepo: one application can have two repositories, backend and frontend, and the plan is the same for both. Besides, in some of them any commit to the shared branch starts a deploy right away. The paths to all our applications are simply written down in CLAUDE.md on the developer's machine, so the agent knows where everything is and where to look.

The agents write the plan, the review findings, the instructions for testing and the test report to files, and these files are in git. So you can continue the work in another Claude Code session. The new session knows nothing about what happened in the old one, it just reads the files and goes on from the same place. And that can be on another computer, or even with another developer.

## 1. Plan

The work always starts with planning, and this is the first step in OpenSpec. It creates a “change” (that's what OpenSpec calls it) with several files inside: why the task is needed, how to do it, how everything should work in the end, and a to-do list. The agent doesn't touch the code at this stage.

While it's planning, the agent can search the code, search Jira or the internet, or ask you about anything that isn't clear. If there are still questions about the ticket, the developer asks the PM in Jira, and the answers go into the plan.

## 2. Plan review

I always check complex plans, because very often there are serious problems in them that I didn't notice at first. In my experience, on real plans from work the first check has never come up empty. If a mistake is missed, the agent carries it into the code and into the tests, and you get green tests and a program that doesn't work. For a small task you can skip this stage.

To check plans I use a skill that I made, converging-review, and I already have [a separate article about it](/posts/converging-review/). The developer runs it, and it checks if the files and functions from the plan really exist, if the plan contradicts itself, if it'll solve the problem, and what will break after the release. How it works inside is better explained in that article. What we get in the end is basically a plan that's consistent and ready to implement, and the review doesn't find serious mistakes in it anymore.

There can be questions for the PM at this stage too. And if the developer asks, the lead reads the plan as well.

## 3. Code

The developer says “implement the plan”, and the agent goes down the to-do list, writes the code and the tests, and ticks off what's done. If something isn't clear, or there's more work than the plan expected, it stops and asks.

In practice I don't write code by hand. At most I skim through it to see what's coming out and if it matches how I understand the rules that are written down for the agent in the repository. Basically, that's my job as a programmer these days. Good or bad, that's what we live with now.

## 4. Code review

Tests alone aren't enough, because the same agent writes them, and from the same plan. So next comes a review by other agents, with a separate skill, `/git-review-code`. First the developer runs it, then the lead. The skill puts the review and its findings into files in the same OpenSpec repository. Usually developers run the review themselves, on their own machines, and when they think that all the problems are fixed, they ask the lead to check. The lead's job comes down to looking at the changes from a different angle and making sure that the generated code follows the rules.

Sometimes you can see from the code what it does, but it isn't clear from the ticket if it should do that. Then the developer goes to the PM with a question again.

This skill doesn't change the code, and it doesn't even suggest how to fix it. I did that on purpose: it doesn't have the full context, and its advice could easily be wrong. For the fixes there's a separate skill, and that one looks into everything first.

Note that the code review doesn't happen just before the ticket's branch is merged into the shared one. It happens right after the code is written. There are a few reasons for that. A person doesn't actually write the code, so it's cheaper to get it into shape with this skill. In my experience, it finds problems that an ordinary developer didn't think about, or was too lazy to think about. So it pays to catch all the problems at this stage, and then only the testing is left. And it turns out that more than half of the tasks pass the first round of testing right away. That's because of the planning, the plan review and the code review: all together they keep mistakes to a minimum. Often the code can be merged right after that first round.

## 5. Fixes

This skill, `/git-fix-review-code`, is the newest one, I made it in December. Before that I kept typing more or less the same thing: “go through the code review findings critically, plan a fix and give it to me for approval”. Besides, the fixes sometimes went in circles, when a new fix created new problems, but that's a topic for another day.

Now it's enough to say “go through the findings”. The agent takes every open finding and first checks it against the code: is it true, who will run into it, and is the same thing wrong in other places too. Then it suggests fixing it, fixing a part of it, or not fixing it, and in that case it explains why. The developer still decides, and only after they approve does the agent change the code, build the project, run the tests and tick the finding off as fixed in the findings file.

Before the commit, one more agent, one that didn't write the fix, reads it and checks if the finding is really closed and if anything else got broken. (Really small fixes, when the program behaves the same as before, don't need this.) After the commit there's another review, because a fix is new code too.

## 6. Test

Testing used to be my biggest bottleneck, and this stage takes a huge part of the work off me. The review mostly reads the code, while here the agent opens the program in a browser and tries to use it.

There are two agents here, each in its own session. The developer tells the one that wrote the code “send it to testing”, and it prepares a handoff: what has changed, what should work and what the review couldn't check. The second one is called the test agent in the picture. It takes the handoff from git, goes through everything in the browser and puts a report back into git: what works, what doesn't and how it can tell. Nothing else connects them, so the test agent can also work on another computer. While it's working, nobody touches the code for this task, otherwise the report would be about different code.

Then the developer goes through the report and decides what to fix, what has nothing to do with this task, and what isn't a bug at all. If it isn't clear whether it's a bug or it was meant to be that way, they ask the PM again. The agent adds what has to be fixed to the to-do list and does it, then there's another review, and after it another test. This time not everything is checked, only what failed and what was fixed.

It doesn't replace a person completely, and sometimes you still have to look at a new interface with your own eyes. In my experience, in 95% of cases the UI looks fine, but in the other 5% there can be problems that only a person will see.

## 7. PR

The agent writes the description of the pull request too. It takes the plan and the test report and writes what was changed and why, what was tested and what wasn't. There's no point in doing this by hand, because everything is already in the files.

The lead merges the code. Only serious findings can stop the merge, for the others an answer in the findings file is enough. After the merge and the deploy the ticket is checked by a human QA.

## 8. Archive

When the code is merged, the plan goes to the archive, and its requirements are added to the general description of how the program works. At first even I didn't understand what this was for, but it turned out that the next plan for the same part of the program already starts from this description.

The review findings and reports go to the archive too, the lead does that, and the working folder keeps only what isn't finished yet.

## What makes it work

All of this will only work if the repositories of your applications are prepared for this kind of workflow, otherwise nothing will come of it. The agent doesn't know how you write code in your company, and if you don't tell it, it'll write the way it sees fit. For example, it'll add unnecessary comments, or add a new property to a shared component just because one ticket needs it.

That's why the application repositories have their own CLAUDE.md files. Such a file says how the application is organized, which ready-made components to use, what the agent mustn't do, and how to build the project and run the tests, so that the agent can check its own work. The detailed rules are kept separately, by topic: controllers, SQL, forms and so on. The agent reads only the ones it needs for its change, otherwise the rules just clog up the context. The agent can write the first version of CLAUDE.md itself, Claude Code has the `/init` command for that, but then you have to keep adding to it. I started in September 2025 and I'm still adding: when I see that the agent keeps making the same mistake, I add one more rule.

## What's good about this workflow

1. A developer can work on several tasks at once. For example, they've asked the PM a question, and while they're waiting, they can start on another task. Everything is recorded in the repository, so they can come back to the first one and remember where they stopped just by asking the agent. I've found that I can work on four tasks at the same time (besides reviewing other developers' code, answering questions in tickets and so on). No more than that, because the cognitive load gets heavy right away. If you can do more, tell me about it.
2. Anyone can take over. All the decisions and everything that was done on a ticket stay in git, so any other developer can pick it up and go on.
3. The quality of the code stays stable and bugs are kept to a minimum, whatever the level of the developers. Yes, really: sad as it is, the art of programming is dying out. Basically, the quality of the result comes down to how the developer answers the agent's questions (and here, yes, sometimes you have to think hard and not just pick what the agent recommends). It also helps to know a little about the domain of the application and to understand when to ask the PM.
4. You don't have to wait until somebody finds the time to look at your code. You can run the review yourself as soon as the code is ready, ten times in a row if you like, and by the time it gets to the lead it's already cleaned up.
5. You can change the process to suit yourself. Almost all the skills are in the same repository as the plans, so when I change something in them, the others only need to pull. True, big skills aren't that easy to edit, and that's the problem I first made converging-review for.
6. QA doesn't waste time working out what to check and how. The agent writes a comment in Jira about what was done and what's worth checking, and I just read it before it's posted.
7. You don't have to know the whole program by heart. Even I don't know how to do some things in it through the interface, but the agent finds that out when it's testing.
8. You can count what helps and what doesn't. The findings and the fixes are in files, so I once asked the agent to count how many fixes had caused new findings. It turned out to be quite a few, and now one more agent reads a fix before it's committed.

## What's next

So that's the whole process. Of course, it's not a silver bullet, and it doesn't solve all the problems of programming.

You can try OpenSpec and [converging-review](https://github.com/cppmyjob/converging-review) right now. I haven't published the other skills yet.

The next article is about numbers: [what AI agents and this process changed in my work, and what it costs](/posts/did-ai-make-us-faster/). After that I'll tell some stories from real life, where this process helped and where it didn't.

---
title: "I kept forgetting to switch from Fable back to Opus. Now the model is always on screen"
description: "A small status line for Claude Code: which model is on, whether your limit will last until it resets, and how long the prompt cache has left. Three commands to install."
testedWith: "Claude Code 2.1, December 2026"
card:
  src: ./card.png
  alt: "Still on Fable? The status line shows claude-fable-5-2, circled in red, a weekly limit that runs out on Tuesday at 00:54, and 59 minutes of cache left"
published: 2026-12-29
---

In Claude Code I kept forgetting to switch from Fable back to Opus. It’s easy to miss: the screen shows the model only at the start of a conversation, and after the first long answer it scrolls away. And I often run my own skill, [converging-review](/posts/converging-review/). It gives a plan to four agents at once, and all of them run on the same model as the conversation. Fable’s tokens [cost twice as much](https://platform.claude.com/docs/en/about-claude/pricing), and I’d only find out after the fact, when my limit had suddenly shrunk. Going back isn’t cheap either: when you switch the model, the whole conversation gets read again.

So in October I made myself a status line that sits under the input box in the terminal all the time. And it definitely helped: now everything I need is in front of me, and I can calmly plan how I use my limits without going into `/usage`. It’s on GitHub, in the [claude-mods](https://github.com/cppmyjob/claude-mods) repository. Here it is, taken from a real screenshot, just cut into pieces and with labels:

![The status line in Claude Code. On the left: 28% of the weekly limit is used, at this pace it runs out on Tuesday at 00:54, and it resets on Tuesday at 19:00; the prompt cache stays warm for another 59 minutes. On the right: the model, the effort and how full the context is](status-line-wide.png)
![The status line in Claude Code. On the left: 28% of the weekly limit is used, at this pace it runs out on Tuesday at 00:54, and it resets on Tuesday at 19:00; the prompt cache stays warm for another 59 minutes. On the right: the model, the effort and how full the context is](status-line-phone.png)

## What does it show?

The model, the effort (that’s how thoroughly the model thinks) and how full the context is. Plus the limit and the cache, I added those later.

In the screenshot 28% of the weekly limit is used, and it looks like there’s nothing to worry about. But if I keep spending it the way I have since the week started, it’ll run out on Tuesday at 00:54, and it only resets at 19:00, so the line says that in red. If the limit is going to last, there’s just the percentage. It can show the 5-hour limit too, but I don’t have one, so that part has only been checked by tests.

With every message you send, the model reads the whole conversation again, and while the conversation is in the cache, that costs almost nothing. But on a subscription it only stays there for an hour after the last message. Say you’ve got 300,000 tokens in there. If you answer in time, they cost 6 cents, and if the cache has already gone cold, $2.40 (that’s Opus 5.6 at API prices). So the line has a countdown, yellow for the last five minutes, and you can see right away when it’s better to answer now and not after lunch.

The line itself doesn’t use any tokens. It’s an ordinary script on your computer, it starts every two seconds and runs for about a tenth of a second. If you have a lot of windows open, you can run it less often: `node install.js --interval 10`.

## Can’t I make one myself?

You can ask Claude Code, it has the `/statusline` command for that. It’ll show the model and the context right away, but the limit forecast and the cache countdown will take some work. Here that’s already done and tested.

You don’t have to configure anything, you just install it and use it. It’s one file of about 370 lines, it doesn’t need any packages, and it doesn’t go online. So you can read all of it before you install it, or ask your agent to.

## How do I install it?

You need Node.js 18 or newer and three commands. Pick a folder you won’t delete later, because the line runs right from it:

```
git clone https://github.com/cppmyjob/claude-mods.git
cd claude-mods
node install.js
```

You don’t have to restart anything: in a couple of seconds the line shows up by itself, even in the windows you already have open. The installer changes one setting, `statusLine` in `settings.json`, and keeps a copy of the old file next to it. If you already have another status line, the installer won’t touch it and will tell you so. Here’s how to replace it, and how to remove mine if you don’t like it:

```
node install.js --force
node install.js --uninstall
```

I’m on Windows 11 myself. On Linux the installer and the tests pass, but I haven’t tried it on a Mac yet. If you install it there, tell me in the comments whether it works.

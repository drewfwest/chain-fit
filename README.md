# Chain fit

Which tickets in a backlog can an AI coding agent take in a row, in one run, without a person?

This repo has two things you can take:

- **[A prompt](prompt/prompt.txt)** that sorts your own backlog into runs, which it calls chains. Paste it into your AI chat with your tickets.
- **A challenge:** beat 65%.

## Beat 65%

Tickets that change the same files are worth building back to back, because that code gets read, tested and released once. But until a ticket is built, nobody knows which files it will change. So you need a rule to guess.

The best rule so far: when a ticket is finished, look at the files it changed, and take next a waiting ticket that names one of them. It's right 65% of the time, and it finds a third of the tickets that share files.

| Rule | Right | Finds | By |
|---|---|---|---|
| **[Names a file just changed](rules/names-a-changed-file.js)** | **65%** (217 of 333) | 33% | the one to beat |
| [Both name the same file](rules/both-name-a-file.js) | 40% (109 of 271) | 17% | |
| [Same area of the product](rules/same-area.js) | 22% (348 of 1,582) | 53% | |
| [Any open ticket](rules/any-open-ticket.js) | 9% (654 of 6,999) | 100% | |

**To win,** a rule has to be right more than 65.2% of the time and find at least 217 matches. Without the second part, one lucky pick would win.

**The prize** is your name at the top of this table.

### Try it

You need [Node](https://nodejs.org) 18 or later. There's nothing to install.

```
git clone https://github.com/drewfwest/chain-fit
cd chain-fit
cp rules/names-a-changed-file.js rules/my-rule.js
node score.js rules/my-rule.js
```

Change `rules/my-rule.js`, score it again, and open a pull request with that one file when it's good. If you don't write code, describe your rule in [Discussions](https://github.com/drewfwest/chain-fit/discussions) and someone can score it for you.

### How a rule is judged

- A rule is one function in one file. It sees what a person would know that day, and never which files a waiting ticket will go on to change. A rule that reads the answers from the data file doesn't count.
- A rule that wins here is checked again on tickets finished in 2027, which aren't in this repo. That shows whether it found something real or just fits these tickets.
- Every pull request is scored automatically. Drew West decides what gets merged.

## The data

[`data/tickets.csv`](data/tickets.csv) is 479 finished tickets from one person's three projects, July to December 2026. Every ticket, project, area and file name has been swapped for a label. `f143.js` is the same file everywhere it appears, and the ending is real.

| Column | What it is |
|---|---|
| `ticket`, `project` | Labels |
| `opened`, `finished` | Days since the first ticket |
| `area` | The part of the product it was tagged with, if any |
| `names` | The code files its text named before it was built |
| `changed` | The code files it changed |

It's one person's work, in tickets that mostly name the files they expect to change. A rule that wins here may not win on your backlog, which is why the prompt tests the rule on your own finished tickets first.

## The prompt

The prompt was run in Claude on [four made-up backlogs](prompt/test-backlogs), three times each, against [answers written first](prompt/test-backlogs/ANSWERS.md). It hasn't been tried in other AI tools. If you try one, say how it went in Discussions.

## Still open

- Does building tickets that share files back to back actually save anything? It hasn't been measured here.
- What lets a run keep going without a person? Most of the lost time was sessions that stopped until someone restarted them.
- What works when tickets don't name any files?

## License

[MIT](LICENSE). Use any of it, for anything, and keep the copyright notice.

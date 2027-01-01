#!/usr/bin/env node
// score.js: how good is a rule for picking the next ticket?
//
//   node score.js                     every rule in rules/
//   node score.js rules/my-rule.js    one rule
//
// It goes through every pair of a finished ticket and one still open that day, in the same project, and asks the rule
// whether the open one should go next. The rule was right when the two turned out to change a file in common.
'use strict';
const fs = require('fs'), path = require('path');

const TO_BEAT = { right: 217, picked: 333 };   // the rule in rules/names-a-changed-file.js: 65%, and it finds 217 of 654
const COMMON = 0.15;                           // a file that more than 15 in 100 of a project's tickets change is left out

const list = (s) => s.split(' ').filter(Boolean);
const [head, ...lines] = fs.readFileSync(path.join(__dirname, 'data/tickets.csv'), 'utf8').trim().split(/\r?\n/);
const keys = head.split(',');
const tickets = lines.map((l) => {
  const t = Object.fromEntries(l.split(',').map((v, i) => [keys[i], v]));
  return { ...t, opened: +t.opened, finished: +t.finished, names: list(t.names), changed: list(t.changed) };
});

const projects = Object.values(Object.groupBy ? Object.groupBy(tickets, (t) => t.project) : tickets.reduce((g, t) => ((g[t.project] ||= []).push(t), g), {}));
for (const p of projects) {
  const n = {};
  for (const t of p) for (const f of t.changed) n[f] = (n[f] || 0) + 1;
  const few = (f) => !(n[f] > p.length * COMMON);
  for (const t of p) { t.names = t.names.filter(few); t.changed = t.changed.filter(few); }
}

// What a rule sees of a ticket that is still open: everything but the files it went on to change.
const unbuilt = (t) => Object.freeze({ ticket: t.ticket, project: t.project, opened: t.opened, area: t.area, names: Object.freeze([...t.names]) });
const built = (t) => Object.freeze({ ...unbuilt(t), finished: t.finished, changed: Object.freeze([...t.changed]) });

function score(rule) {
  const s = { pairs: 0, matches: 0, picked: 0, right: 0 };
  for (const p of projects) for (const a of p) {
    const open = p.filter((b) => b !== a && b.opened <= a.finished && b.finished > a.finished);
    if (!open.length) continue;
    const past = Object.freeze(p.filter((t) => t !== a && t.finished <= a.finished).map(built)), finished = built(a);
    for (const b of open) {
      const match = b.changed.some((f) => a.changed.includes(f));
      s.pairs++; s.matches += match;
      if (rule(finished, unbuilt(b), past)) { s.picked++; s.right += match; }
    }
  }
  return s;
}

const pct = (n, of) => (of ? Math.round((100 * n) / of) + '%' : 'none');
const files = process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync(path.join(__dirname, 'rules')).filter((f) => f.endsWith('.js')).sort().map((f) => path.join(__dirname, 'rules', f));
for (const f of files) {
  const s = score(require(path.resolve(f)));
  const wins = s.right >= TO_BEAT.right && s.right * TO_BEAT.picked > TO_BEAT.right * s.picked;
  console.log(path.basename(f) + '\n  right ' + pct(s.right, s.picked) + ' of the time (' + s.right + ' of ' + s.picked + ' picks)'
    + '\n  finds ' + pct(s.right, s.matches) + ' of the matches (' + s.right + ' of ' + s.matches + ', in ' + s.pairs.toLocaleString('en-US') + ' pairs)'
    + '\n  ' + (wins ? 'BEATS the one to beat' : 'does not beat the one to beat (right more than 65.2% of the time, and at least 217 found)'));
}

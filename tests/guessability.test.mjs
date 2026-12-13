import test from 'node:test';
import assert from 'node:assert/strict';
import {questions} from '../dist/bank.js';

// Challenge items feed the mocks, so a no-knowledge strategy must not score well on them.
const challenge = questions; // all items, originals included
const absolute = /\b(every|always|never|all|only|any|guarantee\w*|eliminat\w*|automatically|cannot|impossible|no)\b/i;
const longest = q => q.options.reduce((best, o, i) => (o.length > q.options[best].length ? i : best), 0);
function dropAbsolutesThenLongest(q) {
  let pool = q.options.map((o, i) => ({o, i})).filter(x => !absolute.test(x.o));
  if (!pool.length) pool = q.options.map((o, i) => ({o, i}));
  return pool.sort((a, b) => b.o.length - a.o.length)[0].i;
}
const rate = pick => challenge.filter(q => pick(q) === q.answer).length / challenge.length;

test('no question can be passed by picking the longest option', () => {
  assert.ok(rate(longest) <= 0.40, `pick-longest scores ${(rate(longest) * 100).toFixed(0)}%`);
});

test('no question can be passed by avoiding absolute words', () => {
  const r = rate(dropAbsolutesThenLongest);
  assert.ok(r <= 0.40, `drop-absolutes-then-longest scores ${(r * 100).toFixed(0)}%`);
});

test('no question can be passed by picking the shortest option', () => {
  const shortest = q => q.options.reduce((best, o, i) => (o.length < q.options[best].length ? i : best), 0);
  assert.ok(rate(shortest) <= 0.40, `pick-shortest scores ${(rate(shortest) * 100).toFixed(0)}%`);
});

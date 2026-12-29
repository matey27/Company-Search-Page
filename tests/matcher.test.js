const test = require('node:test'), assert = require('node:assert');
const { search } = require('../src/matcher.js');
const data = require('../dist/data.json');
const top = q => search(data, q).results[0];
const QUILLON = 'U91543WB1991PTC100411';
for (const q of ['Quillon Agro', 'quilon agro', 'quillon argo', 'Everline Foods', QUILLON, '100411', 'U91543WB1991PTC100412'])
  test(`finds Quillon Agro for "${q}"`, () => assert.ok(search(data, q).results.slice(0, 5).some(r => r.c.number === QUILLON)));
test('missing and extra spaces', () => {
  assert.match(top('blue peak').c.name, /^Bluepeak/);
  assert.match(top('quillonagro').c.name, /^Quillon Agro/);
});
test('half-typed word', () => assert.ok(search(data, 'chandika textil').results.length));
test('nonsense returns nothing', () => assert.equal(search(data, 'zzqxv holdings').results.length, 0));
test('wrong number is labelled', () => assert.match(top('U91543WB1991PTC100412').m.why, /Close match/));
test('filters count hidden matches', () => {
  const r = search(data, QUILLON, { state: 'Kerala' });
  assert.deepEqual([r.results.length, r.hidden], [0, 1]);
});

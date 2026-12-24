const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { rankTitles } = require('../public/search.js');
const site = path.join(__dirname, '../public');
const read = (name) => fs.readFileSync(path.join(site, name), 'utf8');
const html = read('index.html');
test('exact and synonym searches give different rankings', () => {
  const first = rankTitles('Car REPAIR').scores;
  assert.equal(first[0].title, 'Car repair manual');
  assert.equal(first[1].title, 'Car insurance');
  const expanded = rankTitles('car repair', true).scores;
  assert.equal(expanded[0].title, 'Fixing vehicles');
  assert.equal(rankTitles('bike repair', true).scores[0].title, 'Bike maintenance');
});
test('empty, unmatched and punctuation inputs yield zero similarity', () => {
  for (const value of ['', '?!', 'unknown'])
    assert.ok(rankTitles(value).scores.every((row) => row.score === 0));
});
test('cosine scores stay normalized and descending', () => {
  for (const value of ['bike', 'repair car', 'Fixing vehicles', 'vehicle car car']) {
    const { scores } = rankTitles(value, true);
    assert.equal(scores.length, 6);
    scores.forEach(({ score }, i) => {
      assert.ok(score >= 0 && score <= 1 + 1e-12);
      if (i) assert.ok(scores[i - 1].score >= score);
    });
  }
});
test('local references and fonts are present and portable', () => {
  const assets = [
    ...html.matchAll(/(?:href|src)="([^"]+)"/g),
    ...read('style.css').matchAll(/url\(['"]?([^'")]+)['"]?\)/g),
  ];
  assert.ok(assets.length > 10);
  for (const [, url] of assets) {
    if (/^(?:https:|mailto:|#)/.test(url)) continue;
    assert.ok(!url.startsWith('/'), url);
    assert.ok(fs.statSync(path.join(site, url.split('?')[0])).size > 0, url);
  }
  assert.ok(html.indexOf('search.js') >= 0 && html.indexOf('search.js') < html.indexOf('main.js'));
  assert.ok(fs.existsSync(path.join(site, 'cover.png')));
});
test('section links have targets and IDs are unique', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) {
    // The four articles are inserted by the project renderer.
    if (/^p[1-4]$/.test(target)) continue;
    assert.ok(ids.includes(target), target);
  }
});

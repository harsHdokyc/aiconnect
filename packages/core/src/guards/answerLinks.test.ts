// The hosts a site lists for an answer's links: each is read as the browser writes a link's host, so the way the site
// spelled it changes nothing, while an entry that is more than a host still allows no link.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { linkAllowed, validateAnswer } from './answerGuard.ts';
import type { AnswerContext } from './answerGuard.ts';

const listing = (host: string): AnswerContext => ({
  salt: 'a7b3f9e2c1d4', origin: 'https://shop.example', policy: { allowedLinkHosts: [host] },
});

test('a listed host allows its links whatever its case, its script or a final dot', () => {
  assert.equal(linkAllowed('https://docs.example.com/guide', listing('Docs.Example.com')), true);
  assert.equal(linkAllowed('https://guides.docs.example.com/a', listing('DOCS.EXAMPLE.COM')), true);
  assert.equal(linkAllowed('https://bücher.example/a', listing('bücher.example')), true);
  assert.equal(linkAllowed('https://xn--bcher-kva.example/a', listing('bücher.example')), true);
  assert.equal(linkAllowed('https://docs.example.com/a', listing('example.com.')), true);
  assert.deepEqual(validateAnswer('See [the guide](https://docs.example.com/guide).', listing('Docs.Example.com')), {
    ok: true,
  });
});

test('a listed host still allows no other host, and an entry that is more than a host allows none', () => {
  assert.equal(linkAllowed('https://notdocs.example.com/', listing('Docs.Example.com')), false);
  assert.equal(linkAllowed('https://docs.example.com.attacker.example/', listing('docs.example.com')), false);
  const entries = ['https://docs.example.com', 'docs.example.com/a', 'docs.example.com:8443', 'a@docs.example.com', '', '.'];
  for (const entry of entries) {
    assert.equal(linkAllowed('https://docs.example.com/a', listing(entry)), false, JSON.stringify(entry));
  }
});

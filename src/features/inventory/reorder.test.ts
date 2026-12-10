// Reorder links to the supplier's shop. Run: pnpm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { reorderQuery, reorderShopUrl, reorderUrl } from './reorder'

test('letters and numbers search the supplier for the sets', () => {
  assert.equal(reorderQuery({ name: 'A (classic/red)', category: 'Letters' }), 'yard letters')
  assert.equal(reorderQuery({ name: '7 (classic/red)', category: 'Numbers' }), 'yard numbers')
})

test('other signs search by name, without the bracketed style', () => {
  assert.equal(reorderQuery({ name: 'Soccer ball (Victory)', category: 'Sports' }), 'soccer ball yard')
  assert.equal(reorderQuery({ name: 'Balloon', category: 'Decorations' }), 'balloon yard')
  assert.equal(reorderQuery({ name: '(x)', category: 'Decorations' }), 'yard cards')
})

test('links open the supplier search, tagged as coming from the app', () => {
  const url = new URL(reorderUrl({ name: 'Balloon', category: 'Decorations' }))
  assert.equal(url.origin, 'https://www.victorystore.com')
  assert.equal(url.pathname, '/search')
  assert.equal(url.searchParams.get('q'), 'balloon yard')
  assert.equal(url.searchParams.get('utm_source'), 'yardcardelite')
  assert.equal(url.searchParams.get('utm_campaign'), 'reorder')
})

test('the general restock link opens the yard card section', () => {
  const url = new URL(reorderShopUrl())
  assert.equal(url.pathname, '/collections/yard-greetings-decorations')
  assert.equal(url.searchParams.get('utm_medium'), 'app')
})

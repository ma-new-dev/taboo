// Tracks which words have been played on this device, so no word repeats
// (even across games) until every word has been used.
import { wordCards } from './data/words'

const USED_KEY = 'taboo_used_v2'
const OLD_DECK_KEY = 'taboo_deck_v1'
const OLD_DECK_SIZE = 341

function shuffle(items) {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function loadUsed() {
  try {
    const saved = JSON.parse(localStorage.getItem(USED_KEY))
    if (Array.isArray(saved)) return new Set(saved)

    // Carry over progress from the previous version, which stored card positions.
    // The first 341 cards in words.js keep those positions.
    const old = JSON.parse(localStorage.getItem(OLD_DECK_KEY))
    if (Array.isArray(old?.indices) && old.indices.length === OLD_DECK_SIZE) {
      return new Set(old.indices.slice(0, old.pos).map(i => wordCards[i].word))
    }
  } catch {}
  return new Set()
}

// Unplayed words first, then a full reshuffled set in case they run out mid-game.
export function buildDeck() {
  const used = loadUsed()
  const unused = wordCards.filter(c => !used.has(c.word))
  return [...shuffle(unused), ...shuffle(wordCards)]
}

// Keep at least one full set of cards ahead of the current position.
export function extendDeck(deck, position) {
  return deck.length - position < wordCards.length
    ? [...deck, ...shuffle(wordCards)]
    : deck
}

export function markPlayed(cards) {
  let used = loadUsed()
  for (const { word } of cards) {
    used.add(word)
    if (wordCards.every(c => used.has(c.word))) used = new Set()
  }
  try {
    localStorage.setItem(USED_KEY, JSON.stringify([...used]))
  } catch {}
}

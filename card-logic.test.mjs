import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const {
  DEFAULT_CARD,
  DEFAULT_COVER_IMAGE,
  DEFAULT_LETTER_IMAGE,
  EMBEDDED_NASHEED_URL,
  EMBEDDED_NASHEED_RU_URL,
  DEFAULT_LYRIC_SECTIONS,
  RUSSIAN_LYRIC_SECTIONS,
  NASHEED_TRACKS,
  getTrackById,
  formatTime,
  getActiveLyricIndex,
  splitParagraphs,
  joinParagraphs,
  validateAudioFile,
  validateImageFile,
  formatCardPlainText,
  mergeCardState,
} = require('./card-logic.js')

test('formatTime formats seconds to m:ss safely', () => {
  assert.equal(formatTime(0), '0:00')
  assert.equal(formatTime(9), '0:09')
  assert.equal(formatTime(65), '1:05')
  assert.equal(formatTime(196), '3:16')
  assert.equal(formatTime(202.9), '3:22')
  assert.equal(formatTime(-5), '0:00')
  assert.equal(formatTime(Number.NaN), '0:00')
})

test('photos are swapped as requested (lantern on cover, cherkesska beside nasheed)', () => {
  assert.equal(DEFAULT_COVER_IMAGE, '/src/assets/images/mehdi_cover.jpg')
  assert.equal(DEFAULT_LETTER_IMAGE, '/src/assets/images/mehdi_cherkesska.jpg')
})

test('NASHEED_TRACKS starts with Chechen first and exposes selectable Russian track', () => {
  assert.equal(NASHEED_TRACKS.length, 2)
  assert.equal(NASHEED_TRACKS[0].id, 'ce')
  assert.equal(NASHEED_TRACKS[0].audioUrl, EMBEDDED_NASHEED_URL)
  assert.equal(NASHEED_TRACKS[1].id, 'ru')
  assert.equal(NASHEED_TRACKS[1].audioUrl, EMBEDDED_NASHEED_RU_URL)
  assert.equal(getTrackById('ru').title, 'Хвала Всевышнему (Мяхди)')
  assert.equal(getTrackById('unknown').id, 'ce')
})

test('getActiveLyricIndex highlights matching Chechen and Russian nasheed sections', () => {
  assert.equal(getActiveLyricIndex([], 10), -1)
  assert.equal(getActiveLyricIndex(DEFAULT_LYRIC_SECTIONS, 72), 2)
  assert.equal(getActiveLyricIndex(RUSSIAN_LYRIC_SECTIONS, 0), 0)
  assert.equal(getActiveLyricIndex(RUSSIAN_LYRIC_SECTIONS, 27), 1)
  assert.equal(getActiveLyricIndex(RUSSIAN_LYRIC_SECTIONS, 60), 2)
  assert.equal(getActiveLyricIndex(RUSSIAN_LYRIC_SECTIONS, 90), 3)
  assert.equal(getActiveLyricIndex(RUSSIAN_LYRIC_SECTIONS, 115), 4)
  assert.equal(getActiveLyricIndex(RUSSIAN_LYRIC_SECTIONS, 140), 5)
  assert.equal(getActiveLyricIndex(RUSSIAN_LYRIC_SECTIONS, 170), 6)
})

test('default Mehdi card preserves Chechen palochka and Russian nasheed text verbatim', () => {
  const allText = formatCardPlainText(DEFAULT_CARD)
  assert.match(allText, /йоьӀан кӀант Мяхди/)
  assert.match(allText, /АлхьамдулиллахӀ/)
  assert.match(allText, /Хвала Всевышнему за этот светлый час/)
  assert.match(allText, /Да благословит тебя Аллах, наш дорогой Мяхди!/)
  assert.match(allText, /Аминь, аминь\.\.\./)
  assert.equal(allText.includes('\u04C0'), true)
})

test('splitParagraphs, joinParagraphs, file validators, and mergeCardState work cleanly', () => {
  const parts = splitParagraphs('Первый.\nСтрока.\n\nВторой.')
  assert.deepEqual(parts, ['Первый. Строка.', 'Второй.'])
  assert.equal(joinParagraphs(parts), 'Первый. Строка.\n\nВторой.')
  assert.equal(validateAudioFile({ name: 'nasheed.mp3', type: 'audio/mpeg', size: 1024 }).valid, true)
  assert.equal(validateAudioFile({ name: 'bad.txt', type: 'text/plain', size: 1024 }).valid, false)
  assert.equal(validateImageFile({ name: 'photo.png', type: 'image/png', size: 1024 }).valid, true)
  const merged = mergeCardState({ headline: '   ', embeddedAudioUrl: '' })
  assert.equal(merged.headline, DEFAULT_CARD.headline)
  assert.equal(merged.embeddedAudioUrl, EMBEDDED_NASHEED_URL)
})

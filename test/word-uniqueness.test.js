const test = require('node:test');
const assert = require('node:assert/strict');
const { buildWordQueue, resetRoomWordState } = require('../wordManager');

test('buildWordQueue does not repeat words within the same room until reset', () => {
  const room = {
    settings: { language: 'fr' },
    wordsLeft: [],
    usedWords: [],
    usedWordsSet: new Set(),
  };

  const queue = buildWordQueue(room, 20);
  const uniqueWords = new Set(queue);

  assert.equal(queue.length, 20);
  assert.equal(uniqueWords.size, 20);

  resetRoomWordState(room);

  const secondQueue = buildWordQueue(room, 5);
  assert.equal(secondQueue.length, 5);
  assert.equal(new Set(secondQueue).size, 5);
});

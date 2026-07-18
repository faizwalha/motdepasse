const WORD_BANKS = require('./words');

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getWordBank(language) {
  const bank = WORD_BANKS[language];
  if (Array.isArray(bank) && bank.length > 0) return bank;
  return WORD_BANKS.fr;
}

function resetRoomWordState(room) {
  room.wordsLeft = [];
  room.usedWords = [];
  room.usedWordsSet = new Set();
  room.wordsLeft = shuffle(getWordBank(room.settings.language));
  return room.wordsLeft;
}

function refillRoomWordPool(room) {
  const bank = getWordBank(room.settings.language);
  const unusedWords = bank.filter((word) => !room.usedWordsSet.has(word));

  if (unusedWords.length === 0) {
    room.wordsLeft = [];
    return [];
  }

  room.wordsLeft = shuffle(unusedWords);
  return room.wordsLeft;
}

function drawWord(room) {
  if (!room.wordsLeft || room.wordsLeft.length === 0) {
    refillRoomWordPool(room);
  }

  const word = room.wordsLeft.pop();
  if (!word) return null;

  room.usedWords.push(word);
  room.usedWordsSet.add(word);
  return word;
}

function buildWordQueue(room, count) {
  const queue = [];
  for (let i = 0; i < count; i += 1) {
    const word = drawWord(room);
    if (!word) break;
    queue.push(word);
  }
  return queue;
}
function getNextWord(room) {
  if (room.turnQueue && room.turnQueue.length > 0) {
    return room.turnQueue.shift();
  }

  if (room.passQueue && room.passQueue.length > 0) {
    room.turnQueue = room.passQueue;
    room.passQueue = [];
    return room.turnQueue.shift();
  }

  return drawWord(room);
}

module.exports = {
  shuffle,
  getWordBank,
  resetRoomWordState,
  refillRoomWordPool,
  drawWord,
  buildWordQueue,
  getNextWord,
};

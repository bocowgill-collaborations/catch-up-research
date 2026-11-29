// Run with node one-hole-check.mjs. The largest board checked is [3,24].
import assert from 'node:assert/strict';

const maxN = 24;
const maskCount = 2 ** (maxN - 2);
const deficits = 2 ** (maxN + 1) - 1;
const wins = new Uint32Array(maskCount);
const losses = new Uint32Array(maskCount);
const reversed = new Uint16Array(65536);

for (let i = 1; i < reversed.length; i++) {
  reversed[i] = (reversed[i >>> 1] >>> 1) | ((i & 1) << 15);
}

function reverse32(word) {
  return (reversed[word & 65535] << 16) | reversed[word >>> 16];
}

function tileBit(tile) {
  return 1 << (tile - 3);
}

function labelOfHighestBit(mask) {
  return 34 - Math.clz32(mask);
}

// At incoming deficit d > x the same player continues at d-x. At d <= x
// the opponent plays at x-d. Reversal maps bit j to bit x-j for j <= x.
// Clearing child bit zero from the shift puts equality in the passing case.
losses[0] = deficits ^ 1;
for (let board = 1; board < maskCount; board++) {
  let someWin = 0;
  let everyLoss = deficits;
  for (let available = board; available; available &= available - 1) {
    const bit = available & -available;
    const tile = labelOfHighestBit(bit);
    const child = board ^ bit;
    const continueWin = (wins[child] & ~1) << tile;
    const continueLoss = (losses[child] & ~1) << tile;
    const passWin = reverse32(losses[child]) >>> (31 - tile);
    const passLoss = reverse32(wins[child]) >>> (31 - tile);
    someWin |= continueWin | passWin;
    everyLoss &= continueLoss | passLoss;
  }
  wins[board] = someWin & deficits;
  losses[board] = everyLoss & deficits;
}

function sign(board, debt) {
  return ((wins[board] >>> debt) & 1) - ((losses[board] >>> debt) & 1);
}

// Independent scalar minimax. Enumerate whole turns as subsets. The
// largest member can be saved for last iff the earlier sum is below debt.
const smallN = 11;
const smallBoardCount = 2 ** (smallN - 2);
const totals = new Uint16Array(smallBoardCount);
const margins = new Map();
for (let board = 1; board < smallBoardCount; board++) {
  const bit = board & -board;
  totals[board] = totals[board ^ bit] + labelOfHighestBit(bit);
}

function wholeTurnMargin(board, debt) {
  if (totals[board] <= debt) return totals[board] - debt;
  const key = board * (smallN + 1) + debt;
  if (margins.has(key)) return margins.get(key);
  let best = -Infinity;
  for (let turn = board; turn; turn = (turn - 1) & board) {
    const gain = totals[turn];
    const legal = debt === 0
      ? (turn & (turn - 1)) === 0
      : gain >= debt && gain - labelOfHighestBit(turn) < debt;
    if (legal) best = Math.max(best, -wholeTurnMargin(board ^ turn, gain - debt));
  }
  margins.set(key, best);
  return best;
}

for (let board = 0; board < smallBoardCount; board++) {
  for (let debt = 0; debt <= smallN; debt++) {
    // The arithmetic comparison treats +0 and -0 as the same drawn margin.
    assert(sign(board, debt) === Math.sign(wholeTurnMargin(board, debt)));
  }
}
console.log('Whole-turn cross-checks', smallBoardCount * (smallN + 1));

const replies = { win: [], draw: 0, loss: [], comparisonFailures: [] };
for (let n = 4; n <= maxN; n++) {
  if ((n * (n + 1) / 2) % 2 !== 0) continue;
  const full = 2 ** (n - 2) - 1;
  for (let b = 4; b <= n; b++) {
    const board = full ^ tileBit(b);
    const low = sign(board, b - 3);
    const high = sign(board, b - 1);
    if (low > 0) replies.win.push([n, b]);
    if (low === 0) replies.draw++;
    if (low < 0) replies.loss.push([n, b]);
    if (low < 0 && high >= 0) replies.comparisonFailures.push([n, b]);
  }
}
console.log(replies);
assert.deepEqual(replies, { win: [[4, 4], [7, 6], [7, 7]], draw: 123, loss: [], comparisonFailures: [] });

const oddExample = tileBit(3) | tileBit(4);
assert.equal(wholeTurnMargin(oddExample, 2), -1);
assert.equal(wholeTurnMargin(oddExample, 4), 3);

// The surviving-pair test in one-hole-interval-proofs.md checks an interval of
// deficits, with no enumeration of game positions.
function increasingDeficitBound(n, b) {
  const initialDeficit = b - 3;
  const width = n - initialDeficit;
  if (initialDeficit < width) return false;
  for (let growth = 0; growth < width; growth++) {
    const current = initialDeficit + growth;
    const low = Math.max(3, growth + 1);
    const high = Math.min(Math.floor((current - 1) / 2), 2 * current - n - 1);
    const steps = Math.min(growth, Math.floor(width / 2));
    const requiredWeight = high < low ? 0 : (high - low + 1) * (high + low) / 2;
    const availableWeight = steps * (width - steps) + width - growth - 1;
    if (requiredWeight > availableWeight) continue;
    const heavy = Math.max(low, Math.floor(width / 2) + 1);
    if (high - heavy < 1) return false;
    if (high - heavy <= steps && 3 * high - heavy <= 2 * width + 1) return false;
  }
  return true;
}

for (const [n, b] of [[100, 60], [200, 115], [1000, 557]]) {
  assert(increasingDeficitBound(n, b));
}
for (let n = 4; n <= maxN; n++) {
  const full = 2 ** (n - 2) - 1;
  for (let b = 4; b <= n; b++) {
    if (increasingDeficitBound(n, b)) assert(sign(full ^ tileBit(b), b - 3) >= 0);
  }
}
console.log('Increasing-deficit bounds verified against both parities through 24 and at the three stated examples.');

// Run with node alternate-deficit.mjs. All calculations use integer arithmetic.
import assert from 'node:assert/strict';

const reversed16 = new Uint16Array(65536);
for (let word = 1; word < reversed16.length; word++) {
  reversed16[word] = (reversed16[word >>> 1] >>> 1) | ((word & 1) << 15);
}

function reverse32(word) {
  return (reversed16[word & 65535] << 16) | reversed16[word >>> 16];
}

// A table bit j describes the deficit 2*j + (remaining total mod 2).
// Only positions with even final margins are queried.
function buildTailTable(tail, maximum) {
  const count = 2 ** tail.length;
  const allowed = 2 ** (Math.floor(maximum / 2) + 1) - 1;
  const win = new Uint32Array(count);
  const loss = new Uint32Array(count);
  const parity = new Uint8Array(count);
  loss[0] = allowed ^ 1;

  for (let board = 1; board < count; board++) {
    const first = board & -board;
    const firstTile = tail[31 - Math.clz32(first)];
    const p = parity[board ^ first] ^ (firstTile & 1);
    parity[board] = p;
    let someWin = 0;
    let allLose = allowed;
    for (let left = board; left; left &= left - 1) {
      const bit = left & -left;
      const x = tail[31 - Math.clz32(bit)];
      const child = board ^ bit;
      const q = parity[child];
      // If g>x then g=x+h. If g<=x then g=x-h and the player changes.
      const shift = (x + q - p) / 2;
      const midpoint = (x - p - q) / 2;
      const positiveChildDeficits = q ? -1 : -2;
      const stayWin = (win[child] & positiveChildDeficits) << shift;
      const stayLoss = (loss[child] & positiveChildDeficits) << shift;
      const passWin = reverse32(loss[child]) >>> (31 - midpoint);
      const passLoss = reverse32(win[child]) >>> (31 - midpoint);
      someWin |= stayWin | passWin;
      allLose &= stayLoss | passLoss;
    }
    win[board] = someWin & allowed;
    loss[board] = allLose & allowed;
  }
  return { win, loss, count };
}

function makeEvaluator(labels, tailLimit = 21) {
  const maximum = labels.at(-1);
  assert(labels.length <= 30 && maximum <= 32);
  const tail = labels.slice(-tailLimit);
  const head = labels.slice(0, labels.length - tail.length);
  const ordered = [...tail, ...head];
  const table = buildTailTable(tail, maximum);
  const full = 2 ** labels.length - 1;
  const bits = new Map(ordered.map((tile, index) => [tile, 2 ** index]));

  // Move ordering affects only how quickly an existential or universal
  // question short-circuits. Every legal tile is available in each query.
  const orders = [];
  for (let g = 0; g <= maximum + 1; g++) {
    const rank = x => x - (x === g ? 10 : 0);
    const sort = part => [...part].sort((x, y) => rank(x) - rank(y) || x - y);
    orders[g] = [...sort(head), ...sort(tail)].map(x => [x, bits.get(x)]);
  }

  function outcome(board, debt) {
    assert(Number.isInteger(debt) && debt >= 0 && debt <= 3 * maximum + 16);
    let sum = 0;
    for (const [x, bit] of bits) if (board & bit) sum += x;
    assert.equal((sum - debt) % 2 === 0, true);
    const memo = new Map();
    const stride = 3 * maximum + 17;
    let visited = 0;

    function decide(s, g, testLoss) {
      if (s < table.count && g <= maximum) {
        const words = testLoss ? table.loss : table.win;
        return ((words[s] >>> Math.floor(g / 2)) & 1) !== 0;
      }
      if (s === 0) return testLoss && g > 0;
      const key = (s * stride + g) * 2 + Number(testLoss);
      if (memo.has(key)) return memo.get(key);
      if (++visited > 150000) throw new Error('Small-search cap reached');

      // Win requires at least one winning move. Loss requires all moves
      // to lose. A turn switch reverses the child's win/loss predicate.
      let answer = testLoss;
      for (const [x, bit] of orders[Math.min(g, maximum + 1)]) {
        if (!(s & bit)) continue;
        const nextTest = x < g ? testLoss : !testLoss;
        const child = decide(s ^ bit, Math.abs(g - x), nextTest);
        if (child !== testLoss) {
          answer = child;
          break;
        }
      }
      memo.set(key, answer);
      return answer;
    }

    const win = decide(board, debt, false);
    const loss = decide(board, debt, true);
    assert(!(win && loss));
    return { sign: Number(win) - Number(loss), visited };
  }
  return { bits, full, outcome };
}

// Independent evaluator. A positive-deficit whole turn is legal exactly
// when saving its largest member for last allows its prefix to stay behind.
function wholeTurnReference(tiles, maximumDebt) {
  const count = 2 ** tiles.length;
  const sums = new Uint16Array(count);
  const largest = new Uint8Array(count);
  const stride = Math.max(maximumDebt, ...tiles) + 1;
  const memo = new Map();
  for (let mask = 1; mask < count; mask++) {
    const bit = mask & -mask;
    const x = tiles[31 - Math.clz32(bit)];
    sums[mask] = sums[mask ^ bit] + x;
    largest[mask] = Math.max(largest[mask ^ bit], x);
  }
  function margin(board, g) {
    if (sums[board] <= g) return sums[board] - g;
    const key = board * stride + g;
    if (memo.has(key)) return memo.get(key);
    let best = -Infinity;
    for (let move = board; move; move = (move - 1) & board) {
      const total = sums[move];
      const legal = g === 0
        ? (move & (move - 1)) === 0
        : total >= g && total - largest[move] < g;
      if (legal) best = Math.max(best, -margin(board ^ move, total - g));
    }
    memo.set(key, best);
    return best;
  }
  return { sums, margin };
}

const mixed = [3, 4, 5, 8, 15, 23, 31, 32];
const independent = wholeTurnReference(mixed, 40);
const hybrid = makeEvaluator(mixed, 4);
let crossChecks = 0;
for (let mask = 0; mask < 2 ** mixed.length; mask++) {
  let board = 0;
  for (let i = 0; i < mixed.length; i++) {
    if (mask & (1 << i)) board |= hybrid.bits.get(mixed[i]);
  }
  for (let g = independent.sums[mask] % 2; g <= 40; g += 2) {
    assert(hybrid.outcome(board, g).sign === Math.sign(independent.margin(mask, g)));
    crossChecks++;
  }
}

const small = wholeTurnReference([3, 4, 5, 7], 17);
const obstruction = Array.from({ length: 9 }, (_, i) => small.margin(15, 2 * i + 1) || 0);
assert.deepEqual(obstruction, [2, 2, 0, 2, 2, 2, 6, 4, 2]);

const eight = wholeTurnReference([3, 4, 5, 6, 7, 8], 17);
assert(eight.margin(63, 9) === 0);
assert(eight.margin(31, 1) === 0 && eight.margin(31, 3) === 0);
const eleven = wholeTurnReference([3, 4, 5, 6, 7, 8, 9, 10, 11], 33);
const common = Array.from({ length: 7 }, (_, i) => eleven.margin(511, 21 + 2 * i));
assert.deepEqual(common, [4, 4, 2, 2, 2, 4, 4]);

let verified = 0;
let largestSearch = 0;
for (let n = 8; n <= 32; n++) {
  if ((n * (n + 1) / 2) % 2) continue;
  const labels = Array.from({ length: n - 2 }, (_, i) => i + 3);
  const game = makeEvaluator(labels);
  const rows = [];
  for (let b = 8; b <= n; b++) {
    // Exactly b < (1-1/sqrt(5))*n + 3 + sqrt(5), since n>=8.
    if ((n - 5) ** 2 >= 5 * (n - b + 3) ** 2) continue;
    const d = b - 3;
    const e = d % 2;
    const result = game.outcome(game.full ^ game.bits.get(b), e);
    assert.equal(result.sign, 0, 'Expected a drawing alternate at N=' + n + ', b=' + b);
    largestSearch = Math.max(largestSearch, result.visited);
    rows.push(b);
    verified++;
  }
  console.log('N=' + n + '  b=' + rows[0] + '..' + rows.at(-1) + '  verified=' + rows.length);
}
assert.equal(verified, 116);
console.log({ verified, largestSearch, crossChecks, obstruction });

const fs = require('fs');
const path = require('path');

const SYMBOL_CONFIG = {
  H1: { weight: 3, payouts: { 3: 500, 4: 1000, 5: 2500 } },
  H2: { weight: 4, payouts: { 3: 400, 4: 800, 5: 2000 } },
  H3: { weight: 5, payouts: { 3: 300, 4: 600, 5: 1500 } },
  H4: { weight: 6, payouts: { 3: 200, 4: 500, 5: 1250 } },
  L1: { weight: 10, payouts: { 3: 100, 4: 250, 5: 750 } },
  L2: { weight: 10, payouts: { 3: 100, 4: 250, 5: 750 } },
  L3: { weight: 12, payouts: { 3: 50, 4: 200, 5: 600 } },
  L4: { weight: 12, payouts: { 3: 50, 4: 200, 5: 600 } },
  W: { weight: 2, isWild: true, payouts: { 3: 1000, 4: 2500, 5: 10000 } },
  S: { weight: 3, isScatter: true }
};

const SYMBOLS = Object.keys(SYMBOL_CONFIG);
const REELS = 5;
const ROWS = 3;

function weightedRandom(weights) {
  const totalWeight = weights.reduce((sum, w) => sum + w.weight, 0);
  let random = Math.random() * totalWeight;

  for (let i = 0; i < weights.length; i++) {
    random -= weights[i].weight;
    if (random <= 0) return weights[i].symbol;
  }
  return weights[weights.length - 1].symbol;
}

function generateBoard(isBonus = false) {
  const board = [];
  const symbolWeights = SYMBOLS.map(s => ({
    symbol: s,
    weight: isBonus && SYMBOL_CONFIG[s].payouts ? SYMBOL_CONFIG[s].weight * 1.2 : SYMBOL_CONFIG[s].weight
  }));

  for (let reel = 0; reel < REELS; reel++) {
    const column = [];
    for (let row = 0; row < ROWS; row++) {
      column.push(weightedRandom(symbolWeights));
    }
    board.push(column);
  }

  return board;
}

function findWins(board) {
  const wins = [];
  const paylines = [
    [1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0],
    [2, 2, 2, 2, 2],
    [0, 1, 2, 1, 0],
    [2, 1, 0, 1, 2],
    [1, 0, 1, 2, 1],
    [1, 2, 1, 0, 1],
    [0, 0, 1, 2, 2],
    [2, 2, 1, 0, 0],
    [1, 0, 0, 0, 1],
    [1, 2, 2, 2, 1],
    [0, 1, 1, 1, 0],
    [2, 1, 1, 1, 2],
    [0, 1, 0, 1, 0],
    [2, 1, 2, 1, 2],
    [1, 1, 0, 1, 1],
    [1, 1, 2, 1, 1],
    [0, 0, 2, 0, 0],
    [2, 2, 0, 2, 2],
    [0, 2, 2, 2, 0]
  ];

  for (const payline of paylines) {
    const lineSymbols = payline.map((row, reel) => board[reel][row]);
    let mainSymbol = lineSymbols[0];

    if (mainSymbol === 'S') continue;
    if (mainSymbol === 'W') {
      mainSymbol = lineSymbols.find(s => s !== 'W' && s !== 'S') || 'W';
    }

    let matchCount = 0;
    const positions = [];

    for (let i = 0; i < lineSymbols.length; i++) {
      const sym = lineSymbols[i];
      if (sym === mainSymbol || sym === 'W') {
        matchCount++;
        positions.push({ reel: i, row: payline[i] });
      } else {
        break;
      }
    }

    if (matchCount >= 3) {
      const config = SYMBOL_CONFIG[mainSymbol];
      if (config && config.payouts) {
        const payout = config.payouts[matchCount] || 0;
        if (payout > 0) {
          wins.push({
            symbol: mainSymbol,
            kind: matchCount,
            win: payout,
            positions
          });
        }
      }
    }
  }

  return wins;
}

function countScatters(board) {
  let count = 0;
  for (let reel = 0; reel < REELS; reel++) {
    for (let row = 0; row < ROWS; row++) {
      if (board[reel][row] === 'S') count++;
    }
  }
  return count;
}

function generateBaseGameSpin(id) {
  const board = generateBoard(false);
  const wins = findWins(board);
  const scatterCount = countScatters(board);
  const totalWin = wins.reduce((sum, w) => sum + w.win, 0);

  const events = [
    {
      index: 0,
      type: 'reveal',
      board,
      paddingPositions: [0, 1, 2, 3, 4],
      gameType: 'basegame'
    }
  ];

  if (scatterCount >= 3) {
    const freeSpins = scatterCount === 3 ? 10 : scatterCount === 4 ? 15 : 20;
    events.push({
      index: 1,
      type: 'fsTrigger',
      totalFs: freeSpins,
      scatterCount
    });
    events.push({
      index: 2,
      type: 'winInfo',
      totalWin,
      wins
    });
    events.push({
      index: 3,
      type: 'setTotalWin',
      amount: totalWin
    });
  } else {
    events.push({
      index: 1,
      type: 'winInfo',
      totalWin,
      wins
    });
    events.push({
      index: 2,
      type: 'setTotalWin',
      amount: totalWin
    });
  }

  return {
    id,
    events,
    payoutMultiplier: totalWin
  };
}

function generateBonusGameSpin(id) {
  const board = generateBoard(false);
  const multipliers = [1, 1, 1, 1, 1, 1, 1, 2];
  const multiplier = multipliers[Math.floor(Math.random() * multipliers.length)];
  const wins = findWins(board);
  const totalWin = wins.reduce((sum, w) => sum + w.win, 0) * multiplier;

  const events = [
    {
      index: 0,
      type: 'reveal',
      board,
      paddingPositions: [0, 1, 2, 3, 4],
      gameType: 'freespin'
    },
    {
      index: 1,
      type: 'multiplier',
      value: multiplier
    },
    {
      index: 2,
      type: 'winInfo',
      totalWin,
      wins: wins.map(w => ({ ...w, win: w.win * multiplier }))
    },
    {
      index: 3,
      type: 'updateFreeSpin',
      total: 15,
      amount: 1
    },
    {
      index: 4,
      type: 'setTotalWin',
      amount: totalWin
    }
  ];

  return {
    id,
    events,
    payoutMultiplier: totalWin
  };
}

function generateSimulations(count, isBonus = false) {
  const simulations = [];
  for (let i = 1; i <= count; i++) {
    const sim = isBonus ? generateBonusGameSpin(i) : generateBaseGameSpin(i);
    simulations.push(sim);
  }
  return simulations;
}

function calculateRTP(simulations) {
  const totalPayout = simulations.reduce((sum, sim) => sum + sim.payoutMultiplier, 0);
  const totalBet = simulations.length * 100;
  return (totalPayout / totalBet) * 100;
}

function saveSimulations(simulations, filename) {
  const outputPath = path.join(__dirname, '..', 'math', filename);
  const lines = simulations.map(sim => JSON.stringify(sim)).join('\n');
  fs.writeFileSync(outputPath, lines + '\n');
  console.log(`Saved ${simulations.length} simulations to ${filename}`);
}

function generateLookupTable(simulations, filename) {
  const outputPath = path.join(__dirname, '..', 'math', filename);
  const lines = ['id,weight,payout'];

  simulations.forEach((sim, index) => {
    lines.push(`${index + 1},1,${sim.payoutMultiplier}`);
  });

  fs.writeFileSync(outputPath, lines.join('\n') + '\n');
  console.log(`Saved lookup table to ${filename}`);
}

console.log('Generating 100,000 base game simulations...');
const baseSimulations = generateSimulations(100000, false);
const baseRTP = calculateRTP(baseSimulations);
console.log(`Base game RTP: ${baseRTP.toFixed(2)}%`);

console.log('\nGenerating 100,000 bonus game simulations...');
const bonusSimulations = generateSimulations(100000, true);
const bonusRTP = calculateRTP(bonusSimulations);
console.log(`Bonus game RTP: ${bonusRTP.toFixed(2)}%`);

const weightedRTP = (baseRTP * 0.9 + bonusRTP * 0.1);
console.log(`\nWeighted RTP: ${weightedRTP.toFixed(2)}%`);

if (weightedRTP >= 94 && weightedRTP <= 96) {
  console.log('RTP is within target range (94-96%). Saving files...');
  saveSimulations(baseSimulations, 'books_base.jsonl');
  saveSimulations(bonusSimulations, 'books_bonus.jsonl');
  generateLookupTable(baseSimulations, 'lookUpTable_base.csv');
  generateLookupTable(bonusSimulations, 'lookUpTable_bonus.csv');
  console.log('\nAll files generated successfully!');
} else {
  console.log('WARNING: RTP is outside target range. Adjust symbol weights and regenerate.');
}

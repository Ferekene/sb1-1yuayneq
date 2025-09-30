import React from 'react';
import type { SymbolConfig, WinInfo } from '../types/game.types';

interface ReelsProps {
  board: string[][];
  isSpinning: boolean;
  winLines: WinInfo[];
  symbolConfig: SymbolConfig;
}

export const Reels: React.FC<ReelsProps> = ({ board, isSpinning, winLines, symbolConfig }) => {
  const isWinningPosition = (reelIndex: number, rowIndex: number): boolean => {
    return winLines.some((winLine) =>
      winLine.positions.some((pos) => pos.reel === reelIndex && pos.row === rowIndex)
    );
  };

  return (
    <div className="reels-container">
      {board.map((reel, reelIndex) => (
        <div key={reelIndex} className={`reel ${isSpinning ? 'spinning' : ''}`}>
          {reel.map((symbolName, rowIndex) => {
            const symbol = symbolConfig[symbolName] || {
              name: symbolName,
              emoji: symbolName,
              color: '#ffffff',
            };
            const isWinning = isWinningPosition(reelIndex, rowIndex);

            return (
              <div
                key={`${reelIndex}-${rowIndex}`}
                className={`symbol ${isWinning ? 'winning' : ''}`}
                style={{
                  color: symbol.color,
                  animationDelay: `${reelIndex * 100}ms`,
                }}
              >
                <span className="symbol-emoji">{symbol.emoji}</span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

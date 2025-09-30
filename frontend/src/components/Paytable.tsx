import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { AudioManager } from '../services/audioManager';
import type { SymbolConfig } from '../types/game.types';

interface PaytableProps {
  onClose: () => void;
  symbolConfig: SymbolConfig;
}

type Page = 'symbols' | 'features' | 'rules';

export const Paytable: React.FC<PaytableProps> = ({ onClose, symbolConfig }) => {
  const [currentPage, setCurrentPage] = useState<Page>('symbols');
  const [highlightedSymbol, setHighlightedSymbol] = useState<string | null>(null);

  const pages: Page[] = ['symbols', 'features', 'rules'];
  const currentIndex = pages.indexOf(currentPage);

  const handleClose = () => {
    AudioManager.playSound('buttonClick');
    onClose();
  };

  const handlePageChange = (direction: 'prev' | 'next') => {
    AudioManager.playSound('buttonClick');
    const newIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (newIndex >= 0 && newIndex < pages.length) {
      setCurrentPage(pages[newIndex]);
    }
  };

  const highSymbols = ['H1', 'H2', 'H3', 'H4'];
  const lowSymbols = ['L1', 'L2', 'L3', 'L4'];
  const specialSymbols = ['W', 'S'];

  const symbolPayouts: Record<string, { three: number; four: number; five: number }> = {
    H1: { three: 50, four: 100, five: 200 },
    H2: { three: 40, four: 80, five: 150 },
    H3: { three: 30, four: 60, five: 100 },
    H4: { three: 20, four: 40, five: 80 },
    L1: { three: 10, four: 20, five: 50 },
    L2: { three: 10, four: 20, five: 50 },
    L3: { three: 5, four: 15, five: 40 },
    L4: { three: 5, four: 15, five: 40 },
  };

  return (
    <div className="paytable-overlay" onClick={handleClose}>
      <div className="paytable-modal" onClick={(e) => e.stopPropagation()}>
        <button className="paytable-close" onClick={handleClose}>
          <X size={24} />
        </button>

        <div className="paytable-header">
          <h2 className="paytable-title">PAYTABLE</h2>
          <div className="paytable-navigation">
            <button
              className="nav-button"
              onClick={() => handlePageChange('prev')}
              disabled={currentIndex === 0}
            >
              <ChevronLeft size={20} />
            </button>
            <span className="page-indicator">
              {currentIndex + 1} / {pages.length}
            </span>
            <button
              className="nav-button"
              onClick={() => handlePageChange('next')}
              disabled={currentIndex === pages.length - 1}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div className="paytable-content">
          {currentPage === 'symbols' && (
            <div className="symbols-page">
              <div className="symbol-section">
                <h3 className="section-title">High Value Symbols</h3>
                <div className="symbol-grid">
                  {highSymbols.map((symbolKey) => {
                    const symbol = symbolConfig[symbolKey];
                    const payouts = symbolPayouts[symbolKey];
                    return (
                      <div
                        key={symbolKey}
                        className={`symbol-card ${highlightedSymbol === symbolKey ? 'highlighted' : ''}`}
                        onMouseEnter={() => setHighlightedSymbol(symbolKey)}
                        onMouseLeave={() => setHighlightedSymbol(null)}
                      >
                        <div className="symbol-icon" style={{ color: symbol.color }}>
                          {symbol.emoji}
                        </div>
                        <div className="symbol-name">{symbol.name}</div>
                        <div className="symbol-payouts">
                          <div className="payout-line">
                            3x: <span className="payout-value">{payouts.three}x</span>
                          </div>
                          <div className="payout-line">
                            4x: <span className="payout-value">{payouts.four}x</span>
                          </div>
                          <div className="payout-line">
                            5x: <span className="payout-value">{payouts.five}x</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="symbol-section">
                <h3 className="section-title">Low Value Symbols</h3>
                <div className="symbol-grid">
                  {lowSymbols.map((symbolKey) => {
                    const symbol = symbolConfig[symbolKey];
                    const payouts = symbolPayouts[symbolKey];
                    return (
                      <div
                        key={symbolKey}
                        className={`symbol-card ${highlightedSymbol === symbolKey ? 'highlighted' : ''}`}
                        onMouseEnter={() => setHighlightedSymbol(symbolKey)}
                        onMouseLeave={() => setHighlightedSymbol(null)}
                      >
                        <div className="symbol-icon" style={{ color: symbol.color }}>
                          {symbol.emoji}
                        </div>
                        <div className="symbol-name">{symbol.name}</div>
                        <div className="symbol-payouts">
                          <div className="payout-line">
                            3x: <span className="payout-value">{payouts.three}x</span>
                          </div>
                          <div className="payout-line">
                            4x: <span className="payout-value">{payouts.four}x</span>
                          </div>
                          <div className="payout-line">
                            5x: <span className="payout-value">{payouts.five}x</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="symbol-section">
                <h3 className="section-title">Special Symbols</h3>
                <div className="symbol-grid special">
                  {specialSymbols.map((symbolKey) => {
                    const symbol = symbolConfig[symbolKey];
                    return (
                      <div key={symbolKey} className="symbol-card special-card">
                        <div className="symbol-icon" style={{ color: symbol.color }}>
                          {symbol.emoji}
                        </div>
                        <div className="symbol-name">{symbol.name}</div>
                        <div className="symbol-description">
                          {symbol.isWild && 'Substitutes for all symbols except Scatter'}
                          {symbol.isScatter && 'Triggers Free Spins - 3+ Scatter symbols'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {currentPage === 'features' && (
            <div className="features-page">
              <div className="feature-card">
                <div className="feature-icon">🎰</div>
                <h3 className="feature-title">Free Spins</h3>
                <p className="feature-description">
                  Land 3 or more Scatter symbols anywhere on the reels to trigger Free Spins.
                </p>
                <ul className="feature-list">
                  <li>3 Scatters = 10 Free Spins</li>
                  <li>4 Scatters = 15 Free Spins</li>
                  <li>5 Scatters = 20 Free Spins</li>
                </ul>
              </div>

              <div className="feature-card">
                <div className="feature-icon">💎</div>
                <h3 className="feature-title">Wild Symbol</h3>
                <p className="feature-description">
                  The Wild symbol substitutes for all regular symbols to create winning combinations.
                  It does not substitute for Scatter symbols.
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">💰</div>
                <h3 className="feature-title">Bonus Buy</h3>
                <p className="feature-description">
                  Purchase instant access to the Free Spins bonus round for 80x your current bet.
                  Guaranteed Free Spins with enhanced multipliers!
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">✨</div>
                <h3 className="feature-title">Multipliers</h3>
                <p className="feature-description">
                  During Free Spins, win multipliers can increase up to 10x, boosting your winnings
                  with every consecutive win!
                </p>
              </div>
            </div>
          )}

          {currentPage === 'rules' && (
            <div className="rules-page">
              <div className="rules-section">
                <h3 className="rules-title">Game Rules</h3>
                <ul className="rules-list">
                  <li>Dragon's Treasure is a 5-reel, 3-row video slot game</li>
                  <li>Winning combinations pay from left to right on adjacent reels</li>
                  <li>Only the highest win per payline is paid</li>
                  <li>All wins are multiplied by the bet amount</li>
                  <li>Scatter symbols pay on any position</li>
                  <li>Malfunction voids all pays and plays</li>
                </ul>
              </div>

              <div className="rules-section">
                <h3 className="rules-title">Game Information</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <span className="info-label">RTP:</span>
                    <span className="info-value">96.00%</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Volatility:</span>
                    <span className="info-value">High</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Max Win:</span>
                    <span className="info-value">10,000x</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Reels:</span>
                    <span className="info-value">5 x 3</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Features:</span>
                    <span className="info-value">Free Spins, Wild, Multipliers</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Bonus Buy:</span>
                    <span className="info-value">Available (80x bet)</span>
                  </div>
                </div>
              </div>

              <div className="rules-section">
                <h3 className="rules-title">Responsible Gaming</h3>
                <p className="rules-text">
                  Please play responsibly. Set limits for your gaming session and never bet more than you
                  can afford to lose. If you feel you have a gambling problem, please seek help.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="paytable-footer">
          <div className="page-dots">
            {pages.map((page, index) => (
              <div
                key={page}
                className={`dot ${index === currentIndex ? 'active' : ''}`}
                onClick={() => {
                  AudioManager.playSound('buttonClick');
                  setCurrentPage(page);
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

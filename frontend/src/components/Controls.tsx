import React from 'react';
import { formatCurrency } from '../utils/currency';

interface ControlsProps {
  balance: number;
  betAmount: number;
  isSpinning: boolean;
  currency: string;
  onSpin: () => void;
  onBetChange: (direction: 'up' | 'down') => void;
  onBuyBonus: () => void;
  minBet: number;
  maxBet: number;
  t: (key: string) => string;
}

export const Controls: React.FC<ControlsProps> = ({
  balance,
  betAmount,
  isSpinning,
  currency,
  onSpin,
  onBetChange,
  onBuyBonus,
  minBet,
  maxBet,
  t,
}) => {
  const canSpin = !isSpinning && balance >= betAmount;
  const canBuyBonus = !isSpinning && balance >= betAmount * 80;

  return (
    <div className="controls-container">
      <div className="bet-controls">
        <div className="bet-label">{t('bet')}</div>
        <div className="bet-amount-container">
          <button
            className="bet-button"
            onClick={() => onBetChange('down')}
            disabled={isSpinning || betAmount <= minBet}
          >
            -
          </button>
          <div className="bet-amount">{formatCurrency(betAmount, currency)}</div>
          <button
            className="bet-button"
            onClick={() => onBetChange('up')}
            disabled={isSpinning || betAmount >= maxBet}
          >
            +
          </button>
        </div>
      </div>

      <button className={`spin-button ${!canSpin ? 'disabled' : ''}`} onClick={onSpin} disabled={!canSpin}>
        <span className="spin-text">{t('spin')}</span>
      </button>

      <button
        className={`bonus-button ${!canBuyBonus ? 'disabled' : ''}`}
        onClick={onBuyBonus}
        disabled={!canBuyBonus}
      >
        <span className="bonus-icon">💰</span>
        <span className="bonus-text">{t('buyBonus')}</span>
        <span className="bonus-cost">{formatCurrency(betAmount * 80, currency)}</span>
      </button>
    </div>
  );
};

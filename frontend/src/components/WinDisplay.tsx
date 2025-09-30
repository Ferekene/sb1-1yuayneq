import React, { useEffect, useState } from 'react';
import { formatCurrency } from '../utils/currency';

interface WinDisplayProps {
  amount: number;
  betAmount: number;
  currency: string;
}

export const WinDisplay: React.FC<WinDisplayProps> = ({ amount, betAmount, currency }) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const multiplier = amount / betAmount;

  useEffect(() => {
    if (amount > 0) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [amount]);

  if (amount === 0) return null;

  const getWinClass = () => {
    if (multiplier >= 100) return 'mega-win';
    if (multiplier >= 25) return 'big-win';
    return 'win';
  };

  const getWinText = () => {
    if (multiplier >= 100) return 'MEGA WIN';
    if (multiplier >= 25) return 'BIG WIN';
    return 'WIN';
  };

  return (
    <div className={`win-display ${getWinClass()} ${isAnimating ? 'animating' : ''}`}>
      <div className="win-text">{getWinText()}</div>
      <div className="win-amount">{formatCurrency(amount, currency)}</div>
      <div className="win-multiplier">{multiplier.toFixed(2)}x</div>
    </div>
  );
};

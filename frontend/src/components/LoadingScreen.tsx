import React, { useEffect, useState } from 'react';

interface LoadingScreenProps {
  progress?: number;
  message?: string;
}

const loadingTips = [
  'Tip: Wild symbols substitute for all symbols except Scatter',
  'Tip: Land 3+ Scatter symbols to trigger Free Spins',
  'Tip: Use Bonus Buy to instantly access Free Spins',
  'Tip: Multipliers can reach up to 10x during Free Spins',
  'Tip: Check the Paytable for detailed symbol values',
];

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  progress: externalProgress,
  message
}) => {
  const [progress, setProgress] = useState(0);
  const [currentTip, setCurrentTip] = useState(0);

  useEffect(() => {
    if (externalProgress !== undefined) {
      setProgress(externalProgress);
      return;
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + Math.random() * 10;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [externalProgress]);

  useEffect(() => {
    const tipInterval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % loadingTips.length);
    }, 3000);

    return () => clearInterval(tipInterval);
  }, []);

  return (
    <div className="loading-screen">
      <div className="loading-dragon">🐉</div>
      <h1 className="loading-title">DRAGON'S TREASURE</h1>

      <div className="loading-status">
        <p className="loading-message">
          {message || 'Connecting to game server...'}
        </p>
        <div className="loading-percentage">{Math.floor(progress)}%</div>
      </div>

      <div className="loading-bar">
        <div
          className="loading-progress"
          style={{ width: `${Math.min(progress, 100)}%` }}
        ></div>
      </div>

      <div className="loading-tip">
        <p>{loadingTips[currentTip]}</p>
      </div>

      <div className="loading-footer">
        <p>Powered by Stake Engine</p>
      </div>
    </div>
  );
};

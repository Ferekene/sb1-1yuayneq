import React, { useEffect, useState } from 'react';
import { AudioManager } from '../services/audioManager';

interface IntroScreenProps {
  onComplete: () => void;
}

export const IntroScreen: React.FC<IntroScreenProps> = ({ onComplete }) => {
  const [isAnimating, setIsAnimating] = useState(true);
  const [showButton, setShowButton] = useState(false);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);

  useEffect(() => {
    const hasSeenIntro = localStorage.getItem('hasSeenIntro');

    if (hasSeenIntro === 'true') {
      onComplete();
      return;
    }

    const particleArray = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 2,
    }));
    setParticles(particleArray);

    const timer = setTimeout(() => {
      setShowButton(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  const handleStart = () => {
    AudioManager.playSound('buttonClick');
    setIsAnimating(false);
    localStorage.setItem('hasSeenIntro', 'true');

    setTimeout(() => {
      onComplete();
    }, 500);
  };

  const handleSkip = () => {
    localStorage.setItem('hasSeenIntro', 'true');
    AudioManager.playSound('buttonClick');
    onComplete();
  };

  return (
    <div className={`intro-screen ${!isAnimating ? 'fade-out' : ''}`}>
      <div className="intro-background">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="particle"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              animationDelay: `${particle.delay}s`,
            }}
          />
        ))}
      </div>

      <div className="intro-content">
        <div className="dragon-animation">
          <div className="dragon-wrapper">
            <span className="dragon-emoji">🐉</span>
            <div className="dragon-glow"></div>
          </div>
        </div>

        <h1 className="intro-title">
          <span className="title-word">DRAGON'S</span>
          <span className="title-word">TREASURE</span>
        </h1>

        <div className="intro-subtitle">
          <div className="rtp-badge">RTP 96%</div>
          <div className="volatility-badge">HIGH VOLATILITY</div>
        </div>

        {showButton && (
          <button className="start-button" onClick={handleStart}>
            <span className="button-text">PRESS TO START</span>
            <div className="button-glow"></div>
          </button>
        )}

        <button className="skip-button" onClick={handleSkip}>
          Skip Intro
        </button>
      </div>

      <div className="intro-footer">
        <p>Powered by Stake Engine</p>
      </div>
    </div>
  );
};

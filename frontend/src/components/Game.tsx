import React, { useState, useEffect } from 'react';
import { Info, Settings as SettingsIcon } from 'lucide-react';
import { StakeEngineClient } from '../services/stakeEngineClient';
import { AudioManager } from '../services/audioManager';
import { Reels } from './Reels';
import { Controls } from './Controls';
import { WinDisplay } from './WinDisplay';
import { LoadingScreen } from './LoadingScreen';
import { IntroScreen } from './IntroScreen';
import { Paytable } from './Paytable';
import { Settings } from './Settings';
import { ParticleEffects } from './ParticleEffects';
import { useTranslation } from '../hooks/useTranslation';
import { formatCurrency, delay } from '../utils/currency';
import type { GameState, SymbolConfig, GameEvent } from '../types/game.types';

const SYMBOL_CONFIG: SymbolConfig = {
  H1: { name: 'Dragon', emoji: '🐉', color: '#FFD700' },
  H2: { name: 'Phoenix', emoji: '🦅', color: '#FF4500' },
  H3: { name: 'Tiger', emoji: '🐅', color: '#FFA500' },
  H4: { name: 'Koi', emoji: '🐠', color: '#00CED1' },
  L1: { name: 'A', emoji: 'A', color: '#FF69B4' },
  L2: { name: 'K', emoji: 'K', color: '#9370DB' },
  L3: { name: 'Q', emoji: 'Q', color: '#20B2AA' },
  L4: { name: 'J', emoji: 'J', color: '#87CEEB' },
  W: { name: 'Wild', emoji: '💎', color: '#FFD700', isWild: true },
  S: { name: 'Scatter', emoji: '🎰', color: '#FF1493', isScatter: true },
};

const INITIAL_BOARD = [
  ['H1', 'L1', 'L2'],
  ['H2', 'W', 'L3'],
  ['L1', 'L2', 'H3'],
  ['S', 'L4', 'L1'],
  ['H4', 'L3', 'L2'],
];

export const Game: React.FC = () => {
  const { t, language, setLanguage } = useTranslation();
  const [client] = useState(() => new StakeEngineClient());
  const [showIntro, setShowIntro] = useState(true);
  const [showPaytable, setShowPaytable] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [particleEffect, setParticleEffect] = useState<'win' | 'bigWin' | 'megaWin' | 'coins' | 'confetti' | null>(null);

  const [gameState, setGameState] = useState<GameState>({
    balance: 0,
    betAmount: 1000000,
    isSpinning: false,
    board: INITIAL_BOARD,
    winAmount: 0,
    freeSpins: 0,
    totalWin: 0,
    currency: 'USD',
    showBonus: false,
    isLoading: true,
    winLines: [],
    multiplier: 1,
    sessionId: client.getSessionId(),
    rgsUrl: client.getRgsUrl(),
    language: language,
  });

  const [betLevels, setBetLevels] = useState<number[]>([]);
  const [minBet, setMinBet] = useState(100000);
  const [maxBet, setMaxBet] = useState(100000000);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const hasSeenIntro = localStorage.getItem('hasSeenIntro');
    if (hasSeenIntro === 'true') {
      setShowIntro(false);
      initializeGame();
    }
  }, []);

  const handleIntroComplete = async () => {
    setShowIntro(false);
    await AudioManager.initialize();
    await initializeGame();
  };

  const initializeGame = async () => {
    try {
      const authData = await client.authenticate();

      setGameState((prev) => ({
        ...prev,
        balance: authData.balance.amount,
        currency: authData.balance.currency,
        isLoading: false,
      }));

      setBetLevels(authData.config.betLevels);
      setMinBet(authData.config.minBet);
      setMaxBet(authData.config.maxBet);

      if (authData.config.betLevels.length > 0) {
        setGameState((prev) => ({
          ...prev,
          betAmount: authData.config.defaultBetLevel || authData.config.betLevels[0],
        }));
      }

      if (authData.round?.active) {
        await resumeGame(authData.round);
      }
    } catch (error) {
      console.error('Failed to initialize game:', error);
      setError('Failed to connect to game server');
      setGameState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  const resumeGame = async (round: any) => {
    await processRound(round);
  };

  const spin = async () => {
    if (gameState.isSpinning || gameState.balance < gameState.betAmount) {
      return;
    }

    AudioManager.playSound('spin');

    setGameState((prev) => ({
      ...prev,
      isSpinning: true,
      winAmount: 0,
      winLines: [],
      multiplier: 1,
    }));

    await client.saveEvent('spin_start');

    try {
      const round = await client.play(gameState.betAmount, 'base');
      const newBalance = await client.getBalance();

      setGameState((prev) => ({ ...prev, balance: newBalance }));

      await processRound(round);

      if (round.payoutMultiplier > 0) {
        const multiplier = round.payoutMultiplier;
        if (multiplier >= 100) {
          AudioManager.playSound('megaWin');
          setParticleEffect('megaWin');
        } else if (multiplier >= 25) {
          AudioManager.playSound('bigWin');
          setParticleEffect('bigWin');
        } else {
          AudioManager.playSound('win');
          setParticleEffect('win');
        }
        await client.endRound();
      }
    } catch (error) {
      console.error('Spin failed:', error);
      setError('Spin failed. Please try again.');
    } finally {
      setGameState((prev) => ({ ...prev, isSpinning: false }));
    }
  };

  const buyBonus = async () => {
    const bonusCost = gameState.betAmount * 80;
    if (gameState.isSpinning || gameState.balance < bonusCost) {
      return;
    }

    AudioManager.playSound('bonusTrigger');

    setGameState((prev) => ({
      ...prev,
      isSpinning: true,
      showBonus: false,
      winAmount: 0,
      multiplier: 1,
    }));

    await client.saveEvent('bonus_buy');

    try {
      const round = await client.play(bonusCost, 'bonus');
      const newBalance = await client.getBalance();

      setGameState((prev) => ({ ...prev, balance: newBalance }));

      await processRound(round);

      if (round.payoutMultiplier > 0) {
        await client.endRound();
      }
    } catch (error) {
      console.error('Bonus buy failed:', error);
      setError('Bonus buy failed. Please try again.');
    } finally {
      setGameState((prev) => ({ ...prev, isSpinning: false }));
    }
  };

  const processRound = async (round: any) => {
    const turboMode = localStorage.getItem('turboMode') === 'true';
    const eventDelay = turboMode ? 250 : 500;

    for (const event of round.events) {
      await processEvent(event);
      await delay(eventDelay);
    }
  };

  const processEvent = async (event: GameEvent) => {
    switch (event.type) {
      case 'reveal':
        if (event.board) {
          await animateReels(event.board);
        }
        break;

      case 'winInfo':
        if (event.totalWin && event.totalWin > 0) {
          AudioManager.playSound('coinDrop');
        }
        setGameState((prev) => ({
          ...prev,
          winAmount: event.totalWin || 0,
          winLines: event.wins || [],
        }));

        if (event.totalWin && event.totalWin > 0) {
          const showAnimations = localStorage.getItem('showWinAnimations') !== 'false';
          if (showAnimations) {
            await delay(1000);
          }
        }
        break;

      case 'fsTrigger':
        AudioManager.playSound('freeSpinTrigger');
        setParticleEffect('confetti');
        setGameState((prev) => ({
          ...prev,
          freeSpins: event.totalFs || 0,
        }));
        await delay(2000);
        break;

      case 'updateFreeSpin':
        setGameState((prev) => ({
          ...prev,
          freeSpins: (event.total || 0) - (event.amount || 0),
        }));
        break;

      case 'setTotalWin':
        setGameState((prev) => ({
          ...prev,
          totalWin: event.amount || 0,
        }));
        break;

      case 'multiplier':
        setGameState((prev) => ({
          ...prev,
          multiplier: event.value || 1,
        }));
        await delay(1000);
        break;
    }
  };

  const animateReels = async (newBoard: string[][]) => {
    const turboMode = localStorage.getItem('turboMode') === 'true';
    const delayTime = turboMode ? 50 : 100;

    for (let i = 0; i < 5; i++) {
      AudioManager.playSound('reelStop');
      await delay(delayTime);
      setGameState((prev) => {
        const board = [...prev.board];
        board[i] = newBoard[i];
        return { ...prev, board };
      });
    }
  };

  const changeBet = (direction: 'up' | 'down') => {
    AudioManager.playSound('buttonClick');
    const currentIndex = betLevels.indexOf(gameState.betAmount);
    let newIndex = currentIndex;

    if (direction === 'up' && currentIndex < betLevels.length - 1) {
      newIndex = currentIndex + 1;
    } else if (direction === 'down' && currentIndex > 0) {
      newIndex = currentIndex - 1;
    }

    if (newIndex !== currentIndex) {
      setGameState((prev) => ({
        ...prev,
        betAmount: betLevels[newIndex],
      }));
    }
  };

  if (showIntro) {
    return <IntroScreen onComplete={handleIntroComplete} />;
  }

  if (gameState.isLoading) {
    return <LoadingScreen />;
  }

  if (error) {
    return (
      <div className="error-screen">
        <h2>{t('error')}</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="game-container">
      <div className="game-header">
        <div className="logo-section">
          <h1 className="game-title">DRAGON'S TREASURE</h1>
          <div className="rtp-info">RTP: 96%</div>
        </div>

        <div className="header-controls">
          <button
            className="icon-button"
            onClick={() => {
              AudioManager.playSound('buttonClick');
              setShowPaytable(true);
            }}
            title="Paytable"
          >
            <Info size={24} />
          </button>

          <button
            className="icon-button"
            onClick={() => {
              AudioManager.playSound('buttonClick');
              setShowSettings(true);
            }}
            title="Settings"
          >
            <SettingsIcon size={24} />
          </button>

          <div className="language-selector">
            <button onClick={() => {
              AudioManager.playSound('buttonClick');
              setLanguage('en');
            }} className={language === 'en' ? 'active' : ''}>
              EN
            </button>
            <button onClick={() => {
              AudioManager.playSound('buttonClick');
              setLanguage('tr');
            }} className={language === 'tr' ? 'active' : ''}>
              TR
            </button>
            <button onClick={() => {
              AudioManager.playSound('buttonClick');
              setLanguage('fr');
            }} className={language === 'fr' ? 'active' : ''}>
              FR
            </button>
          </div>

          <div className="balance-display">
            <span className="balance-label">{t('balance')}</span>
            <span className="balance-amount">{formatCurrency(gameState.balance, gameState.currency)}</span>
          </div>
        </div>
      </div>

      <div className="game-main">
        <div className="slot-container">
          {gameState.freeSpins > 0 && (
            <div className="free-spins-overlay">
              <div className="free-spins-count">
                {t('freeSpins')}: {gameState.freeSpins}
              </div>
            </div>
          )}

          {gameState.multiplier > 1 && <div className="multiplier-display">{gameState.multiplier}x</div>}

          <Reels
            board={gameState.board}
            isSpinning={gameState.isSpinning}
            winLines={gameState.winLines}
            symbolConfig={SYMBOL_CONFIG}
          />

          {gameState.winAmount > 0 && (
            <WinDisplay amount={gameState.winAmount} betAmount={gameState.betAmount} currency={gameState.currency} />
          )}

          <ParticleEffects
            type={particleEffect || 'win'}
            active={particleEffect !== null}
            onComplete={() => setParticleEffect(null)}
          />
        </div>

        <Controls
          balance={gameState.balance}
          betAmount={gameState.betAmount}
          isSpinning={gameState.isSpinning}
          currency={gameState.currency}
          onSpin={spin}
          onBetChange={changeBet}
          onBuyBonus={() => setGameState((prev) => ({ ...prev, showBonus: true }))}
          minBet={minBet}
          maxBet={maxBet}
          t={t}
        />
      </div>

      {gameState.showBonus && (
        <div className="modal-overlay" onClick={() => {
          AudioManager.playSound('buttonClick');
          setGameState((prev) => ({ ...prev, showBonus: false }));
        }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{t('buyBonus')}</h2>
            <div className="bonus-info">
              <p>
                {t('bonusCost')}: {formatCurrency(gameState.betAmount * 80, gameState.currency)}
              </p>
              <p>{t('bonusDescription')}</p>
            </div>
            <div className="modal-buttons">
              <button className="btn-confirm" onClick={buyBonus}>
                {t('confirm')}
              </button>
              <button className="btn-cancel" onClick={() => {
                AudioManager.playSound('buttonClick');
                setGameState((prev) => ({ ...prev, showBonus: false }));
              }}>
                {t('cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {showPaytable && (
        <Paytable onClose={() => setShowPaytable(false)} symbolConfig={SYMBOL_CONFIG} />
      )}

      {showSettings && (
        <Settings onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { X, Volume2, VolumeX, Music, Zap, Info } from 'lucide-react';
import { AudioManager } from '../services/audioManager';

interface SettingsProps {
  onClose: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ onClose }) => {
  const [soundVolume, setSoundVolume] = useState(AudioManager.getSoundVolume());
  const [musicVolume, setMusicVolume] = useState(AudioManager.getMusicVolume());
  const [isMuted, setIsMuted] = useState(AudioManager.isMutedState());
  const [turboMode, setTurboMode] = useState(
    localStorage.getItem('turboMode') === 'true'
  );
  const [showWinAnimations, setShowWinAnimations] = useState(
    localStorage.getItem('showWinAnimations') !== 'false'
  );

  useEffect(() => {
    localStorage.setItem('turboMode', turboMode.toString());
  }, [turboMode]);

  useEffect(() => {
    localStorage.setItem('showWinAnimations', showWinAnimations.toString());
  }, [showWinAnimations]);

  const handleSoundVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const volume = parseFloat(e.target.value);
    setSoundVolume(volume);
    AudioManager.setSoundVolume(volume);
    AudioManager.playSound('buttonClick');
  };

  const handleMusicVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const volume = parseFloat(e.target.value);
    setMusicVolume(volume);
    AudioManager.setMusicVolume(volume);
  };

  const handleToggleMute = () => {
    AudioManager.toggleMute();
    setIsMuted(AudioManager.isMutedState());
  };

  const handleClose = () => {
    AudioManager.playSound('buttonClick');
    onClose();
  };

  return (
    <div className="settings-overlay" onClick={handleClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <button className="settings-close" onClick={handleClose}>
          <X size={24} />
        </button>

        <h2 className="settings-title">SETTINGS</h2>

        <div className="settings-content">
          <div className="settings-section">
            <div className="section-header">
              <Volume2 size={20} />
              <h3>Audio Settings</h3>
            </div>

            <div className="setting-item">
              <div className="setting-label">
                <span>Sound Effects</span>
                <span className="setting-value">{Math.round(soundVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={soundVolume}
                onChange={handleSoundVolumeChange}
                className="volume-slider"
                disabled={isMuted}
              />
            </div>

            <div className="setting-item">
              <div className="setting-label">
                <span>Background Music</span>
                <span className="setting-value">{Math.round(musicVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={musicVolume}
                onChange={handleMusicVolumeChange}
                className="volume-slider"
                disabled={isMuted}
              />
            </div>

            <div className="setting-item">
              <button
                className={`toggle-button ${isMuted ? 'active' : ''}`}
                onClick={handleToggleMute}
              >
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                <span>{isMuted ? 'Unmute All' : 'Mute All'}</span>
              </button>
            </div>
          </div>

          <div className="settings-section">
            <div className="section-header">
              <Zap size={20} />
              <h3>Gameplay Settings</h3>
            </div>

            <div className="setting-item">
              <button
                className={`toggle-button ${turboMode ? 'active' : ''}`}
                onClick={() => {
                  AudioManager.playSound('buttonClick');
                  setTurboMode(!turboMode);
                }}
              >
                <Zap size={20} />
                <span>Turbo Mode</span>
                <div className={`toggle-switch ${turboMode ? 'on' : 'off'}`}>
                  <div className="toggle-knob"></div>
                </div>
              </button>
            </div>

            <div className="setting-item">
              <button
                className={`toggle-button ${showWinAnimations ? 'active' : ''}`}
                onClick={() => {
                  AudioManager.playSound('buttonClick');
                  setShowWinAnimations(!showWinAnimations);
                }}
              >
                <Music size={20} />
                <span>Win Animations</span>
                <div className={`toggle-switch ${showWinAnimations ? 'on' : 'off'}`}>
                  <div className="toggle-knob"></div>
                </div>
              </button>
            </div>
          </div>

          <div className="settings-section">
            <div className="section-header">
              <Info size={20} />
              <h3>Game Information</h3>
            </div>

            <div className="info-grid">
              <div className="info-row">
                <span className="info-key">Version:</span>
                <span className="info-value">1.0.0</span>
              </div>
              <div className="info-row">
                <span className="info-key">RTP:</span>
                <span className="info-value">96.00%</span>
              </div>
              <div className="info-row">
                <span className="info-key">Max Win:</span>
                <span className="info-value">10,000x</span>
              </div>
              <div className="info-row">
                <span className="info-key">Volatility:</span>
                <span className="info-value">High</span>
              </div>
            </div>
          </div>
        </div>

        <div className="settings-footer">
          <button className="settings-button" onClick={handleClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  color: string;
  emoji?: string;
  rotation: number;
  rotationSpeed: number;
  shape?: 'circle' | 'square' | 'star';
}

interface ParticleEffectsProps {
  type: 'win' | 'bigWin' | 'megaWin' | 'coins' | 'confetti';
  active: boolean;
  onComplete?: () => void;
}

export const ParticleEffects: React.FC<ParticleEffectsProps> = ({
  type,
  active,
  onComplete
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!active) {
      setParticles([]);
      return;
    }

    const particleCount = type === 'megaWin' ? 150 : type === 'bigWin' ? 80 : type === 'confetti' ? 120 : 50;
    const newParticles: Particle[] = [];
    const shapes: Array<'circle' | 'square' | 'star'> = ['circle', 'square', 'star'];

    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.random() * Math.PI * 2);
      const speed = Math.random() * 6 + 3;
      const startX = type === 'confetti' ? Math.random() * 100 : 50;
      const startY = type === 'confetti' ? -10 : 50;

      newParticles.push({
        id: i,
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed * (type === 'confetti' ? 0.5 : 1),
        vy: Math.sin(angle) * speed - Math.random() * 4,
        life: 1,
        size: Math.random() * 15 + 8,
        color: getParticleColor(type),
        emoji: type === 'coins' ? (Math.random() > 0.5 ? '💰' : '💎') : type === 'confetti' ? (Math.random() > 0.7 ? '🐉' : undefined) : undefined,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        shape: shapes[Math.floor(Math.random() * shapes.length)]
      });
    }

    setParticles(newParticles);

    const animationInterval = setInterval(() => {
      setParticles(prev => {
        const updated = prev.map(p => ({
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          vx: p.vx * 0.99,
          vy: p.vy + 0.25,
          life: p.life - 0.015,
          rotation: p.rotation + p.rotationSpeed
        })).filter(p => p.life > 0 && p.y < 120);

        if (updated.length === 0) {
          clearInterval(animationInterval);
          if (onComplete) onComplete();
        }

        return updated;
      });
    }, 16);

    return () => clearInterval(animationInterval);
  }, [active, type, onComplete]);

  const getParticleColor = (type: string): string => {
    switch (type) {
      case 'megaWin':
        return '#FF1493';
      case 'bigWin':
        return '#FF4500';
      case 'win':
        return '#FFD700';
      case 'coins':
        return '#FFD700';
      case 'confetti':
        return `hsl(${Math.random() * 360}, 70%, 60%)`;
      default:
        return '#FFD700';
    }
  };

  if (!active || particles.length === 0) return null;

  const getShapeStyle = (shape?: 'circle' | 'square' | 'star') => {
    switch (shape) {
      case 'square':
        return { borderRadius: '3px' };
      case 'star':
        return { clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)' };
      default:
        return { borderRadius: '50%' };
    }
  };

  return (
    <div className="particle-container">
      {particles.map(particle => (
        <div
          key={particle.id}
          className="particle-item"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            backgroundColor: particle.emoji ? 'transparent' : particle.color,
            opacity: particle.life,
            fontSize: particle.emoji ? `${particle.size}px` : undefined,
            transform: `rotate(${particle.rotation}deg)`,
            boxShadow: particle.emoji ? 'none' : `0 0 ${particle.size / 2}px ${particle.color}`,
            ...getShapeStyle(particle.shape)
          }}
        >
          {particle.emoji}
        </div>
      ))}
    </div>
  );
};

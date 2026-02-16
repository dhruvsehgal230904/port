import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { PortfolioScene } from '../game/PortfolioScene';

export function GameWorld({ onOpenLandmark, onHint, onAchievement, onPortalUnlock }) {
  const gameRef = useRef(null);
  const mountRef = useRef(null);

  useEffect(() => {
    const scene = new PortfolioScene({ onOpenLandmark, onHint, onAchievement, onPortalUnlock });

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      width: 1200,
      height: 620,
      parent: mountRef.current,
      backgroundColor: '#e3eef8',
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: 900 },
          debug: false
        }
      },
      scene,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
      },
      render: {
        antialias: true,
        pixelArt: false
      }
    });

    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  }, [onAchievement, onHint, onOpenLandmark, onPortalUnlock]);

  return <div ref={mountRef} className="game-mount" aria-label="Calm exploration portfolio world" />;
}

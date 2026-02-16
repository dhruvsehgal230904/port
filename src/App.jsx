import { useMemo, useState } from 'react';
import templates from './data/templates.json';
import { landmarks } from './game/landmarks';
import { GameWorld } from './components/GameWorld';
import { PortfolioModal } from './components/PortfolioModal';
import { StandardPortfolio } from './components/StandardPortfolio';

function useMobileFallback() {
  return typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches;
}

export default function App() {
  const [hint, setHint] = useState('Walk gently through the world.');
  const [showIntro, setShowIntro] = useState(true);
  const [showStandard, setShowStandard] = useState(false);
  const [activeLandmark, setActiveLandmark] = useState(null);
  const [portalUnlocked, setPortalUnlocked] = useState(false);
  const [achievement, setAchievement] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  const isMobile = useMobileFallback();

  const lighthouse = useMemo(() => landmarks.find((item) => item.id === 'lighthouse'), []);

  const openLandmark = (landmark) => {
    setActiveLandmark(landmark);
    const template = templates.find((item) => item.category === landmark.category);
    setSelectedTemplate(template || null);
  };

  const openLighthouse = () => setActiveLandmark(lighthouse);

  return (
    <main className="app-shell">
      <header className="top-bar">
        <div>
          <h1>Dhruv Sehgal</h1>
          <p>Calm Exploration Portfolio</p>
        </div>
        <button className="ghost-btn" onClick={() => setShowStandard(true)}>
          Skip Exploration → View Portfolio Directly
        </button>
      </header>

      {achievement && <div className="achievement">{achievement}</div>}

      {!showStandard && !isMobile && (
        <>
          <section className="hint-row">{hint}</section>
          <GameWorld
            onOpenLandmark={openLandmark}
            onHint={setHint}
            onPortalUnlock={() => setPortalUnlocked(true)}
            onAchievement={setAchievement}
          />
        </>
      )}

      {(showStandard || isMobile) && <StandardPortfolio templates={templates} onBack={() => setShowStandard(false)} />}

      <PortfolioModal
        open={Boolean(activeLandmark)}
        landmark={activeLandmark}
        templates={templates}
        unlocked={portalUnlocked}
        selectedTemplate={selectedTemplate}
        onClose={() => setActiveLandmark(null)}
      />

      {portalUnlocked && !showStandard && !isMobile && (
        <button className="lighthouse-btn" onClick={openLighthouse}>
          Enter Lighthouse Portal
        </button>
      )}

      {showIntro && (
        <div className="intro-overlay">
          <div className="intro-card">
            <h2>Welcome to the world</h2>
            <p>
              Move with <strong>WASD</strong> or <strong>Arrow Keys</strong>, jump with <strong>Space</strong>, and
              interact using <strong>E</strong>. Explore naturally. No pressure.
            </p>
            <button onClick={() => setShowIntro(false)}>Begin Exploring</button>
          </div>
        </div>
      )}
    </main>
  );
}

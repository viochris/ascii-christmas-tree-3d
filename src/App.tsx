import { useCallback, useEffect, useRef, useState } from 'react';
import christmasSongUrl from '../song/tunetank-jingle-bells-348411.mp3';
import { ControlBar } from './components/ControlBar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GreetingHeader } from './components/GreetingHeader';
import { SceneCanvas, type SceneCanvasHandle } from './components/SceneCanvas';
import type { MotifMode, SceneControlState } from './types';

const MOTIF_ORDER: MotifMode[] = [
  'none',
  'fairy',
  'reindeer',
  'snowflake',
  'bell',
  'santa',
  'sleigh',
];
const STORAGE_KEY = 'ascii-tree-greeting-v1';
const DEFAULT_GREETING = 'Merry Christmas';

export function App() {
  const sceneRef = useRef<SceneCanvasHandle>(null);
  const savedTimerRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);

  const [controlState, setControlState] = useState<SceneControlState>({
    isScattered: false,
    theme: 'rainbow',
    motif: 'fairy',
    showSnow: true,
    showMeteors: true,
  });

  const [greeting, setGreeting] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved && saved.trim() ? saved : DEFAULT_GREETING;
    } catch {
      return DEFAULT_GREETING;
    }
  });

  const [isUiHidden, setIsUiHidden] = useState(false);
  const [hideCountdown, setHideCountdown] = useState(0);
  const [justSaved, setJustSaved] = useState(false);

  const isUiHiddenRef = useRef(isUiHidden);
  useEffect(() => {
    isUiHiddenRef.current = isUiHidden;
  }, [isUiHidden]);

  const clearCountdownTimer = useCallback(() => {
    if (countdownIntervalRef.current !== null) {
      window.clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  }, []);

  const handleGreetingChange = useCallback((next: string) => {
    setGreeting(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleToggleScatter = useCallback(() => {
    setControlState((prev) => ({ ...prev, isScattered: !prev.isScattered }));
  }, []);

  const handleToggleTheme = useCallback(() => {
    setControlState((prev) => ({
      ...prev,
      theme: prev.theme === 'rainbow' ? 'classic' : 'rainbow',
    }));
  }, []);

  const handleCycleMotif = useCallback(() => {
    setControlState((prev) => {
      const idx = MOTIF_ORDER.indexOf(prev.motif);
      const nextMotif = MOTIF_ORDER[(idx + 1) % MOTIF_ORDER.length];
      return { ...prev, motif: nextMotif };
    });
  }, []);

  const handleToggleSnow = useCallback(() => {
    setControlState((prev) => ({ ...prev, showSnow: !prev.showSnow }));
  }, []);

  const handleToggleMeteors = useCallback(() => {
    setControlState((prev) => ({ ...prev, showMeteors: !prev.showMeteors }));
  }, []);

  const handleTriggerFirework = useCallback(() => {
    sceneRef.current?.triggerFirework();
  }, []);

  const handleSavePng = useCallback(async () => {
    const ok = await sceneRef.current?.captureCleanPng(greeting, controlState.theme);
    if (!ok) return;

    setJustSaved(true);
    if (savedTimerRef.current !== null) {
      window.clearTimeout(savedTimerRef.current);
    }
    savedTimerRef.current = window.setTimeout(() => {
      setJustSaved(false);
      savedTimerRef.current = null;
    }, 1600);
  }, [greeting, controlState.theme]);

  const hideUi = useCallback(() => {
    clearCountdownTimer();
    setIsUiHidden(true);
    setHideCountdown(5);

    countdownIntervalRef.current = window.setInterval(() => {
      setHideCountdown((prev) => {
        if (prev <= 1) {
          clearCountdownTimer();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [clearCountdownTimer]);

  const showUi = useCallback(() => {
    clearCountdownTimer();
    setIsUiHidden(false);
    setHideCountdown(0);
  }, [clearCountdownTimer]);

  // Tapping anywhere on screen while UI is hidden restores the controls (without launching a firework)
  const handleCanvasTap = useCallback(() => {
    if (isUiHiddenRef.current) {
      showUi();
      return true;
    }
    return false;
  }, [showUi]);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
      clearCountdownTimer();
    };
  }, [clearCountdownTimer]);

  // Always-on background Christmas song (loops continuously, starts immediately or on first user gesture)
  useEffect(() => {
    const audio = new Audio(christmasSongUrl);
    audio.loop = true;
    audio.volume = 0.52;
    audio.preload = 'auto';

    let disposed = false;

    const removeUnlockListeners = () => {
      window.removeEventListener('pointerdown', tryPlay, true);
      window.removeEventListener('keydown', tryPlay, true);
      window.removeEventListener('touchstart', tryPlay, true);
      window.removeEventListener('wheel', tryPlay, true);
    };

    const tryPlay = () => {
      if (disposed) return;
      void audio
        .play()
        .then(() => {
          if (!disposed && !audio.paused) {
            removeUnlockListeners();
          }
        })
        .catch(() => {
          // Autoplay blocked before user gesture; keep unlock listeners armed
        });
    };

    window.addEventListener('pointerdown', tryPlay, { capture: true, passive: true });
    window.addEventListener('keydown', tryPlay, { capture: true, passive: true });
    window.addEventListener('touchstart', tryPlay, { capture: true, passive: true });
    window.addEventListener('wheel', tryPlay, { capture: true, passive: true });
    tryPlay();

    return () => {
      disposed = true;
      removeUnlockListeners();
      audio.pause();
      audio.src = '';
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        handleToggleScatter();
      } else if (e.key === 't' || e.key === 'T') {
        handleToggleTheme();
      } else if (e.key === 'r' || e.key === 'R' || e.key === 'm' || e.key === 'M') {
        handleCycleMotif();
      } else if (e.key === 's' || e.key === 'S') {
        handleToggleSnow();
      } else if (e.key === 'c' || e.key === 'C') {
        handleToggleMeteors();
      } else if (e.key === 'f' || e.key === 'F') {
        handleTriggerFirework();
      } else if (e.key === 'p' || e.key === 'P') {
        void handleSavePng();
      } else if (e.key === 'h' || e.key === 'H') {
        if (isUiHiddenRef.current) {
          showUi();
        } else {
          hideUi();
        }
      } else if (e.key === 'Escape' && isUiHiddenRef.current) {
        showUi();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleToggleScatter,
    handleToggleTheme,
    handleCycleMotif,
    handleToggleSnow,
    handleToggleMeteors,
    handleTriggerFirework,
    handleSavePng,
    hideUi,
    showUi,
  ]);

  return (
    <ErrorBoundary>
      <main className="app-shell">
        <SceneCanvas
          ref={sceneRef}
          controlState={controlState}
          onCanvasTap={handleCanvasTap}
        />
        <GreetingHeader
          greeting={greeting}
          onGreetingChange={handleGreetingChange}
          theme={controlState.theme}
        />
        <ControlBar
          state={controlState}
          isHidden={isUiHidden}
          hideCountdown={hideCountdown}
          justSaved={justSaved}
          onToggleScatter={handleToggleScatter}
          onToggleTheme={handleToggleTheme}
          onCycleMotif={handleCycleMotif}
          onToggleSnow={handleToggleSnow}
          onToggleMeteors={handleToggleMeteors}
          onTriggerFirework={handleTriggerFirework}
          onSavePng={() => {
            void handleSavePng();
          }}
          onHideUi={hideUi}
        />
      </main>
    </ErrorBoundary>
  );
}

export default App;

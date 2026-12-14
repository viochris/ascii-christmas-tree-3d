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

let sharedAudio: HTMLAudioElement | null = null;
function getBackgroundAudio(): HTMLAudioElement {
  if (!sharedAudio) {
    sharedAudio = new Audio(christmasSongUrl);
    sharedAudio.loop = true;
    sharedAudio.volume = 0.52;
    sharedAudio.preload = 'auto';
  }
  return sharedAudio;
}

export function App() {
  const sceneRef = useRef<SceneCanvasHandle>(null);
  const savedTimerRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);
  const audioCountdownIntervalRef = useRef<number | null>(null);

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
  const [audioHintCountdown, setAudioHintCountdown] = useState(0);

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

  // Always-on background Christmas song: starts unmuted immediately when permitted by browser;
  // if browser blocks unmuted autoplay on fresh load, shows a 5s->1s tap hint that auto-hides at 0
  // while silently keeping gesture listeners active to unmute on any interaction
  useEffect(() => {
    const audio = getBackgroundAudio();
    let disposed = false;
    let countdownStarted = false;

    const clearAudioCountdown = () => {
      if (audioCountdownIntervalRef.current !== null) {
        window.clearInterval(audioCountdownIntervalRef.current);
        audioCountdownIntervalRef.current = null;
      }
    };

    const dismissAudioHint = () => {
      clearAudioCountdown();
      setAudioHintCountdown(0);
    };

    const startAudioCountdown = () => {
      if (disposed || countdownStarted) return;
      countdownStarted = true;
      clearAudioCountdown();
      setAudioHintCountdown(5);

      audioCountdownIntervalRef.current = window.setInterval(() => {
        setAudioHintCountdown((prev) => {
          if (prev <= 1) {
            clearAudioCountdown();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    };

    const unlockEvents = [
      'pointerdown',
      'pointerup',
      'click',
      'keydown',
      'touchstart',
      'touchend',
    ] as const;

    const removeUnlockListeners = () => {
      for (const evt of unlockEvents) {
        window.removeEventListener(evt, unlockOnGesture, true);
      }
    };

    const startUnmuted = (fallbackMuted: boolean) => {
      if (disposed) return;
      audio.muted = false;
      audio.volume = 0.52;
      void audio
        .play()
        .then(() => {
          if (disposed) return;
          if (!audio.paused && !audio.muted) {
            dismissAudioHint();
            removeUnlockListeners();
          }
        })
        .catch(() => {
          if (disposed || !fallbackMuted) return;
          // Browser blocked unmuted autoplay before first interaction:
          // pre-buffer muted and display 5s->1s hint pill that fades away automatically
          startAudioCountdown();
          audio.muted = true;
          void audio.play().catch(() => {});
        });
    };

    const unlockOnGesture = () => startUnmuted(false);
    const onCanPlay = () => {
      if (audio.paused) {
        startUnmuted(true);
      }
    };

    for (const evt of unlockEvents) {
      window.addEventListener(evt, unlockOnGesture, { capture: true, passive: true });
    }

    if (audio.readyState < 2) {
      audio.addEventListener('canplay', onCanPlay, { once: true });
    }
    startUnmuted(true);

    return () => {
      disposed = true;
      clearAudioCountdown();
      audio.removeEventListener('canplay', onCanPlay);
      removeUnlockListeners();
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
        <div
          className={`audio-unlock-pill ${audioHintCountdown > 0 ? 'audio-unlock-pill--visible' : ''}`}
          role="status"
          aria-live="polite"
          aria-hidden={audioHintCountdown <= 0}
        >
          <svg
            className="audio-unlock-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 18V5l12-2v13" />
            <circle cx="6" cy="18" r="3" />
            <circle cx="18" cy="16" r="3" />
          </svg>
          <span>Tap anywhere to start music</span>
          <span className="hide-hint-countdown">{Math.max(1, audioHintCountdown)}s</span>
        </div>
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

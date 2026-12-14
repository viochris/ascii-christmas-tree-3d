import React from 'react';
import type { MotifMode, SceneControlState } from '../types';

interface ControlBarProps {
  state: SceneControlState;
  isHidden: boolean;
  hideCountdown: number;
  justSaved: boolean;
  onToggleScatter: () => void;
  onToggleTheme: () => void;
  onCycleMotif: () => void;
  onToggleSnow: () => void;
  onToggleMeteors: () => void;
  onTriggerFirework: () => void;
  onSavePng: () => void;
  onHideUi: () => void;
}

const MOTIF_LABELS: Record<MotifMode, string> = {
  none: 'Motif',
  fairy: 'Fairy',
  reindeer: 'Reindeer',
  snowflake: 'Snowflake',
  bell: 'Bell',
  santa: 'Santa',
  sleigh: 'Sleigh',
};

function MotifIcon({ motif }: { motif: MotifMode }) {
  if (motif === 'santa') {
    return (
      <>
        <path d="M5 13c0-4 3.1-7 7-7s7 3 7 7" />
        <path d="M4 13h16" />
        <circle cx="17.5" cy="7.5" r="1.5" />
        <path d="M7.5 14c0 3.5 2 6 4.5 6s4.5-2.5 4.5-6" />
      </>
    );
  }
  if (motif === 'fairy') {
    return (
      <>
        <circle cx="12" cy="7" r="2" />
        <path d="M12 9v8" />
        <path d="M9.5 14 12 11l2.5 3" />
        <path d="M12 10C9 7 4 6 3 9c-.6 2 2.2 4 6.5 3" />
        <path d="M12 10c3-3 8-4 9-1 .6 2-2.2 4-6.5 3" />
        <path d="M4 18l1.5-1.5" />
      </>
    );
  }
  if (motif === 'snowflake') {
    return (
      <>
        <path d="M12 2v20" />
        <path d="M2 12h20" />
        <path d="m4.93 4.93 14.14 14.14" />
        <path d="m19.07 4.93-14.14 14.14" />
        <circle cx="12" cy="12" r="2.2" />
      </>
    );
  }
  if (motif === 'bell') {
    return (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </>
    );
  }
  if (motif === 'sleigh') {
    return (
      <>
        <path d="M3 17h14a4 4 0 0 0 4-4" />
        <path d="M5 17v-5h8l2 5" />
        <path d="M5 12c0-2.5 1-4 2.5-4" />
        <path d="M16 9l3-2" />
      </>
    );
  }
  return (
    <>
      <path d="M6 3c0 3 2 5 4 6" />
      <path d="M18 3c0 3-2 5-4 6" />
      <path d="M4 6l2 1" />
      <path d="M20 6l-2 1" />
      <path d="M8 10c0 3 1.8 6 4 9 2.2-3 4-6 4-9a4 4 0 0 0-8 0Z" />
      <circle cx="10.5" cy="12" r="0.6" fill="currentColor" />
      <circle cx="13.5" cy="12" r="0.6" fill="currentColor" />
    </>
  );
}

export const ControlBar = React.memo<ControlBarProps>(
  ({
    state,
    isHidden,
    hideCountdown,
    justSaved,
    onToggleScatter,
    onToggleTheme,
    onCycleMotif,
    onToggleSnow,
    onToggleMeteors,
    onTriggerFirework,
    onSavePng,
    onHideUi,
  }) => {
    const isClassic = state.theme === 'classic';
    const hasMotif = state.motif !== 'none';
    const showToast = isHidden && hideCountdown > 0;

    return (
      <>
        <nav
          className={`control-bar-wrap ${isHidden ? 'control-bar-wrap--hidden' : ''}`}
          aria-label="3D Tree Controls"
          aria-hidden={isHidden}
        >
          <div className="control-bar">
            <div className="control-bar-primary">
              <button
                type="button"
                onClick={onToggleScatter}
                tabIndex={isHidden ? -1 : 0}
                className={`ctrl-btn ${state.isScattered ? 'ctrl-btn--active-cyan' : ''}`}
                aria-pressed={state.isScattered}
                title="Scatter or assemble particles (Space)"
              >
                <svg
                  className="ctrl-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {state.isScattered ? (
                    <>
                      <path d="m12 3-5 7h10l-5-7Z" />
                      <path d="m12 9-6 8h12l-6-8Z" />
                      <path d="M12 17v4" />
                    </>
                  ) : (
                    <>
                      <path d="M12 3v4" />
                      <path d="M12 17v4" />
                      <path d="M3 12h4" />
                      <path d="M17 12h4" />
                      <path d="m5.6 5.6 2.8 2.8" />
                      <path d="m15.6 15.6 2.8 2.8" />
                      <path d="m18.4 5.6-2.8 2.8" />
                      <path d="m8.4 15.6-2.8 2.8" />
                    </>
                  )}
                </svg>
                <span>{state.isScattered ? 'Assemble' : 'Scatter'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                tabIndex={isHidden ? -1 : 0}
                className={`ctrl-btn ${isClassic ? 'ctrl-btn--active-gold' : 'ctrl-btn--active-rainbow'}`}
                aria-pressed={isClassic}
                title="Switch color theme (T)"
              >
                <span
                  className={`theme-dot ${isClassic ? 'theme-dot--classic' : 'theme-dot--rainbow'}`}
                  aria-hidden="true"
                />
                <span>
                  <span className="ctrl-prefix">Theme: </span>
                  {isClassic ? 'Classic' : 'Rainbow'}
                </span>
              </button>

              <button
                type="button"
                onClick={onCycleMotif}
                tabIndex={isHidden ? -1 : 0}
                className={`ctrl-btn ${hasMotif ? 'ctrl-btn--active-ice' : ''}`}
                aria-pressed={hasMotif}
                title="Cycle ASCII motif: Fairy, Reindeer, Snowflake, Bell, Santa, Sleigh (R / M)"
              >
                <svg
                  className="ctrl-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <MotifIcon motif={state.motif} />
                </svg>
                <span>{MOTIF_LABELS[state.motif]}</span>
              </button>

              <button
                type="button"
                onClick={onToggleSnow}
                tabIndex={isHidden ? -1 : 0}
                className={`ctrl-btn ${state.showSnow ? 'ctrl-btn--active-snow' : ''}`}
                aria-pressed={state.showSnow}
                title="Toggle falling ASCII snow (S)"
              >
                <svg
                  className="ctrl-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 2v20" />
                  <path d="M2 12h20" />
                  <path d="m4.93 4.93 14.14 14.14" />
                  <path d="m19.07 4.93-14.14 14.14" />
                </svg>
                <span>Snow</span>
              </button>
            </div>

            <span className="ctrl-divider" aria-hidden="true" />

            <div className="control-bar-actions">
              <button
                type="button"
                onClick={onToggleMeteors}
                tabIndex={isHidden ? -1 : 0}
                className={`ctrl-btn ${state.showMeteors ? 'ctrl-btn--active-meteor' : ''}`}
                aria-pressed={state.showMeteors}
                title="Toggle shooting stars in sky (C)"
              >
                <svg
                  className="ctrl-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 16 14 5" />
                  <path d="M7 19 16 10" />
                  <path d="m17 3 1.2 2.8L21 7l-2.8 1.2L17 11l-1.2-2.8L13 7l2.8-1.2L17 3Z" />
                </svg>
                <span>Meteors</span>
              </button>

              <button
                type="button"
                onClick={onTriggerFirework}
                tabIndex={isHidden ? -1 : 0}
                className="ctrl-btn ctrl-btn--firework"
                title="Launch ASCII firework (F or click sky)"
              >
                <svg
                  className="ctrl-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3v3" />
                  <path d="M12 18v3" />
                  <path d="M3 12h3" />
                  <path d="M18 12h3" />
                  <path d="m6.3 6.3 2.1 2.1" />
                  <path d="m15.6 15.6 2.1 2.1" />
                  <path d="m17.7 6.3-2.1 2.1" />
                  <path d="m8.4 15.6-2.1 2.1" />
                  <circle cx="12" cy="12" r="1.4" fill="currentColor" />
                </svg>
                <span>Firework</span>
              </button>

              <button
                type="button"
                onClick={onSavePng}
                tabIndex={isHidden ? -1 : 0}
                className={`ctrl-btn ctrl-btn--utility ${justSaved ? 'ctrl-btn--saved' : ''}`}
                aria-label="Save clean screenshot"
                title="Save clean PNG screenshot (P)"
              >
                <svg
                  className="ctrl-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {justSaved ? (
                    <path d="m5 13 4 4L19 7" />
                  ) : (
                    <>
                      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" />
                      <circle cx="12" cy="13" r="3" />
                    </>
                  )}
                </svg>
                <span className="ctrl-mobile-label">
                  {justSaved ? 'Saved' : 'Save'}
                </span>
              </button>

              <button
                type="button"
                onClick={onHideUi}
                tabIndex={isHidden ? -1 : 0}
                className="ctrl-btn ctrl-btn--utility"
                aria-label="Hide controls"
                title="Clean view: hide controls (H)"
              >
                <svg
                  className="ctrl-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                  <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                  <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                  <line x1="2" x2="22" y1="2" y2="22" />
                </svg>
                <span className="ctrl-mobile-label">Hide</span>
              </button>
            </div>
          </div>
        </nav>

        <div
          className={`hide-hint-toast ${showToast ? 'hide-hint-toast--visible' : ''}`}
          role="status"
          aria-live="polite"
        >
          <span>Tap anywhere to show controls</span>
          <span className="hide-hint-countdown">{Math.max(1, hideCountdown)}s</span>
        </div>
      </>
    );
  },
);

ControlBar.displayName = 'ControlBar';

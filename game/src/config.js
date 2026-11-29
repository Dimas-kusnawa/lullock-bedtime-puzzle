// Lullock — tuning numbers and colours in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it
// to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Centre and radius of the moon-garden dial. */
export const DIAL = { x: 640, y: 385, radius: 235, inner: 62 };

/** Eight wedges, one per 45 degrees of the dial. */
export const WEDGES = 8;
export const STEP_ANGLE = (Math.PI * 2) / WEDGES;

/** How long one gentle 45-degree turn takes, in seconds. Never a snap. */
export const TURN_SECONDS = 0.9;

/** Breathing cue: slow breaths in and out, in seconds, then goodnight. */
export const BREATH = { inSeconds: 4, outSeconds: 6, breaths: 3 };

/** The lullaby's starting volume; it fades as wedges settle. */
export const MUSIC = { startVolume: 0.16, endVolume: 0.04 };

export const PALETTE = {
  skyTop: '#1b2340',
  skyMid: '#2c3358',
  skyLow: '#4a4468',
  hillFar: '#3d4a6b',
  hillNear: '#2e3d55',
  pond: '#5d7a9e',
  pondGlow: '#c9d8e8',
  moon: '#f4ead0',
  moonGlow: '#f9f2dc',
  star: '#e8ecff',
  text: '#e9e4d8',
  muted: '#a9aec4',
  faint: '#7d84a0',
  wedgeLine: 'rgba(233, 228, 216, 0.28)',
  selectGlow: '#f4ead0',
  settleGlow: '#d8e6c8',
  dim: '#060a18',
  breathCircle: '#cdd7ee',
  panel: 'rgba(10, 14, 32, 0.55)',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the session's gentle progress is kept between visits. */
export const PROGRESS_KEY = 'lullock.settled-best';

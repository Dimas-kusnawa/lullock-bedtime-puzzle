// The lullaby: a slow, soft WebAudio pad, synthesized live, no files.
// It starts only after the first touch or keypress, and it quiets
// step by step as wedges settle. A single low chime marks a settle.

import { MUSIC } from './config.js';

const NOTES = [261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 329.63, 261.63];

export function createLullaby() {
  let ctx = null;
  let master = null;
  let muted = false;
  let quiet = 0;
  let noteIndex = 0;
  let timer = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = MUSIC.startVolume;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function playNote(freq) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.5, t0 + 0.8);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 5.5);
    osc.connect(gain).connect(master);
    osc.start(t0);
    osc.stop(t0 + 6);
    // A faint fifth above, for warmth.
    const fifth = ctx.createOscillator();
    const fifthGain = ctx.createGain();
    fifth.type = 'sine';
    fifth.frequency.value = freq * 1.5;
    fifthGain.gain.setValueAtTime(0.0001, t0);
    fifthGain.gain.exponentialRampToValueAtTime(0.12, t0 + 0.8);
    fifthGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 5.5);
    fifth.connect(fifthGain).connect(master);
    fifth.start(t0);
    fifth.stop(t0 + 6);
  }

  function start() {
    if (!ensure() || timer !== null) return;
    // One slow note every six seconds: a lullaby, never a tune.
    timer = window.setInterval(() => {
      if (muted) return;
      playNote(NOTES[noteIndex % NOTES.length]);
      noteIndex += 1;
    }, 6000);
    playNote(NOTES[0]);
    noteIndex = 1;
  }

  function setQuiet(value) {
    quiet = value;
    if (master && ctx) {
      master.gain.setTargetAtTime(
        MUSIC.startVolume + (MUSIC.endVolume - MUSIC.startVolume) * quiet,
        ctx.currentTime,
        1.5,
      );
    }
  }

  function chime() {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 784;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.18, t0 + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.5);
    osc.connect(gain).connect(master);
    osc.start(t0);
    osc.stop(t0 + 2.6);
  }

  function toggleMute() {
    muted = !muted;
    if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : MUSIC.startVolume, ctx.currentTime, 0.3);
    return muted;
  }

  return { start, setQuiet, chime, toggleMute };
}

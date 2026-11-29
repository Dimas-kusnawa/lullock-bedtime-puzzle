// Boot and the one loop: input is read every frame, the world advances
// in fixed 1/60 s steps, and the renderer paints what is there. The
// session moves between four screens: title, play, breathing, goodnight.
//
// ?seed=N fixes the dial's shuffle. ?shot=start|play|dim|end (with
// &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.

import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, PHASE_BREATH, PHASE_NIGHT, PHASE_PLAY, PHASE_TITLE } from './world.js';
import { ACTION_CONFIRM, ACTION_LEFT, ACTION_MUTE, ACTION_RESTART, ACTION_RIGHT, createInput } from './input.js';
import { createLullaby } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const lullaby = createLullaby();

function announce(text) {
  status.textContent = text;
}

function runShot(name) {
  stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, {
    onPick(x, y) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      if (world.state.phase === PHASE_TITLE) {
        world.begin();
        lullaby.start();
        announce('The garden is scattered. Turn a slice until it joins.');
        return;
      }
      world.pick(x * scaleX, y * scaleY);
    },
    onAction(action) {
      if (action === ACTION_MUTE) {
        const muted = lullaby.toggleMute();
        announce(muted ? 'Sound off.' : 'Sound on.');
        return;
      }
      if (action === ACTION_RESTART) {
        world.restart();
        announce('A fresh garden, scattered again. No hurry.');
        return;
      }
      if (action === ACTION_CONFIRM) {
        if (world.state.phase === PHASE_TITLE) {
          world.begin();
          lullaby.start();
          announce('The garden is scattered. Turn a slice until it joins.');
        }
        return;
      }
      if (action === ACTION_LEFT || action === ACTION_RIGHT) {
        if (world.state.phase === PHASE_TITLE) {
          world.begin();
          lullaby.start();
        }
        if (world.state.phase !== PHASE_PLAY) return;
        const direction = action === ACTION_RIGHT ? 1 : -1;
        if (world.turn(direction)) lullaby.start();
      }
    },
  });
  void input;

  let last = performance.now();
  let accumulator = 0;
  let lastSettled = 0;
  let lastPhase = world.state.phase;

  function frame(now) {
    const frameDt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += frameDt;
    while (accumulator >= STEP) {
      world.update(STEP);
      accumulator -= STEP;
    }
    const state = world.state;
    if (state.settledCount > lastSettled) {
      lastSettled = state.settledCount;
      lullaby.chime();
      lullaby.setQuiet(state.quiet);
      if (state.settledCount >= 8) announce('The garden is asleep. Breathe in… breathe out…');
      else announce(`${8 - state.settledCount} slices still turning. The light is fading, gently.`);
    }
    if (state.phase !== lastPhase) {
      lastPhase = state.phase;
      if (state.phase === PHASE_BREATH) announce('Breathe in… breathe out…');
      if (state.phase === PHASE_NIGHT) announce('Goodnight. The garden will keep your place.');
    }
    renderer.draw(state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

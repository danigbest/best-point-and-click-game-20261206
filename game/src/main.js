// main.js — bootstrap and game loop for "Lentera Terakhir" (The Last
// Lantern). Builds the page (scene canvas, dialogue bar, inventory
// strip, ending overlay), runs one animation frame loop, and answers
// clicks at once — no waiting, no loading. In ?shot= mode the animation
// freezes at a fixed time so screenshots are reproducible.

import { createWorld, clickScene, selectItem } from './world.js';
import { renderScene, makeScenery, SCENE_W, SCENE_H } from './render.js';
import { attachInput } from './input.js';
import { createDialogueBar, showDialogue, createObjectiveLine, showObjective } from './dialogue.js';
import { createInventoryStrip, renderInventory } from './inventory.js';
import { ensureAudio, playActionSound, toggleMute, isMuted } from './audio.js';
import { readShotQuery, poseForShot, SHOT_TIME } from './shots.js';

const query = readShotQuery(window.location.search);
const scenery = makeScenery(query.seed);
const world = createWorld();
const shotHover = query.shot ? poseForShot(world, query.shot) : null;

const app = document.getElementById('app');

// Scene canvas.
const sceneWrap = document.createElement('div');
sceneWrap.id = 'scene-wrap';
const canvas = document.createElement('canvas');
canvas.id = 'scene';
canvas.width = SCENE_W;
canvas.height = SCENE_H;
sceneWrap.appendChild(canvas);
// Sound toggle, top-right over the scene.
const muteBtn = document.createElement('button');
muteBtn.id = 'mute-btn';
muteBtn.type = 'button';
muteBtn.textContent = 'Sound on';
muteBtn.addEventListener('click', () => {
  ensureAudio();
  toggleMute();
  muteBtn.textContent = isMuted() ? 'Sound off' : 'Sound on';
});
sceneWrap.appendChild(muteBtn);
app.appendChild(sceneWrap);

// Bottom row: dialogue on the left, inventory strip on the right.
const bottomBar = document.createElement('div');
bottomBar.id = 'bottom-bar';
const dialogueCol = document.createElement('div');
dialogueCol.id = 'dialogue-col';
const objectiveLine = createObjectiveLine(dialogueCol);
const dialogue = createDialogueBar(dialogueCol);
bottomBar.appendChild(dialogueCol);
app.appendChild(bottomBar);

// Ending overlay, hidden until the ship answers.
const ending = document.createElement('div');
ending.id = 'ending';
ending.hidden = true;
ending.innerHTML = [
  '<div class="ending-card">',
  '<h1>The Light Returns</h1>',
  '<p>The lantern burns bright over the cove. The night ship answers with her own light and turns toward the harbour.</p>',
  '<p class="ending-quote">&ldquo;You did it, child. The light is back — the ship is safe.&rdquo; — Pak Darmo</p>',
  '<button id="play-again" type="button">Play again</button>',
  '</div>',
].join('');
sceneWrap.appendChild(ending);

let inventoryUi = null;

function refreshHud() {
  showDialogue(dialogue, world.dialogue);
  showObjective(objectiveLine, world.objective);
  renderInventory(inventoryUi, world);
  ending.hidden = !world.won;
}

function resetGame() {
  const fresh = createWorld();
  Object.keys(world).forEach((k) => { delete world[k]; });
  Object.assign(world, fresh);
  if (query.shot) poseForShot(world, query.shot);
  refreshHud();
}

inventoryUi = createInventoryStrip(bottomBar, (item) => {
  ensureAudio();
  if (!item) return;
  if (selectItem(world, item)) {
    playActionSound('click');
    refreshHud();
  }
});

const input = attachInput(canvas, world, {
  onHoverChange() {
    ensureAudio();
  },
  onSceneClick(target) {
    ensureAudio();
    const result = clickScene(world, target);
    playActionSound(result);
    refreshHud();
  },
});

if (shotHover) input.setSimulatedHover(shotHover);

document.getElementById('play-again').addEventListener('click', () => {
  ensureAudio();
  playActionSound('click');
  resetGame();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    ensureAudio();
    toggleMute();
    document.getElementById('mute-btn').textContent = isMuted() ? 'Sound off' : 'Sound on';
  }
  if (event.key === 'r' || event.key === 'R') resetGame();
});

refreshHud();

// The loop: in shot mode time is frozen so the frame never changes;
// in play the clock runs and the sea, stars and flame all move.
const startedAt = performance.now();
function frame(now) {
  const t = query.shot ? SHOT_TIME : (now - startedAt) / 1000;
  const ctx = canvas.getContext('2d');
  renderScene(ctx, world, t, scenery);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test and screenshot hooks: the local grader drives the game through
// these instead of guessing at pixels.
window.__game = {
  world,
  shot: query.shot,
  seed: query.seed,
  clickScene(target) {
    const result = clickScene(world, target);
    refreshHud();
    return result;
  },
  selectItem(item) {
    const ok = selectItem(world, item);
    refreshHud();
    return ok;
  },
  reset: resetGame,
  ready: true,
};

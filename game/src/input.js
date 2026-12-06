// input.js — mouse and touch for the scene: hover finds the hotspot or
// person under the cursor, the cursor itself says what answers back
// (pointer on a hotspot, a speech bubble over a person), and a click
// goes to world.clickScene. Hover also plays a soft tick, once per target.

import { HOTSPOTS, PEOPLE } from './world.js';

// The point in canvas coordinates, from a pointer event on the canvas.
export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function inside(point, box) {
  return point.x >= box.x && point.x <= box.x + box.w
    && point.y >= box.y && point.y <= box.y + box.h;
}

// The target under a point: a hotspot first, then a person, else nothing.
export function targetAt(point) {
  for (const hotspot of Object.values(HOTSPOTS)) {
    if (inside(point, hotspot)) return { kind: 'hotspot', id: hotspot.id };
  }
  for (const person of Object.values(PEOPLE)) {
    if (inside(point, person)) return { kind: 'person', id: person.id };
  }
  return null;
}

const CURSORS = {
  hotspot: 'pointer',
  person: 'help',
};

export function cursorFor(target, selectedItem) {
  if (selectedItem) return 'crosshair';
  if (!target) return 'default';
  return CURSORS[target.kind] || 'default';
}

// Wire the canvas up. Returns a handle to set a simulated hover (used by
// the screenshot modes) and to read the current hover.
export function attachInput(canvas, world, callbacks) {
  let lastHoverKey = null;

  function updateHover(point) {
    const target = targetAt(point);
    const key = target ? `${target.kind}:${target.id}` : null;
    world.hovered = target ? target.id : null;
    canvas.style.cursor = cursorFor(target, world.selectedItem);
    if (key !== lastHoverKey) {
      lastHoverKey = key;
      if (target && callbacks.onHoverChange) callbacks.onHoverChange(target);
    }
    return target;
  }

  canvas.addEventListener('mousemove', (event) => {
    updateHover(canvasPoint(canvas, event));
  });
  canvas.addEventListener('mouseleave', () => {
    world.hovered = null;
    lastHoverKey = null;
    canvas.style.cursor = 'default';
  });
  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(canvas, event);
    const target = updateHover(point);
    if (callbacks.onSceneClick) callbacks.onSceneClick(target);
  });
  canvas.addEventListener('touchstart', (event) => {
    const touch = event.touches[0];
    if (!touch) return;
    const target = updateHover(canvasPoint(canvas, touch));
    if (callbacks.onSceneClick) callbacks.onSceneClick(target);
    event.preventDefault();
  }, { passive: false });

  return {
    setSimulatedHover(target) {
      const key = target ? `${target.kind}:${target.id}` : null;
      world.hovered = target ? target.id : null;
      lastHoverKey = key;
      canvas.style.cursor = cursorFor(target, world.selectedItem);
    },
  };
}

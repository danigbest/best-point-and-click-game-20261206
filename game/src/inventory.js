// inventory.js — the inventory strip: always two objects, drawn as small
// canvases so the icons are the game's own art. Clicking a slot picks the
// item up (gold outline); clicking it again puts it down. Clicking a
// hotspot while an item is held uses the item there.

import { ITEM_LABELS, inventorySlots } from './world.js';

const ICON_SIZE = 72;

export function createInventoryStrip(root, onSelect) {
  const strip = document.createElement('div');
  strip.id = 'inventory-strip';
  const title = document.createElement('div');
  title.id = 'inventory-title';
  title.textContent = 'INVENTORY';
  strip.appendChild(title);
  const slots = [];
  for (let i = 0; i < 2; i++) {
    const slot = document.createElement('button');
    slot.className = 'inventory-slot';
    slot.type = 'button';
    const icon = document.createElement('canvas');
    icon.width = ICON_SIZE;
    icon.height = ICON_SIZE;
    const label = document.createElement('span');
    label.className = 'inventory-label';
    slot.append(icon, label);
    slot.addEventListener('click', () => onSelect(slot.dataset.item));
    strip.appendChild(slot);
    slots.push({ slot, icon, label });
  }
  root.appendChild(strip);
  return { strip, slots };
}

export function renderInventory(ui, world) {
  const slots = inventorySlots(world);
  ui.slots.forEach((entry, i) => {
    const item = slots[i];
    entry.slot.dataset.item = item;
    entry.label.textContent = ITEM_LABELS[item];
    entry.slot.classList.toggle('selected', world.selectedItem === item);
    entry.slot.classList.toggle('spent', item === 'matches-used' || item === 'oil-empty');
    drawItemIcon(entry.icon.getContext('2d'), item);
  });
}

// Each icon is painted with the same flat, warm palette as the scene.
export function drawItemIcon(ctx, item) {
  ctx.clearRect(0, 0, ICON_SIZE, ICON_SIZE);
  ctx.save();
  ctx.translate(ICON_SIZE / 2, ICON_SIZE / 2);
  if (item === 'key') {
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-8, -8, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(20, 20);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(13, 13);
    ctx.lineTo(20, 6);
    ctx.moveTo(18, 18);
    ctx.lineTo(25, 11);
    ctx.stroke();
  } else if (item === 'oil') {
    ctx.fillStyle = '#b3543a';
    ctx.beginPath();
    ctx.roundRect(-20, -6, 34, 28, 5);
    ctx.fill();
    ctx.fillStyle = '#8c3d2c';
    ctx.fillRect(-20, -6, 34, 7);
    ctx.strokeStyle = '#d9d9d9';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, 2);
    ctx.lineTo(26, -12);
    ctx.stroke();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(26, -14, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (item === 'oil-empty') {
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = '#b3543a';
    ctx.beginPath();
    ctx.roundRect(-20, -6, 34, 28, 5);
    ctx.fill();
    ctx.strokeStyle = '#d9d9d9';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, 2);
    ctx.lineTo(26, -12);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#f5e9d0';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('EMPTY', ICON_SIZE / 2, ICON_SIZE - 6);
    return;
  } else if (item === 'matches') {
    ctx.fillStyle = '#c65b3f';
    ctx.beginPath();
    ctx.roundRect(-22, -14, 44, 28, 4);
    ctx.fill();
    ctx.fillStyle = '#f5e9d0';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MATCHES', 0, 4);
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, 10);
    ctx.lineTo(14, 10);
    ctx.stroke();
  } else if (item === 'matches-used') {
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = '#c65b3f';
    ctx.beginPath();
    ctx.roundRect(-22, -14, 44, 28, 4);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#f5e9d0';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPENT', ICON_SIZE / 2, ICON_SIZE - 6);
    return;
  }
  ctx.restore();
}

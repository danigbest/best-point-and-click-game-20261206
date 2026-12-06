// dialogue.js — the dialogue bar under the scene: one readable line at a time,
// shown at once (no waiting, no typewriter). The speaker's name is coloured;
// Pak Darmo's lines change with what the player has already done —
// that memory lives in world.js, this file only shows the line.

export function createDialogueBar(root) {
  const bar = document.createElement('div');
  bar.id = 'dialogue-bar';
  const speaker = document.createElement('span');
  speaker.id = 'dialogue-speaker';
  const text = document.createElement('span');
  text.id = 'dialogue-text';
  bar.append(speaker, text);
  root.appendChild(bar);
  return { bar, speaker, text };
}

export function showDialogue(elements, dialogue) {
  elements.speaker.textContent = dialogue.speaker;
  elements.text.textContent = dialogue.text;
  elements.speaker.classList.toggle('darmo', dialogue.speaker === 'Pak Darmo');
  elements.speaker.classList.toggle('kirana', dialogue.speaker === 'Kirana');
}

// The objective line, shown small above the dialogue bar so the player
// always knows the next story step.
export function createObjectiveLine(root) {
  const line = document.createElement('div');
  line.id = 'objective-line';
  root.appendChild(line);
  return line;
}

export function showObjective(line, objective) {
  line.textContent = '✦ ' + objective;
}

// Sproutvale sounds: tiny WebAudio blips, synthesized live so the game
// ships no audio files and stays fully offline.

let ctx = null;

function ensureContext() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch (e) { return null; }
  return ctx;
}

function tone(freq, dur, type, gainValue, slideTo) {
  const ac = ensureContext();
  if (!ac) return;
  if (ac.state === "suspended") ac.resume();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  gain.gain.setValueAtTime(gainValue || 0.08, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function playPlant() { tone(320, 0.12, "triangle", 0.09, 520); }
export function playWater() { tone(700, 0.22, "sine", 0.06, 380); }
export function playHarvest() { tone(540, 0.1, "triangle", 0.09, 810); setTimeout(() => tone(810, 0.12, "triangle", 0.07, 1080), 70); }
export function playCoin() { tone(990, 0.08, "square", 0.05, 1320); }
export function playError() { tone(180, 0.16, "sawtooth", 0.05, 140); }
export function playSleep() { tone(420, 0.4, "sine", 0.07, 210); }
export function playRefill() { tone(480, 0.25, "sine", 0.07, 720); }

// Zero-dependency procedural WAV SFX synthesizer for Status Window [ SYSTEM ]
// Generates 7 crisp sci-fi / Solo Leveling-inspired UI & combat sound effects.
const fs = require("fs");
const path = require("path");

const SAMPLE_RATE = 22050;
const OUT_DIR = path.join(__dirname, "..", "app", "assets", "sfx");
fs.mkdirSync(OUT_DIR, { recursive: true });

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const buf = Buffer.alloc(44 + numSamples * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + numSamples * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20);  // PCM format
  buf.writeUInt16LE(1, 22);  // Mono
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(numSamples * 2, 40);
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(OUT_DIR, filename), buf);
  console.log(`Generated ${filename} (${Math.round(buf.length / 1024)} KB)`);
}

function makeBuf(durationSec) {
  return new Float32Array(Math.floor(SAMPLE_RATE * durationSec));
}
function addTone(buf, startSec, durSec, freqStart, freqEnd, amp, wave = "sine") {
  const s0 = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  let phase = 0;
  for (let i = 0; i < len && s0 + i < buf.length; i++) {
    const t = i / len;
    const freq = freqStart + (freqEnd - freqStart) * t;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.sin(Math.min(1, i / (SAMPLE_RATE * 0.008)) * Math.PI * 0.5) * Math.pow(1 - t, 1.8);
    let val = 0;
    if (wave === "sine") val = Math.sin(phase);
    else if (wave === "tri") val = (2 / Math.PI) * Math.asin(Math.sin(phase));
    else if (wave === "saw") val = ((phase / Math.PI) % 2) - 1;
    else if (wave === "square") val = Math.sin(phase) >= 0 ? 1 : -1;
    buf[s0 + i] += val * amp * env;
  }
}

// 1. Crisp holographic UI click
{
  const b = makeBuf(0.08);
  addTone(b, 0, 0.06, 1380, 920, 0.35, "sine");
  addTone(b, 0, 0.04, 2760, 1840, 0.12, "tri");
  writeWav("ui-click.wav", b);
}

// 2. Metallic equipment lock-in toggle
{
  const b = makeBuf(0.16);
  addTone(b, 0, 0.07, 520, 880, 0.28, "tri");
  addTone(b, 0.045, 0.11, 1040, 1320, 0.22, "sine");
  addTone(b, 0.045, 0.08, 2080, 2640, 0.08, "sine");
  writeWav("equip-toggle.wav", b);
}

// 3. Futuristic message send whoosh-ping
{
  const b = makeBuf(0.18);
  addTone(b, 0, 0.12, 420, 1180, 0.24, "sine");
  addTone(b, 0.05, 0.11, 840, 1680, 0.14, "tri");
  writeWav("msg-send.wav", b);
}

// 4. Soft holographic mentor reply chime
{
  const b = makeBuf(0.28);
  addTone(b, 0, 0.16, 660, 660, 0.22, "sine");
  addTone(b, 0.07, 0.20, 990, 990, 0.18, "sine");
  addTone(b, 0.07, 0.16, 1980, 1980, 0.06, "tri");
  writeWav("msg-receive.wav", b);
}

// 5. Quest Complete triumphant arpeggio
{
  const b = makeBuf(0.75);
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => {
    addTone(b, i * 0.085, 0.42, n, n, 0.26, "tri");
    addTone(b, i * 0.085, 0.36, n * 2, n * 2, 0.09, "sine");
  });
  writeWav("quest-complete.wav", b);
}

// 6. Epic Level Up ascending fanfare
{
  const b = makeBuf(1.15);
  const notes = [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((n, i) => {
    addTone(b, i * 0.08, 0.58, n, n * 1.005, 0.24, "sine");
    addTone(b, i * 0.08, 0.48, n * 1.5, n * 1.5, 0.08, "tri");
  });
  addTone(b, 0.42, 0.70, 1046.5, 1046.5, 0.16, "tri");
  addTone(b, 0.42, 0.70, 523.25, 523.25, 0.16, "sine");
  writeWav("level-up.wav", b);
}

// 7. Warning / Refusal low glitch buzz
{
  const b = makeBuf(0.36);
  addTone(b, 0, 0.15, 180, 125, 0.35, "saw");
  addTone(b, 0.14, 0.20, 150, 95, 0.35, "square");
  writeWav("warning-error.wav", b);
}

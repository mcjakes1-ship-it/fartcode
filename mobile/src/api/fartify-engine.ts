// fartify-engine.ts (backend, Node-friendly)

export interface DetectedNote {
  startTime: number;   // seconds
  endTime: number;     // seconds
  frequency: number;   // Hz
  midi: number;        // MIDI note
}

export interface FartEvent {
  startTime: number;
  duration: number;
  fartIndex: number;
}

// -------- Pitch detection via autocorrelation --------

function detectPitchForFrame(
  frame: Float32Array,
  sampleRate: number,
  minFreq = 80,
  maxFreq = 800
): number | null {
  const size = frame.length;
  // silence check
  let rms = 0;
  for (let i = 0; i < size; i++) rms += frame[i] * frame[i];
  rms = Math.sqrt(rms / size);
  if (rms < 0.01) return null;

  const minLag = Math.floor(sampleRate / maxFreq);
  const maxLag = Math.floor(sampleRate / minFreq);

  let bestLag = -1;
  let bestCorr = 0;

  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0;
    for (let i = 0; i < size - lag; i++) {
      corr += frame[i] * frame[i + lag];
    }
    if (corr > bestCorr) {
      bestCorr = corr;
      bestLag = lag;
    }
  }

  if (bestLag === -1 || bestCorr < 0.001) return null;

  return sampleRate / bestLag;
}

function freqToMidi(freq: number): number {
  return 69 + 12 * Math.log2(freq / 440);
}

// -------- Analyze whole clip into notes --------

export function analyzeToNotes(
  samples: Float32Array,
  sampleRate: number,
  frameMs = 30,
  hopMs = 15
): DetectedNote[] {
  const frameSize = Math.floor((frameMs / 1000) * sampleRate);
  const hopSize = Math.floor((hopMs / 1000) * sampleRate);

  const notes: DetectedNote[] = [];
  let pos = 0;
  let current: DetectedNote | null = null;

  while (pos + frameSize < samples.length) {
    const frame = samples.subarray(pos, pos + frameSize);
    const freq = detectPitchForFrame(frame, sampleRate);
    const startTime = pos / sampleRate;
    const endTime = (pos + hopSize) / sampleRate;

    if (freq) {
      const midi = freqToMidi(freq);

      if (current && Math.abs(midi - current.midi) < 0.75) {
        // extend same note
        current.endTime = endTime;
        current.frequency = (current.frequency + freq) / 2;
        current.midi = (current.midi + midi) / 2;
      } else {
        // new note
        if (current) notes.push(current);
        current = { startTime, endTime, frequency: freq, midi };
      }
    } else {
      if (current) {
        notes.push(current);
        current = null;
      }
    }

    pos += hopSize;
  }

  if (current) notes.push(current);

  // filter super short notes
  return notes.filter((n) => n.endTime - n.startTime > 0.08);
}

// -------- Map notes to scale and fart samples --------

const SCALE_MIDI = [60, 62, 64, 65, 67, 69, 71, 72]; // C major

function snapToScale(midi: number): number {
  let best = midi;
  let bestDist = Infinity;

  for (let oct = -3; oct <= 3; oct++) {
    for (const s of SCALE_MIDI) {
      const candidate = s + oct * 12;
      const dist = Math.abs(candidate - midi);
      if (dist < bestDist) {
        bestDist = dist;
        best = candidate;
      }
    }
  }
  return best;
}

export function notesToFartEvents(
  notes: DetectedNote[],
  fartCount: number
): FartEvent[] {
  const events: FartEvent[] = [];

  const tones = SCALE_MIDI.length;
  const variantsPerTone = Math.max(1, Math.floor(fartCount / tones));

  for (const n of notes) {
    const snapped = snapToScale(n.midi);
    const toneIdx =
      ((Math.round(snapped) - SCALE_MIDI[0]) % tones + tones) % tones;

    const base = toneIdx * variantsPerTone;
    const variant = Math.floor(Math.random() * variantsPerTone);
    const fartIndex = Math.min(base + variant, fartCount - 1);

    events.push({
      startTime: n.startTime,
      duration: n.endTime - n.startTime,
      fartIndex,
    });
  }

  return events;
}

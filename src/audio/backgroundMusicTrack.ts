/**
 * Generates a warm, genuinely musical 24-second seamless stereo WAV audio track in memory
 * (serene cathedral pad + gentle harp/bell arpeggios in D major: Dmaj9 -> Bm7 -> Gmaj7 -> Asus4).
 *
 * Played via a real HTML5 <audio loop> element with Media Session API so iOS and Android
 * keep background music alive when the user switches apps or locks the phone screen.
 */

let cachedSanctuaryWavUrl: string | null = null;

function writeAscii(view: DataView, offset: number, str: string): void {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

export function getSanctuaryLoopWavUrl(): string {
  if (cachedSanctuaryWavUrl) return cachedSanctuaryWavUrl;

  const sampleRate = 22050; // Lightweight (~2 MB), warm mellow high-end ideal for contemplative pad
  const durationSec = 24;
  const numSamples = sampleRate * durationSec;
  const numChannels = 2;

  // 4 chords x 6 seconds each = 24 seconds exact loop
  const chords: Array<{ bass: number; pad: number[]; arp: number[] }> = [
    // Dmaj9
    { bass: 73.42, pad: [146.83, 220.0, 277.18, 329.63], arp: [587.33, 659.25, 739.99, 880.0] },
    // Bm7
    { bass: 61.74, pad: [123.47, 185.0, 220.0, 293.66], arp: [493.88, 587.33, 739.99, 880.0] },
    // Gmaj7
    { bass: 98.0, pad: [196.0, 246.94, 293.66, 369.99], arp: [587.33, 739.99, 783.99, 987.77] },
    // Asus4 -> A
    { bass: 110.0, pad: [164.81, 220.0, 293.66, 329.63], arp: [587.33, 659.25, 880.0, 1174.66] },
  ];

  const left = new Float32Array(numSamples);
  const right = new Float32Array(numSamples);

  const chordDur = 6.0;
  const twoPi = Math.PI * 2;

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const chordIdx = Math.floor(t / chordDur) % chords.length;
    const localT = t - chordIdx * chordDur;
    const chord = chords[chordIdx];

    // Smooth crossfade envelope at chord boundaries so transitions glide like a real choir/organ
    const fadeIn = Math.min(1, localT / 1.4);
    const fadeOut = Math.min(1, (chordDur - localT) / 1.4);
    const chordEnv = Math.sin(Math.min(fadeIn, fadeOut) * (Math.PI / 2));

    let sampleL = 0;
    let sampleR = 0;

    // Warm deep bass foundation
    const bassTone = Math.sin(twoPi * chord.bass * t) * 0.22;
    sampleL += bassTone * chordEnv;
    sampleR += bassTone * chordEnv;

    // Lush detuned stereo cathedral strings pad
    for (let n = 0; n < chord.pad.length; n++) {
      const freq = chord.pad[n];
      const shimmerL = Math.sin(twoPi * (freq * 1.0018) * t + n * 0.7);
      const shimmerR = Math.sin(twoPi * (freq * 0.9982) * t + n * 1.3);
      const harmonic = Math.sin(twoPi * freq * 2 * t) * 0.14;
      sampleL += (shimmerL + harmonic) * 0.1 * chordEnv;
      sampleR += (shimmerR + harmonic) * 0.1 * chordEnv;
    }

    // Gentle contemplative harp-like arpeggio note every 1.5 seconds (4 per chord)
    const arpStep = Math.floor(localT / 1.5);
    const arpLocalT = localT - arpStep * 1.5;
    if (arpStep < chord.arp.length) {
      const arpFreq = chord.arp[arpStep];
      const attack = Math.min(1, arpLocalT / 0.045);
      const decay = Math.exp(-arpLocalT * 1.65);
      const env = attack * decay * 0.11;
      const note =
        Math.sin(twoPi * arpFreq * t) + Math.sin(twoPi * arpFreq * 2 * t) * 0.22;
      // Subtle stereo pan per arpeggio step
      const pan = arpStep % 2 === 0 ? 0.65 : 0.35;
      sampleL += note * env * pan;
      sampleR += note * env * (1 - pan);
    }

    // Soft seamless loop boundary crossfade over first/last 0.4s
    const loopEdge = Math.min(t / 0.4, (durationSec - t) / 0.4, 1);
    const edgeGain = loopEdge < 1 ? 0.5 - 0.5 * Math.cos(loopEdge * Math.PI) : 1;

    left[i] = Math.max(-0.92, Math.min(0.92, sampleL * edgeGain));
    right[i] = Math.max(-0.92, Math.min(0.92, sampleR * edgeGain));
  }

  // Encode 16-bit PCM stereo WAV
  const bytesPerSample = 2;
  const dataSize = numSamples * numChannels * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true); // bits per sample
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    view.setInt16(offset, Math.round(left[i] * 32767), true);
    offset += 2;
    view.setInt16(offset, Math.round(right[i] * 32767), true);
    offset += 2;
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  cachedSanctuaryWavUrl = URL.createObjectURL(blob);
  return cachedSanctuaryWavUrl;
}

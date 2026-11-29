// Two building blocks for every sound in the game: a shaped tone and a filtered noise burst.

export function tone(ctx, out, { freq, to = freq, type = 'sine', gain = 0.2, attack = 0.005, decay = 0.2, delay = 0 }) {
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + attack + decay);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  osc.connect(amp).connect(out);
  osc.start(t);
  osc.stop(t + attack + decay + 0.05);
}

let noiseBuffer = null;

export function noise(ctx, out, { freq = 1000, to = freq, q = 0.8, type = 'bandpass', gain = 0.25, attack = 0.002, decay = 0.2, delay = 0 }) {
  if (!noiseBuffer || noiseBuffer.sampleRate !== ctx.sampleRate) {
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let seed = 1;
    for (let i = 0; i < data.length; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = (seed / 2147483647) * 2 - 1;
    }
  }
  const t = ctx.currentTime + delay;
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(freq, t);
  filter.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + attack + decay);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  source.connect(filter).connect(amp).connect(out);
  source.start(t, (t * 7.31) % 1.5);
  source.stop(t + attack + decay + 0.05);
}

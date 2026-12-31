// Renders every song without playing it, and checks that it is in time, in key and not too loud. node tests/music.mjs [folder for wav files, or -] [group, like 1/3]
import assert from 'node:assert/strict'; import fs from 'node:fs';
import { boot } from './boot.mjs';
import { SONGS } from '../src/songs.ts';
const dir = process.argv[2] === '-' ? undefined : process.argv[2], [part, of] = (process.argv[3] ?? '1/1').split('/').map(Number);
const { p, errs, end } = await boot(640, 320);
let bad = 0;
for (const [name, q] of Object.entries(SONGS).filter((_, i) => i % of === part - 1)) {
  assert(q.bpm <= 142, `${name} is too fast to parry`);
  let strong = 0, inside = 0;
  for (const part of q.parts) {
    for (const d of [...part.drums, part.bass, ...(part.arp ? [part.arp] : [])]) assert.equal(d.length, 16, `${name}: a pattern is not one bar long: ${d}`);
    for (const [s, m] of part.lead ?? []) { assert(s < 64); if (s % 8 === 0) { strong++; if (q.chords[Math.floor(s / 16) % q.chords.length].some((c) => (c - m) % 12 === 0)) inside++; } }
  }
  const bars = q.parts.length * 4;
  const r = await p.evaluate(async ({ name, bars, wav }) => {
    const S = eleventh.app.snd, q = eleventh.tables.songs[name], beat = 60 / q.bpm, len = bars * 4 * beat + 1.5, rate = 32000;
    const ctx = new OfflineAudioContext(1, Math.ceil(len * rate), rate), o = Object.create(Object.getPrototypeOf(S));
    Object.assign(o, S, { ctx, mode: name, intensity: q.calm || q.bpm < 100 && !['market', 'lecture'].includes(name) ? 0 : 2, thin: false, hush: 0, origin: 0, clock: { now: () => 1, paused: false } });
    const g = ctx.createGain(); g.gain.value = 0.48; const l = ctx.createDynamicsCompressor(); l.threshold.value = -10; l.ratio.value = 8; l.attack.value = 0.002; g.connect(l).connect(ctx.destination); o.song = g;
    o.hiss = ctx.createBuffer(1, rate, rate); const h = o.hiss.getChannelData(0); for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
    for (let s = 0; s < bars * 16; s++) o.note(s, 0.05 + s * beat / 4, beat / 4);
    const d = (await ctx.startRendering()).getChannelData(0);
    let peak = 0, sum = 0; for (const x of d) { peak = Math.max(peak, Math.abs(x)); sum += x * x; }
    let b64 = ''; if (wav) { const u = new Int16Array(d.length); for (let i = 0; i < d.length; i++) u[i] = Math.max(-1, Math.min(1, d[i])) * 32000; const by = new Uint8Array(u.buffer); for (let i = 0; i < by.length; i += 32768) b64 += String.fromCharCode(...by.subarray(i, i + 32768)); b64 = btoa(b64); }
    return { peak, rms: Math.sqrt(sum / d.length), len, rate, b64 };
  }, { name, bars, wav: !!dir });
  if (dir) { const pcm = Buffer.from(r.b64, 'base64'), hd = Buffer.alloc(44); hd.write('RIFF', 0); hd.writeUInt32LE(36 + pcm.length, 4); hd.write('WAVEfmt ', 8); hd.writeUInt32LE(16, 16); hd.writeUInt16LE(1, 20); hd.writeUInt16LE(1, 22); hd.writeUInt32LE(r.rate, 24); hd.writeUInt32LE(r.rate * 2, 28); hd.writeUInt16LE(2, 32); hd.writeUInt16LE(16, 34); hd.write('data', 36); hd.writeUInt32LE(pcm.length, 40); fs.writeFileSync(`${dir}/song-${name}.wav`, Buffer.concat([hd, pcm])); }
  const key = strong ? Math.round((inside / strong) * 100) : 100, ok = r.peak < 0.999 && r.rms > 0.015 && r.rms < 0.3 && key >= 70; if (!ok) bad++;
  console.log(name.padEnd(10), `${q.bpm} bpm`.padEnd(8), `${r.len.toFixed(0)} s`.padEnd(6), `peak ${r.peak.toFixed(2)}`, `loudness ${r.rms.toFixed(3)}`, `tune on the chord ${key}%`, ok ? '' : '  <<');
}
assert.equal(errs.length, 0, errs[0]); assert.equal(bad, 0, `${bad} songs need work`); console.log('music ok'); await end();

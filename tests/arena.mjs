// The three arena fights still work, played with the game's own timing.
import { boot } from './boot.mjs';
const n = +process.argv[2]; const { p, errs, end } = await boot(667, 375);
const r = await p.evaluate(async (n) => {
  const g = game; g.dev.draw = false; const view = document.getElementById('view');
  document.querySelector('.fight.arena')?.click(); document.querySelectorAll('.fight:not(.shop-open):not(.over-time)')[n].click();
  const t0 = performance.now();
  while (performance.now() - t0 < 230000) {
    await new Promise((r) => setTimeout(r, 25)); const f = g.fight; if (!f) continue; f.auto = () => 'perfect';
    if (document.querySelector('.box .stats')) break;
    if (document.querySelector('.talk:not(.hide)')) view.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })), f.skip?.();
    if (f.guardFor && f.sched) for (const x of f.sched) if (!x.sent && x.t - f.t < (x.k === 'wave' || x.k === 'grab' ? 0.2 : 0.09)) { x.sent = 1; f.guardFor(x.k === 'wave' || x.k === 'grab' ? 'dodge' : 'parry', f.t); }
    const a = [...document.querySelectorAll('.act')]; if (a.length) (a.find((e) => e.classList.contains('skill') && !e.classList.contains('off')) ?? (Math.random() < 0.5 && !a[1].classList.contains('off') ? a[1] : a[0])).click();
  }
  return [document.querySelector('.box')?.innerText.replace(/\n+/g, ' | '), eleventh.app.stage.yardSet.visible];
}, n);
console.log(n, JSON.stringify(r), errs); await end();

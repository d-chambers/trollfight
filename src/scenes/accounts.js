// Noon: what towns paid and what squads cost.
import { rect } from '../ui/paint.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { playSfx } from '../audio/index.js';
import { C } from '../ui/theme.js';

/** @param {{income: number, upkeep: number, paid: number, after: number}} noon `paid` may be less than `upkeep` when the money ran out */
export function accountsScene(app, noon) {
  const { clock } = app.ask;
  const { day } = clock();
  const done = () => app.scenes.pop();
  const { paid } = noon;
  const lines = [
    ['Carried over', noon.after - noon.income + paid, C.text],
    ['The towns paid', noon.income, C.good],
    ['The squads were paid', -paid, C.bad],
    ['In the chest at noon', noon.after, C.gold],
  ];
  return createScene(app, {
    name: 'accounts',
    enter: () => playSfx(SFX.coin),
    back: done,
    late(event) {
      if (event.type === 'up' || (event.type === 'keydown' && ['Space', 'Enter'].includes(event.code) && !event.repeat)) done();
    },
    build(ui) {
      const box = ui.window(160, 72, 314, 214, { title: `Accounts at noon, day ${day}` });
      lines.forEach(([label, amount, color], i) => {
        const y = box.y + 6 + i * 34 + (i === 3 ? 6 : 0);
        if (i === 3) ui.rule(box.x, y - 4, box.w);
        ui.text(label, box.x + 6, y, { color: C.label });
        ui.text(`${i === 1 ? '+' : ''}${amount.toLocaleString('en')}`, box.x + 6, y + 15, { w: box.w - 14, align: 'right', color });
      });
      if (paid < noon.upkeep) ui.paint((ctx) => rect(ctx, box.x, box.y + 141, 3, 32, C.hpLow));
      ui.button({ id: 'continue', x: 357, y: 260, w: 106, h: 19, label: 'Go on', style: 'primary', onClick: done });
      ui.toggle({ id: 'accounts', x: box.x + 4, y: 261, w: 180, value: app.settings.accounts, label: 'Show this every noon', onChange(value) { app.settings.accounts = value; app.storage.saveSettings(app.settings); } });
    },
  });
}

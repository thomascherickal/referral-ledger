import { h, field, select } from '../core/dom.js';

export function settingsScreen(ctx) {
  const start = select(ctx.store.data.settings.weekStart, [[1, 'Monday'], [0, 'Sunday']], {
    onchange: (e) => ctx.store.update((d) => { d.settings.weekStart = Number(e.target.value); }),
  });
  return [
    h('h1', null, 'Settings'),
    h('section', { class: 'card' }, field('Weeks start on', start)),
    h('p', null, h('a', { href: '#/data' }, 'Export, import or delete your data')),
  ];
}

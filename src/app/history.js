import { h, select } from '../core/dom.js';
import { today, claim } from './state.js';

export const LABELS = { warm: 'Warm message', ask: 'Ask', reply: 'Reply', thanks: 'Thanks', followup: 'Follow-up', update: 'Update' };
const STATUS = ['Waiting', 'Yes', 'No', 'Not now'];

export function history(ctx, events) {
  const setStatus = async (id, status) => {
    await ctx.store.update((d) => {
      const ask = d.events.find((e) => e.id === id);
      Object.assign(ask, { status, updatedAt: ctx.now(), sample: false });
      ask.history.push({ status, date: today(ctx) });
      claim(d, ask.personId);
    });
    ctx.rerender();
    ctx.announce(`Status set to ${status}.`);
  };
  if (!events.length) return h('p', null, 'Nothing logged yet.');
  return h('ul', { class: 'list' }, [...events].sort((a, b) => b.date.localeCompare(a.date)).map((e) => h('li', { class: 'card' },
    h('p', null, h('strong', null, `${LABELS[e.type]}, ${e.date}`), e.type === 'ask' && ` for ${[e.role, e.company].filter(Boolean).join(' at ')}`),
    e.note && h('p', null, e.note),
    /^https?:\/\//.test(e.link) && h('a', { href: e.link, rel: 'noreferrer', target: '_blank' }, 'Open link'),
    e.type === 'ask' && h('label', { class: 'status' }, 'Status ', select(e.status, STATUS, { onchange: (ev) => setStatus(e.id, ev.target.value) })),
    e.history.length > 0 && h('p', { class: 'hint' }, e.history.map((s) => `${s.status} on ${s.date}`).join(', ')))));
}

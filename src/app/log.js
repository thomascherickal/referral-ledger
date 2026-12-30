import { h, fill, button, field, select } from '../core/dom.js';
import { guard, crowded } from '../rules/ledger.js';
import { today, newEvent, claim } from './state.js';

const TYPES = [['warm', 'Warm message'], ['ask', 'Ask'], ['reply', 'Reply'], ['thanks', 'Thanks'], ['followup', 'Follow-up'], ['update', 'Update']];

export function logScreen(ctx, [personId, wanted = 'warm']) {
  const { people, events } = ctx.store.data;
  const person = people.find((p) => p.id === personId);
  if (!person) return [h('h1', null, 'No such person'), h('a', { href: '#/people' }, 'Back to People')];
  const type = select(wanted, TYPES);
  const date = h('input', { type: 'date', value: today(ctx) });
  const note = h('input', { maxlength: 300 });
  const link = h('input', { type: 'url', maxlength: 500 });
  const company = h('input', { maxlength: 100, value: person.company });
  const role = h('input', { maxlength: 100 });
  const askFields = h('div', { class: 'grid' }, field('Company', company), field('Role', role));
  const warning = h('div', { class: 'stack', 'aria-live': 'assertive' });
  const show = () => {
    askFields.hidden = type.value !== 'ask';
    fill(warning);
  };
  type.addEventListener('change', show);
  date.addEventListener('change', show);
  const store = async () => {
    const ask = type.value === 'ask';
    await ctx.store.update((d) => {
      claim(d, personId);
      d.events.push(newEvent(ctx, {
      personId, type: type.value, date: date.value || today(ctx), note: note.value.trim(), link: link.value.trim(),
      ...(ask ? { company: company.value.trim(), role: role.value.trim() } : {}),
      }));
    });
    if (ask && crowded(events, company.value, personId, date.value)) ctx.toast('Three or more people asked about this company in 30 days.');
    else ctx.toast('Logged.');
    ctx.go(`person/${personId}`);
  };
  const save = (event) => {
    event.preventDefault();
    const found = type.value === 'ask' && guard(events, personId, date.value || today(ctx));
    if (!found) return store();
    const { last, days, free } = found;
    return fill(warning, h('div', { class: 'note warn', role: 'alert' },
      h('p', null, `You asked ${person.name} on ${last.date}${last.company ? ` about ${last.company}` : ''}, ${Math.abs(days)} days apart. The first free date is ${free}.`),
      h('div', { class: 'row' }, button(`Use ${free}`, () => { date.value = free; show(); }, 'primary'), button('Ask anyway', store))));
  };
  show();
  return [
    h('h1', null, `Log for ${person.name}`),
    type.value === 'warm' && h('p', { class: 'lead' }, 'Lead with proof or kindness, and ask for nothing.'),
    h('form', { class: 'card', onsubmit: save },
      field('What happened', type), field('Date', date, 'A future date plans it.'), askFields, field('Short note', note), field('Link (optional)', link),
      h('button', { type: 'submit', class: 'btn primary' }, 'Save'), warning),
  ];
}

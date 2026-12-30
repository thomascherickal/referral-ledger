import { h } from '../core/dom.js';
import { emptyState } from '../ui/empty.js';
import { lastContact, TARGETS } from '../rules/ledger.js';
import { newPerson } from './state.js';
import { personFields } from './person-fields.js';

export function peopleScreen(ctx) {
  const { people, events } = ctx.store.data;
  const form = personFields(newPerson(ctx, {}));
  const add = async (event) => {
    event.preventDefault();
    const fields = form.read();
    if (!fields.name) return ctx.toast('Add a name first.');
    await ctx.store.update((d) => d.people.push(newPerson(ctx, fields)));
    return ctx.rerender();
  };
  return [
    h('h1', null, 'People'),
    h('p', { class: 'lead' }, people.length > TARGETS.people ? `${people.length} people, past your first ${TARGETS.people}.` : `${people.length} of your first ${TARGETS.people} people.`),
    h('progress', { max: TARGETS.people, value: Math.min(people.length, TARGETS.people), 'aria-label': 'People towards twenty' }),
    people.length
      ? h('ul', { class: 'people' }, [...people].sort((a, b) => a.name.localeCompare(b.name)).map((p) => h('li', { class: 'card' },
        h('a', { href: `#/person/${p.id}` }, p.name),
        h('p', null, [p.role, p.company].filter(Boolean).join(', ')),
        h('p', { class: 'hint' }, `${p.warmth}, ${p.how}. ${lastContact(events, p.id) || 'Never contacted'}.`))))
      : emptyState(ctx, 'No people yet', 'Add someone below, or look around with sample data.', 'Add a person',
        () => ctx.win.document.querySelector('form input').focus()),
    h('form', { class: 'card', onsubmit: add }, h('h2', null, 'Add a person'), form.nodes,
      h('button', { type: 'submit', class: 'btn primary' }, 'Add person')),
  ];
}

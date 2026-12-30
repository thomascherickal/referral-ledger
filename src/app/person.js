import { h, button } from '../core/dom.js';
import { choose } from '../ui/dialog.js';
import { personFields } from './person-fields.js';
import { history } from './history.js';
import { starterView } from './starter-view.js';
import { removePerson } from './state.js';

export function personScreen(ctx, [id]) {
  const { people, events } = ctx.store.data;
  const person = people.find((p) => p.id === id);
  if (!person) return [h('h1', null, 'No such person'), h('a', { href: '#/people' }, 'Back to People')];
  const mine = events.filter((e) => e.personId === id);
  const form = personFields(person);
  const save = async (event) => {
    event.preventDefault();
    const fields = form.read();
    if (!fields.name) return ctx.toast('Add a name first.');
    await ctx.store.update((d) => Object.assign(d.people.find((p) => p.id === id), fields, { updatedAt: ctx.now(), sample: false }));
    return ctx.toast('Saved.');
  };
  const confirm = () => choose('Delete this person?', h('p', null, `${person.name}, their history and their reminders will be removed.`),
    (close) => [button('Delete this person', async () => {
      close();
      await removePerson(ctx, id);
      ctx.go('people');
    }, 'danger')]);
  return [
    h('h1', null, person.name),
    h('p', { class: 'row' }, h('a', { class: 'btn primary', href: `#/log/${id}/warm` }, 'Log warm message'),
      h('a', { class: 'btn', href: `#/log/${id}/ask` }, 'Log or plan an ask'),
      h('a', { class: 'btn', href: `#/log/${id}/reply` }, 'Log reply'),
      h('a', { class: 'btn', href: `#/log/${id}/thanks` }, 'Log thanks')),
    h('h2', null, 'History'), history(ctx, mine),
    starterView(ctx, person, mine.filter((e) => e.type === 'ask').at(-1)),
    h('form', { class: 'card', onsubmit: save }, h('h2', null, 'Details'), form.nodes,
      h('button', { type: 'submit', class: 'btn primary' }, 'Save details')),
    button('Delete this person', confirm, 'danger'),
  ];
}

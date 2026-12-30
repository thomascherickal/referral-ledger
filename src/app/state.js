import { newId } from '../core/files.js';
import { dayOf } from '../rules/dates.js';

export const today = (ctx) => dayOf(ctx.now());

export const newPerson = (ctx, fields) => ({
  id: newId(), name: '', how: 'colleague', company: '', role: '', contact: '', introduces: '', talked: '', notes: '',
  warmth: 'Friendly', noSuggest: false, updatedAt: ctx.now(), ...fields,
});

export const newEvent = (ctx, fields) => ({
  id: newId(), note: '', link: '', company: '', role: '', history: [], updatedAt: ctx.now(),
  ...(fields.type === 'ask' ? { status: 'Waiting' } : {}), ...fields,
});

export const nameOf = (ctx, id) => ctx.store.data.people.find((p) => p.id === id).name;

/** Removes a person and everything about them. Undo holds it in memory for ten seconds only. */
export async function removePerson(ctx, id) {
  let person;
  let events;
  await ctx.store.update((d) => {
    person = d.people.find((p) => p.id === id);
    events = d.events.filter((e) => e.personId === id);
    d.people = d.people.filter((p) => p.id !== id);
    d.events = d.events.filter((e) => e.personId !== id);
  });
  ctx.toast('Person deleted.', async () => {
    await ctx.store.update((d) => {
      d.people.push(person);
      d.events.push(...events);
    });
    ctx.rerender();
  });
}

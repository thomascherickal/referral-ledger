import { h, field, select } from '../core/dom.js';

const TEXT = [['name', 'Name'], ['company', 'Company'], ['role', 'Role'], ['contact', 'How they prefer to be contacted'],
  ['introduces', 'Companies they could introduce me to'], ['talked', 'What we last talked about']];
const HOW = ['colleague', 'classmate', 'client', 'community', 'friend', 'other'];
const WARMTH = ['Close', 'Friendly', 'Distant'];

/** Builds the inputs for a person and a function that reads them back. */
export function personFields(person) {
  const inputs = Object.fromEntries(TEXT.map(([key]) => [key, h('input', { maxlength: 200, value: person[key] })]));
  const how = select(person.how, HOW);
  const warmth = select(person.warmth, WARMTH);
  const notes = h('textarea', { rows: 3, value: person.notes });
  const quiet = h('input', { type: 'checkbox', checked: person.noSuggest });
  const nodes = [
    TEXT.map(([key, label]) => field(label, inputs[key])),
    h('div', { class: 'grid' }, field('How we know each other', how), field('Warmth', warmth)),
    field('Notes', notes, 'Write only what you would be happy for them to read.'),
    h('label', { class: 'check' }, quiet, ' Do not suggest'),
  ];
  const read = () => ({
    ...Object.fromEntries(TEXT.map(([key]) => [key, inputs[key].value.trim()])),
    how: how.value, warmth: warmth.value, notes: notes.value.trim(), noSuggest: quiet.checked,
  });
  return { nodes, read };
}

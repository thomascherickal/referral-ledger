import { addDays, dayOf } from '../rules/dates.js';
import { PEOPLE } from './sample-people.js';
import { EVENTS } from './sample-events.js';

export function sample(now) {
  const today = dayOf(now);
  const tag = { updatedAt: now, sample: true };
  const person = (id, name, how, warmth, company, role, contact = 'email', introduces = '', talked = '') =>
    ({ id, name, how, warmth, company, role, contact, introduces, talked, notes: '', noSuggest: false, ...tag });
  const event = (id, personId, type, back, extra = {}) =>
    ({ id, personId, type, date: addDays(today, -back), note: '', link: '', company: '', role: '', history: [], ...extra, ...tag });
  const more = EVENTS.map(([key, type, back, note, ask], i) => {
    const extra = { note };
    if (ask) {
      const [company, role, status, decided] = ask;
      Object.assign(extra, { company, role, status, history: status === 'Waiting' ? [] : [{ status, date: addDays(today, -decided) }] });
    }
    return event(`sample-e${i + 5}`, `sample-${key}`, type, back, extra);
  });
  return {
    people: [
      person('sample-priya', 'Priya Nair', 'colleague', 'Close', 'Example Labs', 'Engineering lead'),
      person('sample-sam', 'Sam Okafor', 'classmate', 'Friendly', 'Acme Data', 'Analyst'),
      person('sample-lee', 'Lee Park', 'community', 'Close', 'Northwind', 'Developer advocate'),
      person('sample-ana', 'Ana Silva', 'client', 'Distant', 'Contoso', 'Product manager'),
      ...PEOPLE.map(([key, ...fields]) => person(`sample-${key}`, ...fields)),
    ],
    events: [
      event('sample-e1', 'sample-priya', 'ask', 4, { company: 'Example Labs', role: 'Platform engineer', status: 'Waiting' }),
      event('sample-e2', 'sample-sam', 'ask', 2, { company: 'Acme Data', role: 'Data engineer', status: 'Yes', history: [{ status: 'Yes', date: today }] }),
      event('sample-e3', 'sample-sam', 'warm', 1),
      event('sample-e4', 'sample-ana', 'warm', 45),
      ...more,
    ],
  };
}

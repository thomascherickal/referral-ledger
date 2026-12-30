import { h, button } from '../core/dom.js';
import { download, dateStamp } from '../core/files.js';
import { reminders, lastContact } from '../rules/ledger.js';
import { ics, csv, reminderText } from '../rules/files.js';
import { today, nameOf } from './state.js';

export function remindersScreen(ctx) {
  const { people, events } = ctx.store.data;
  const list = reminders(events, today(ctx));
  const stamp = () => new Date(ctx.now()).toISOString().replace(/[-:]|\.\d+/g, '');
  const calendar = (items) => download('referral-reminders.ics', ics(items, people, stamp()), 'text/calendar');
  const notes = h('input', { type: 'checkbox', checked: true });
  const sheet = () => download(`referral-ledger-${dateStamp(ctx.now())}.csv`,
    csv(people, (id) => lastContact(events, id), !notes.checked), 'text/csv');
  return [
    h('h1', null, 'Reminders and files'),
    h('p', { class: 'lead' }, 'The app cannot alert you while it is closed. Add reminders to your calendar to be told.'),
    h('section', { class: 'card' }, h('h2', null, 'Coming up'),
      list.length
        ? [h('ul', { class: 'list' }, list.map((r) => h('li', { class: 'row' },
          h('span', null, `${r.date}: ${reminderText(r, nameOf(ctx, r.personId))}`), button('Calendar file', () => calendar([r]))))),
        button('Download all as .ics', () => calendar(list), 'primary')]
        : h('p', null, 'Nothing is waiting.')),
    h('section', { class: 'card' }, h('h2', null, 'Spreadsheet'),
      h('label', { class: 'check' }, notes, ' Without notes'),
      button('Download CSV', sheet)),
  ];
}

import { h } from '../core/dom.js';
import { emptyState } from '../ui/empty.js';
import { weekCounts, due, suggestions, followUps, TARGETS } from '../rules/ledger.js';
import { reminderText } from '../rules/files.js';
import { today, nameOf } from './state.js';

const meter = (label, value, max) => h('li', { class: value >= max ? 'full' : '' },
  h('strong', null, `${value} of ${max}`), h('span', null, label), h('progress', { max, value: Math.min(value, max), 'aria-label': label }));

export function weekScreen(ctx) {
  const { people, events, settings } = ctx.store.data;
  if (!people.length) {
    return [h('h1', null, 'This Week'), emptyState(ctx, 'Start with twenty people who know your work',
      'Add them one at a time. You will always know who to write to next.', 'Add a person', () => ctx.go('people'))];
  }
  const day = today(ctx);
  const counts = weekCounts(events, day, settings.weekStart);
  const owed = due(events, day);
  const thanks = owed.filter((r) => r.kind === 'thanks');
  const rest = owed.filter((r) => r.kind !== 'thanks');
  const stopped = events.filter((e) => e.type === 'ask' && followUps(events, e, day).stopped);
  const item = (r) => h('li', { class: `card due ${r.kind}` },
    h('a', { href: `#/person/${r.personId}` }, reminderText(r, nameOf(ctx, r.personId))),
    h('a', { class: 'btn', href: `#/log/${r.personId}/${r.kind}` }, r.kind === 'followup' ? `Log follow-up ${r.number}` : `Log ${r.kind === 'update' ? 'update' : 'thanks'}`),
    r.kind === 'followup' && h('p', { class: 'hint' }, 'Add one new thing, such as a relevant link.'));
  return [
    h('h1', null, 'This Week'),
    thanks.length > 0 && h('section', null, h('h2', null, 'Thanks owed'), h('ul', { class: 'list' }, thanks.map(item))),
    h('ul', { class: 'meters' }, meter('warm messages', counts.warm, TARGETS.warm), meter('asks', counts.ask, TARGETS.ask)),
    counts.done && h('p', { class: 'note good' }, 'That is the week done.'),
    h('section', null, h('h2', null, 'Follow-ups and updates'),
      rest.length ? h('ul', { class: 'list' }, rest.map(item)) : h('p', null, 'Nothing is due.'),
      stopped.map((a) => h('p', { class: 'note' }, `${nameOf(ctx, a.personId)}: Stop here. You can always reopen this later.`))),
    h('section', null, h('h2', null, 'Who to write to next'),
      h('ul', { class: 'list' }, suggestions(people, events, day).map(({ person, last }) => h('li', { class: 'card' },
        h('a', { href: `#/person/${person.id}` }, person.name),
        h('p', null, `${person.warmth}. ${last ? `Last contact ${last}.` : 'Never contacted.'}`),
        h('a', { class: 'btn primary', href: `#/log/${person.id}/warm` }, 'Log a warm message'))))),
  ];
}

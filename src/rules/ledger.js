import { addDays, daysBetween, weekOf } from './dates.js';

export const GUARD_DAYS = 7;
export const FOLLOW_UP_DAYS = [3, 7, 14];
export const UPDATE_AFTER = 14;
export const TARGETS = { warm: 5, ask: 2, people: 20 };
const RANK = { Close: 0, Friendly: 1, Distant: 2 };

const of = (events, personId, type) => events.filter((e) => e.personId === personId && (!type || e.type === type));

/** Only Asks are guarded. Returns null when the date is clear. */
export function guard(events, personId, date) {
  const close = of(events, personId, 'ask').filter((a) => Math.abs(daysBetween(a.date, date)) < GUARD_DAYS);
  if (!close.length) return null;
  const last = close.reduce((a, b) => (b.date > a.date ? b : a));
  return { last, days: daysBetween(last.date, date), free: addDays(last.date, GUARD_DAYS) };
}

/** True when this would be the third or later person asked about one company in 30 days. */
export function crowded(events, company, personId, date) {
  const name = company.trim().toLowerCase();
  if (!name) return false;
  const people = new Set(events.filter((e) => e.type === 'ask' && e.company.trim().toLowerCase() === name
    && Math.abs(daysBetween(e.date, date)) < 30).map((e) => e.personId));
  people.add(personId);
  return people.size >= 3;
}

export const replied = (events, ask) => ask.status !== 'Waiting' || of(events, ask.personId, 'reply').some((r) => r.date >= ask.date);

/** An ask with no answer: the follow-ups still to send, or `stopped` after day 14. */
export function followUps(events, ask, today) {
  if (replied(events, ask)) return { pending: [], stopped: false };
  const sent = of(events, ask.personId, 'followup').filter((f) => f.date >= ask.date).length;
  const stopped = sent >= FOLLOW_UP_DAYS.length || daysBetween(ask.date, today) > FOLLOW_UP_DAYS.at(-1);
  const pending = stopped ? [] : FOLLOW_UP_DAYS.slice(sent).map((n, i) => ({ date: addDays(ask.date, n), number: sent + i + 1 }));
  return { pending, stopped };
}

export const openAsk = (events, ask, today) => !replied(events, ask) && !followUps(events, ask, today).stopped;

/** Every reminder still owed, soonest first. */
export function reminders(events, today) {
  const out = [];
  for (const ask of events.filter((e) => e.type === 'ask')) {
    const base = { personId: ask.personId, askId: ask.id };
    for (const f of followUps(events, ask, today).pending) out.push({ ...base, kind: 'followup', date: f.date, number: f.number });
    const yes = ask.status === 'Yes' && ask.history.findLast((s) => s.status === 'Yes');
    if (!yes) continue;
    const since = (type) => of(events, ask.personId, type).some((e) => e.date >= yes.date);
    if (!since('thanks')) out.push({ ...base, kind: 'thanks', date: yes.date });
    if (!since('update')) out.push({ ...base, kind: 'update', date: addDays(yes.date, UPDATE_AFTER) });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

/** What is due today. Only the next follow-up of each ask, never a pile. */
export function due(events, today) {
  const seen = new Set();
  return reminders(events, today).filter((r) => {
    if (r.date > today) return false;
    const key = `${r.askId}:${r.kind}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function weekCounts(events, today, start) {
  const from = weekOf(today, start);
  const inWeek = (type) => events.filter((e) => e.type === type && e.date >= from && e.date < addDays(from, 7)).length;
  const warm = inWeek('warm');
  const ask = inWeek('ask');
  return { warm, ask, done: warm >= TARGETS.warm && ask >= TARGETS.ask };
}

export const lastContact = (events, personId) => of(events, personId).map((e) => e.date).sort().at(-1) ?? '';

/** Up to three people, warmest first, then longest silence. */
export function suggestions(people, events, today) {
  return people
    .filter((p) => !p.noSuggest && !of(events, p.id, 'ask').some((a) => openAsk(events, a, today)))
    .map((person) => ({ person, last: lastContact(events, person.id) }))
    .filter(({ last }) => !last || daysBetween(last, today) >= 30)
    .sort((a, b) => RANK[a.person.warmth] - RANK[b.person.warmth] || a.last.localeCompare(b.last))
    .slice(0, 3);
}

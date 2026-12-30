import { describe, it, expect } from 'vitest';
import { guard, followUps, reminders, weekCounts, TARGETS } from '../../src/rules/ledger.js';

const ev = (type, date, extra = {}) => ({ id: `${type}${date}`, personId: 'p', type, date, status: type === 'ask' ? 'Waiting' : undefined, history: [], company: '', ...extra });
const ask = ev('ask', '2027-01-04');
const dates = (events, today) => followUps(events, events[0], today).pending.map((f) => f.date);

describe('the worked examples', () => {
  it('guards 8 January, frees 11 January', () => {
    expect(guard([ask], 'p', '2027-01-08')).toMatchObject({ days: 4, free: '2027-01-11' });
    expect(guard([ask], 'p', '2027-01-11')).toBeNull();
  });
  it('follows up on 7, 11 and 18 January, then stops', () => {
    expect(dates([ask], '2027-01-04')).toEqual(['2027-01-07', '2027-01-11', '2027-01-18']);
    expect(followUps([ask], ask, '2027-01-19')).toEqual({ pending: [], stopped: true });
  });
  it('a reply on 8 January removes the 11th and 18th', () => {
    expect(reminders([ask, ev('reply', '2027-01-08')], '2027-01-08')).toEqual([]);
  });
  it('a Yes on 8 January makes thanks due that day and an update on the 22nd', () => {
    const yes = ev('ask', '2027-01-04', { status: 'Yes', history: [{ status: 'Yes', date: '2027-01-08' }] });
    expect(reminders([yes], '2027-01-08').map((r) => [r.kind, r.date])).toEqual([['thanks', '2027-01-08'], ['update', '2027-01-22']]);
  });
  it('a thanks on 9 January does not move the guard', () => {
    expect(guard([ask, ev('thanks', '2027-01-09')], 'p', '2027-01-10').free).toBe('2027-01-11');
  });
  it('5 warm and 1 ask make 5 of 5 and 1 of 2, then both restart on Monday', () => {
    const events = [ask, ...[5, 6, 7, 8, 10].map((d) => ev('warm', `2027-01-${String(d).padStart(2, '0')}`))];
    expect(weekCounts(events, '2027-01-10', 1)).toEqual({ warm: 5, ask: 1, done: false });
    expect(weekCounts(events, '2027-01-11', 1)).toEqual({ warm: 0, ask: 0, done: false });
    expect(TARGETS).toMatchObject({ warm: 5, ask: 2 });
    expect(weekCounts([...events, ev('ask', '2027-01-06', { personId: 'q' })], '2027-01-10', 1).done).toBe(true);
  });
});

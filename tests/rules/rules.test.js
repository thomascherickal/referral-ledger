import { describe, it, expect } from 'vitest';
import { guard, crowded, followUps, reminders, due, suggestions, lastContact } from '../../src/rules/ledger.js';
import { ics, csv, reminderText } from '../../src/rules/files.js';
import { draft, mailto, STARTERS } from '../../src/rules/starters.js';

const ev = (type, date, extra = {}) => ({ id: `${type}${date}`, personId: 'p', type, date, status: type === 'ask' ? 'Waiting' : undefined, history: [], company: '', ...extra });

describe('guard and company', () => {
  it('counts only asks, from the latest one, either side of the date', () => {
    expect(guard([ev('warm', '2027-01-04')], 'p', '2027-01-05')).toBeNull();
    expect(guard([ev('ask', '2027-01-06'), ev('ask', '2027-01-04')], 'p', '2027-01-08').last.date).toBe('2027-01-06');
    expect(guard([ev('ask', '2027-01-04'), ev('ask', '2027-01-06')], 'p', '2027-01-08').last.date).toBe('2027-01-06');
    expect(guard([ev('ask', '2027-01-08')], 'p', '2027-01-04').free).toBe('2027-01-15');
  });
  it('notes a third person asked about one company in 30 days', () => {
    const asks = ['a', 'b'].map((personId) => ev('ask', '2027-01-01', { personId, company: 'Acme ' }));
    expect(crowded(asks, 'acme', 'c', '2027-01-30')).toBe(true);
    expect(crowded(asks, 'acme', 'c', '2027-01-31')).toBe(false);
    expect(crowded(asks, 'acme', 'a', '2027-01-02')).toBe(false);
    expect(crowded(asks, ' ', 'c', '2027-01-02')).toBe(false);
  });
});

describe('follow-ups and reminders', () => {
  const ask = ev('ask', '2027-01-04');
  it('never suggests a fourth and counts those sent', () => {
    const sent = (n) => ['07', '11', '18'].slice(0, n).map((d) => ev('followup', `2027-01-${d}`));
    expect(followUps([ask, ...sent(1)], ask, '2027-01-08').pending.map((f) => f.number)).toEqual([2, 3]);
    expect(followUps([ask, ...sent(3)], ask, '2027-01-18').stopped).toBe(true);
    expect(followUps([ask], ask, '2027-01-18').stopped).toBe(false);
    expect(followUps([{ ...ask, status: 'No' }], { ...ask, status: 'No' }, '2027-01-05').pending).toEqual([]);
  });
  it('shows one follow-up per ask at a time', () => {
    expect(due([ask], '2027-01-12').map((r) => r.number)).toEqual([1]);
    expect(due([ask], '2027-01-05')).toEqual([]);
  });
  it('clears thanks and update once logged after the yes', () => {
    const yes = ev('ask', '2027-01-04', { status: 'Yes', history: [{ status: 'Yes', date: '2027-01-08' }] });
    expect(reminders([yes, ev('thanks', '2027-01-08'), ev('update', '2027-01-20')], '2027-01-20')).toEqual([]);
    expect(reminders([yes, ev('thanks', '2027-01-07')], '2027-01-20')).toHaveLength(2);
  });
});

describe('who next', () => {
  const p = (id, warmth, extra) => ({ id, warmth, ...extra });
  it('orders by warmth then silence, leaving out open asks, recent and muted', () => {
    const people = [p('recent', 'Close'), p('far', 'Distant'), p('old', 'Close'), p('never', 'Close'), p('open', 'Close'), p('muted', 'Close', { noSuggest: true })];
    const events = [ev('warm', '2027-02-20', { personId: 'recent' }), ev('warm', '2027-01-30', { personId: 'old' }), ev('ask', '2027-02-25', { personId: 'open' })];
    expect(suggestions(people, events, '2027-03-01').map((s) => s.person.id)).toEqual(['never', 'old', 'far']);
    expect(lastContact(events, 'nobody')).toBe('');
  });
});

describe('files and drafts', () => {
  it('writes a calendar without notes, escaped', () => {
    const text = ics([{ personId: 'p', askId: 'a', kind: 'followup', date: '2027-01-07', number: 1 }, { personId: 'p', askId: 'a', kind: 'thanks', date: '2027-01-08' }],
      [{ id: 'p', name: 'A, B; C\\', notes: 'secret' }], '20270101T000000Z');
    expect(text).toContain('DTSTART;VALUE=DATE:20270107\r\nSUMMARY:Follow up with A\\, B\\; C\\\\');
    expect(text).not.toContain('secret');
    expect(reminderText({ kind: 'update' }, 'Sam')).toBe('Tell them how it went: Sam');
  });
  it('writes CSV with or without notes and disarms formulas', () => {
    const people = [{ id: 'p', name: '=cmd', how: 'other', warmth: 'Close', company: 'a"b', role: '+1', contact: '-x', introduces: '@y', talked: 't', notes: 'n' }];
    const plain = csv(people, () => '2027-01-01', false);
    expect(plain).toContain(`"'=cmd","other","Close","a""b","'+1","'-x","'@y","2027-01-01"`);
    expect(plain).not.toContain('notes');
    expect(csv(people, () => '', true)).toContain('"t","n",""');
  });
  it('fills what it knows and leaves brackets', () => {
    const made = draft('Referral request', { name: 'Priya', role: ' ' });
    expect(made.body).toContain('Hi Priya,');
    expect(made.subject).toBe('Referral for [role]');
    expect(mailto({ subject: 'a b', body: '&' })).toBe('mailto:?subject=a%20b&body=%26');
    expect(Object.keys(STARTERS)).toHaveLength(8);
  });
});

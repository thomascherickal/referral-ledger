import { describe, it, expect } from 'vitest';
import { app } from '../../src/app/app.js';
import { clean } from '../../src/core/validate.js';
import { crowded, due, guard } from '../../src/rules/ledger.js';

const data = app.sample(new Date(2027, 0, 15, 10).getTime());
const distinct = (list, key) => new Set(list.map((r) => r[key])).size;

describe('the sample data', () => {
  it('has ten times the original records, valid, marked and unique', () => {
    expect(data.people).toHaveLength(40);
    expect(data.events).toHaveLength(40);
    for (const [name, spec] of Object.entries(app.collections)) {
      expect(distinct(data[name], 'id')).toBe(data[name].length);
      for (const r of data[name]) {
        expect(clean(r, spec)).toEqual(r);
        expect(r).toMatchObject({ sample: true, id: expect.stringMatching(/^sample-/) });
      }
    }
    for (const e of data.events) expect(data.people.some((p) => p.id === e.personId)).toBe(true);
  });
  it('spreads over kinds of people, companies and event types', () => {
    expect(distinct(data.people, 'how')).toBe(6);
    expect(distinct(data.people, 'warmth')).toBe(3);
    expect(distinct(data.people, 'company')).toBeGreaterThanOrEqual(6);
    expect(distinct(data.events, 'type')).toBe(6);
    expect(distinct(data.events, 'date')).toBeGreaterThanOrEqual(20);
  });
  it('asks politely: no crowded company, no second ask within a week, only the original reminders due', () => {
    const asks = data.events.filter((e) => e.type === 'ask');
    for (const a of asks) {
      const others = data.events.filter((e) => e !== a);
      expect(crowded(others, a.company, a.personId, a.date)).toBe(false);
      expect(guard(others, a.personId, a.date)).toBeNull();
    }
    expect(due(data.events, '2027-01-15').map((r) => r.askId)).toEqual(['sample-e1', 'sample-e2']);
  });
});

import { describe, it, expect, afterEach, vi } from 'vitest';
import { start, $, $$, settle } from './helpers.js';

afterEach(() => vi.useRealTimers());

const card = (title) => $$('.sample-card').find((c) => c.querySelector('h4').textContent === title);
const groupOf = (el) => el.closest('.sample-group').querySelector('h3').textContent;

describe('the Sample Data tab', () => {
  it('shows people by how you know them and conversations by kind, then adds them all', async () => {
    const ctx = await start('sample-data');
    expect($$('main h2').map((h) => h.textContent)).toEqual(['People (40)', 'Conversations and asks (40)']);
    expect($$('.sample-card')).toHaveLength(80);
    expect($$('main h3').map((h) => h.textContent)).toContain('Colleague (9)');
    expect($$('main h3').map((h) => h.textContent)).toContain('Warm message (12)');
    const priya = card('Priya Nair');
    expect(groupOf(priya)).toBe('Colleague (9)');
    expect(priya.textContent).toContain('Engineering lead at Example Labs');
    expect(priya.textContent).toContain('Close. Last contact 2027-01-11. Reach by email.');
    expect(priya.querySelectorAll('.chip')).toHaveLength(0);
    const maya = card('Maya Brennan');
    expect(maya.textContent).toContain('Could introduce me to Fernhill Bank.');
    expect(maya.textContent).toContain('Last talked about: Her move to the platform team.');
    expect([...card('Lee Park').querySelectorAll('.chip')].map((c) => c.textContent)).toEqual(['Who to write to next']);
    expect(card('Kenji Watanabe').textContent).not.toContain('Last talked about');
    const ask = card('Sam Okafor, 2027-01-13');
    expect(groupOf(ask)).toBe('Ask (11)');
    expect(ask.textContent).toContain('For Data engineer at Acme Data. Status: Yes.');
    expect(ask.textContent).toContain('Yes on 2027-01-15');
    const warm = card('Sam Okafor, 2027-01-14');
    expect(groupOf(warm)).toBe('Warm message (12)');
    expect(warm.querySelectorAll('p')).toHaveLength(0);
    $('#sample-add-all').click();
    await settle();
    expect(ctx.store.data.people).toHaveLength(40);
    expect(ctx.store.data.events).toHaveLength(40);
  });
});

import { describe, it, expect, vi, afterEach } from 'vitest';
import { $, click, labelled, type, settle, start, go } from './helpers.js';

afterEach(() => vi.useRealTimers());
const submit = () => $('form').dispatchEvent(new Event('submit', { cancelable: true }));
const toasts = () => $('.toasts').textContent;

describe('logging', () => {
  it('guards a second ask, offers the free date, and allows asking anyway', async () => {
    const ctx = await start('log/sample-priya/ask', { sample: true });
    submit();
    expect($('[role=alert]').textContent).toContain('about Example Labs');
    click('Use 2027-01-18');
    expect(labelled('Date').value).toBe('2027-01-18');
    expect($('[role=alert]')).toBeNull();
    type(labelled('Date'), '', 'change');
    submit();
    click('Ask anyway');
    await settle();
    expect(ctx.store.data.events.filter((e) => e.personId === 'sample-priya')).toHaveLength(2);
  });
  it('notes a crowded company and logs a warm message with a link', async () => {
    const ctx = await start('people', { sample: true });
    await ctx.store.update((d) => d.events.push(...['sample-lee', 'sample-ana'].map((personId, i) =>
      ({ id: `x${i}`, personId, type: 'ask', date: '2027-01-01', company: 'Example Labs', role: '', status: 'No', history: [], note: '', link: '', updatedAt: 1 }))));
    go(ctx, 'log/sample-sam/ask');
    type(labelled('Company'), 'Example Labs');
    type(labelled('Date'), '2027-02-01', 'change');
    submit();
    await settle();
    expect(toasts()).toContain('Logged.');
    go(ctx, 'log/sample-priya/ask');
    type(labelled('Date'), '2027-01-25', 'change');
    submit();
    await settle();
    expect(toasts()).toContain('Three or more people');
    go(ctx, 'log/sample-lee');
    expect($('.lead').textContent).toContain('ask for nothing');
    type(labelled('What happened'), 'warm', 'change');
    type(labelled('Link'), 'https://example.com/x');
    submit();
    await settle();
    go(ctx, 'person/sample-lee');
    expect($('main a[rel]').getAttribute('href')).toBe('https://example.com/x');
    go(ctx, 'log/nobody');
    expect($('h1').textContent).toBe('No such person');
  });
  it('shows notes, unnamed companies and starters for people never asked', async () => {
    const ctx = await start('log/sample-lee', { sample: true });
    type(labelled('Short note'), 'Shared my talk');
    submit();
    await settle();
    go(ctx, 'person/sample-lee');
    expect($('main').textContent).toContain('Shared my talk');
    type(labelled('Starter'), 'Proof-led hello', 'change');
    expect(labelled('Draft').value).toContain('Hi Lee');
    go(ctx, 'log/sample-lee/ask');
    type(labelled('Company'), '');
    submit();
    await settle();
    go(ctx, 'log/sample-lee/ask');
    submit();
    expect($('[role=alert]').textContent).not.toContain('about');
  });
  it('keeps a sample person you have logged about, and leaves no history without one', async () => {
    const ctx = await start('person/sample-priya', { sample: true });
    type($('.status select'), 'Yes', 'change');
    await settle();
    go(ctx, 'log/sample-lee');
    submit();
    await settle();
    click('Remove sample data');
    await settle();
    expect(ctx.store.data.people.map((p) => p.id)).toEqual(['sample-priya', 'sample-lee']);
    expect(ctx.app.repair({ people: [], events: [{ personId: 'gone' }] }).events).toEqual([]);
    for (const path of ['', 'people', 'reminders', 'person/sample-priya']) {
      go(ctx, path);
      expect($('h1')).not.toBeNull();
    }
  });
  it('dates each status change', async () => {
    const ctx = await start('person/sample-priya', { sample: true });
    type($('.status select'), 'Yes', 'change');
    await settle();
    expect(ctx.store.data.events[0]).toMatchObject({ status: 'Yes', history: [{ status: 'Yes', date: '2027-01-15' }] });
    expect($('main').textContent).toContain('Yes on 2027-01-15');
  });
});

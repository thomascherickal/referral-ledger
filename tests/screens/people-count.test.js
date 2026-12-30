import { describe, it, expect } from 'vitest';
import { $, start, go } from './helpers.js';

describe('people count', () => {
  it('says when you have passed your first twenty', async () => {
    const ctx = await start('people', { sample: true });
    go(ctx, 'people');
    expect($('main').textContent).toContain(`${ctx.store.data.people.length} people, past your first 20.`);
  });
});

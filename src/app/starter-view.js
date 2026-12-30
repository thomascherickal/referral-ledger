import { h, fill, button, field, select } from '../core/dom.js';
import { copyText } from '../core/files.js';
import { STARTERS, draft, mailto } from '../rules/starters.js';

export function starterView(ctx, person, ask) {
  const out = h('div', { class: 'stack' });
  const choose = (kind) => {
    if (!kind) return fill(out);
    const made = draft(kind, { name: person.name.split(' ')[0], role: ask?.role || person.role, company: ask?.company || person.company });
    const body = h('textarea', { rows: 8, value: made.body });
    const open = h('a', { class: 'btn', href: mailto(made) }, 'Open in my email app');
    body.addEventListener('input', () => { open.href = mailto({ subject: made.subject, body: body.value }); });
    const copy = async () => ctx.toast((await copyText(body.value)) ? 'Copied.' : 'Copying is blocked in this browser.');
    return fill(out, field(`Draft (subject: ${made.subject})`, body), h('div', { class: 'row' }, button('Copy', copy, 'primary'), open),
      h('p', { class: 'hint' }, 'The app never sends anything. You do.'));
  };
  const pick = select('', [['', 'Choose a starter'], ...Object.keys(STARTERS)], { onchange: (e) => choose(e.target.value) });
  return h('section', { class: 'card' }, h('h2', null, 'Message starters'), field('Starter', pick), out);
}

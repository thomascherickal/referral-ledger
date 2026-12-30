/** Calendar and CSV text. Notes never go into the calendar, which an employer may see. */
const TITLES = { followup: 'Follow up with', thanks: 'Say thank you to', update: 'Tell them how it went:' };

export const reminderText = (r, name) => `${TITLES[r.kind]} ${name}`;

const icsText = (s) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (c) => `\\${c}`);
const compact = (day) => day.replaceAll('-', '');

export function ics(list, people, stamp) {
  const events = list.flatMap((r) => {
    const name = people.find((p) => p.id === r.personId).name;
    return ['BEGIN:VEVENT', `UID:${r.askId}-${r.kind}-${r.number ?? 0}@referral-ledger`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(r.date)}`, `SUMMARY:${icsText(reminderText(r, name))}`, 'END:VEVENT'];
  });
  return `${['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Digital Futurist//Referral Ledger//EN', ...events, 'END:VCALENDAR'].join('\r\n')}\r\n`;
}

const cell = (value) => {
  const text = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${text.replaceAll('"', '""')}"`;
};

export function csv(people, lastOf, withNotes) {
  const columns = ['name', 'how', 'warmth', 'company', 'role', 'contact', 'introduces', ...(withNotes ? ['talked', 'notes'] : [])];
  const rows = people.map((p) => [...columns.map((c) => cell(p[c])), cell(lastOf(p.id))].join(','));
  return [[...columns, 'last contact'].join(','), ...rows].join('\r\n');
}

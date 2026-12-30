import { sample } from './sample.js';
import { weekScreen } from './week.js';
import { peopleScreen } from './people.js';
import { personScreen } from './person.js';
import { logScreen } from './log.js';
import { remindersScreen } from './reminders.js';
import { settingsScreen } from './settings.js';
import { repair } from './state.js';

const common = { id: 'str', updatedAt: 'num', sample: { opt: 'bool' } };
const person = {
  ...common, name: 'str', how: { oneOf: ['colleague', 'classmate', 'client', 'community', 'friend', 'other'] },
  company: 'str', role: 'str', contact: 'str', introduces: 'str', talked: 'str', notes: 'str',
  warmth: { oneOf: ['Close', 'Friendly', 'Distant'] }, noSuggest: 'bool',
};
const event = {
  ...common, personId: 'str', type: { oneOf: ['warm', 'ask', 'reply', 'thanks', 'followup', 'update'] }, date: 'str',
  note: 'str', link: 'str', company: 'str', role: 'str', status: { opt: { oneOf: ['Waiting', 'Yes', 'No', 'Not now'] } },
  history: { list: { status: 'str', date: 'str' } },
};

export const app = {
  slug: 'referral-ledger',
  name: 'Referral Ledger',
  about: 'A private list of the people who could refer you, every conversation, every ask and a reminder to follow up. It goes with Chapters 7 and 10 of RECRUITED.',
  defaults: { weekStart: 1 },
  settingsSpec: { weekStart: 'num' },
  collections: { people: person, events: event },
  labels: { people: 'people', events: 'conversations and asks' },
  sample,
  repair,
  routes: [
    { path: '', label: 'This Week', render: weekScreen },
    { path: 'people', label: 'People', render: peopleScreen },
    { path: 'reminders', label: 'Reminders', render: remindersScreen },
    { path: 'settings', label: 'Settings', render: settingsScreen },
    { path: 'person', render: personScreen },
    { path: 'log', render: logScreen },
  ],
};

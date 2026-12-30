import { sample } from './sample.js';
import { weekScreen } from './week.js';
import { peopleScreen } from './people.js';
import { personScreen } from './person.js';
import { logScreen } from './log.js';
import { remindersScreen } from './reminders.js';
import { settingsScreen } from './settings.js';
import { repair } from './state.js';
import { LABELS } from './history.js';
import { suggestions, lastContact } from '../rules/ledger.js';
import { dayOf } from '../rules/dates.js';

const cap = (word) => word[0].toUpperCase() + word.slice(1);
const suggested = (r, all) => suggestions(all.people, all.events, dayOf(r.updatedAt)).some((s) => s.person.id === r.id);
/** The Sample Data tab: people by how you know them, conversations and asks by kind. */
const sampleView = {
  sections: [
    { collection: 'people', title: 'People', groupBy: (r) => cap(r.how),
      item: (r, all) => ({ title: r.name, lines: [`${r.role} at ${r.company}`, `${r.warmth}. ${lastContact(all.events, r.id) ? `Last contact ${lastContact(all.events, r.id)}.` : 'Never contacted.'} Reach by ${r.contact}.`,
        r.introduces && `Could introduce me to ${r.introduces}.`, r.talked && `Last talked about: ${r.talked}.`], tags: suggested(r, all) ? ['Who to write to next'] : [] }) },
    { collection: 'events', title: 'Conversations and asks', groupBy: (r) => LABELS[r.type],
      item: (r, all) => ({ title: `${all.people.find((p) => p.id === r.personId).name}, ${r.date}`, lines: [r.status && `For ${r.role} at ${r.company}. Status: ${r.status}.`,
        r.note, r.history.map((s) => `${s.status} on ${s.date}`).join(', ')] }) },
  ],
};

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
  sampleView,
  repair,
  explain: {
    what: "Referral Ledger is a private list of the people who could refer you, every conversation, every ask and a reminder to follow up. It guards against asking the same person twice in a week and reminds you to say thank you. It never sends a message for you.",
    steps: [
      "Open People and add someone who knows your work: how you know them and how warm the link is.",
      "Log each conversation, message or ask from the person's page.",
      "Each week, open This Week: send a warm message or two and make at most two asks.",
      "Open Reminders to see who is due a follow-up or a thank-you, and add them to your calendar.",
      "Keep going until you reach your first 20 people.",
    ],
    preview: "people",
  },
  ai: {
    queries: [
      "Who should I follow up with this week, and what should I say?",
      "Draft a warm first message to a former colleague about a role.",
      "Write a thank-you note to someone who referred me.",
      "How do I ask for a referral without making it awkward?",
      "Which of my contacts have gone quiet, and how do I reconnect kindly?",
      "How many people at one company should I ask for a referral?",
      "Turn my last conversation notes into a short follow-up message.",
      "What should I share with a referrer so they can recommend me well?",
      "How do I keep in touch with my network when I am not job hunting?",
      "Summarise my referral activity this month in three sentences.",
    ],
  },
  routes: [
    { path: '', label: 'This Week', render: weekScreen },
    { path: 'people', label: 'People', render: peopleScreen },
    { path: 'reminders', label: 'Reminders', render: remindersScreen },
    { path: 'settings', label: 'Settings', render: settingsScreen },
    { path: 'person', render: personScreen },
    { path: 'log', render: logScreen },
  ],
};

export const STARTERS = {
  'Proof-led hello': ['Something that made me think of you', 'Hi {name},\n\nI [what you built or read, with a link]. It reminded me of [shared work].\n\nNo need to reply. I just wanted you to see it.'],
  'Introduction request': ['A quick introduction?', 'Hi {name},\n\nWould you be willing to introduce me to [person] at {company}? I am interested in [one reason].\n\nIf it is not a good time, that is completely fine.'],
  'Referral request': ['Referral for {role}', 'Hi {name},\n\nI am applying for {role} at {company}. Would you feel comfortable referring me? Here is one thing I did that fits: [result].\n\nA no is completely fine.'],
  'Follow-up, day 3': ['Re: my note', 'Hi {name},\n\nAdding one thing to my note: [relevant link].\n\nNo rush at all.'],
  'Follow-up, day 7': ['Re: my note', 'Hi {name},\n\nSince I wrote, [one new thing]. Is this still something you can help with?'],
  'Follow-up, day 14': ['Last note from me', 'Hi {name},\n\nI will leave this with you. One last thing that may be useful: [link]. Thank you either way.'],
  'Thank you': ['Thank you', 'Hi {name},\n\nThank you for [what they did]. It made a real difference because [why].'],
  Update: ['How it went', 'Hi {name},\n\nYou helped me with {role} at {company}, so here is how it went: [what happened].\n\nThank you again.'],
};

/** Fills what the record knows. The rest stays as visible [brackets]. */
export function draft(kind, values) {
  const put = (text) => text.replace(/\{(\w+)\}/g, (all, key) => values[key]?.trim() || `[${key}]`);
  const [subject, body] = STARTERS[kind];
  return { subject: put(subject), body: put(body) };
}

export const mailto = ({ subject, body }) => `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

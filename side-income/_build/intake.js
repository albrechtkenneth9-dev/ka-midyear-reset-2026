const fs = require('fs');
const { d, styles, numbering, page, P, H1, H2, Bullet, Step, Note, formTable, grid, spacer, footer, NAVY, GREY } = require('./common');
const { Document, Packer, Paragraph, TextRun, AlignmentType } = d;

const roleRows = [
  ['Company', 1], ['Your title / dates (month & year)', 1], ['What you sold (product or service)', 1],
  ['Who you sold to (industry, buyer title)', 1], ['Territory or segment', 1],
  ['Annual quota ($ or units)', 1], ['Attainment by year (e.g., 2025: 112%)', 2],
  ['Rank on team (e.g., #2 of 14)', 1], ['Average deal size / sales cycle', 1],
  ['Largest deal you closed (size, what made it hard)', 2], ['New logos or accounts you opened', 1],
  ['Awards (President\'s Club, top performer, etc.)', 1],
];

const children = [
  new Paragraph({ style: 'Title', children: [new TextRun('Sales Resume Rebuild')] }),
  P('Client Questionnaire', { run: { size: 26, color: GREY, bold: true } }),
  P('Prepared by Kenneth Albrecht  |  [your email]  |  [your phone]', { run: { size: 18, color: GREY } }),

  H1('How this works'),
  Step('**Fill this in** (about 30–45 minutes). Rough notes are fine. Numbers matter more than polish.'),
  Step('**Send it back** with your current resume and your LinkedIn URL. Add 1–3 job postings you would apply to tomorrow.'),
  Step('**First draft in 3 business days.** You get one round of edits, then the final resume (Word + PDF) and rewritten LinkedIn headline and About section by day 5.'),
  P('**One rule:** every number on your resume comes from you, and you confirm it. If you are not sure of a figure, write it with a “~” (for example, ~110%) and we will decide together how to phrase it honestly. Nothing gets inflated.'),

  H1('1. The basics'),
  formTable([
    ['Full name', 1], ['Email / phone', 1], ['LinkedIn URL', 1], ['City / open to relocate or remote?', 1],
    ['Current status (employed, laid off, notice given)', 1], ['Target job titles (top 2–3)', 2],
    ['Target industries or companies', 2], ['Target base / OTE range (optional)', 1], ['When do you want to start?', 1],
  ]),

  H1('2. Your numbers, role by role'),
  P('Start with your most recent role. Use a second and third copy of this table for earlier roles (copy and paste it, or just list the answers below). Roles older than 10 years only need company, title and dates.'),
  H2('Most recent role'),
  formTable(roleRows),
  H2('Previous role'),
  formTable(roleRows),

  H1('3. Three wins worth telling'),
  P('Pick three deals or projects you are proud of. One line each is enough; we will shape them together.'),
  grid(['', 'The situation', 'What you did', 'The result (a number if you have one)'], [900, 3060, 3060, 3060], [['Win 1', '', '', ''], ['Win 2', '', '', ''], ['Win 3', '', '', '']], 3),
  spacer(),

  H1('4. If you lead or have led a team'),
  formTable([
    ['Team size and roles', 1], ['People you hired / promoted', 1], ['Team attainment vs. quota', 1],
    ['Ramp time for new hires (before and after you)', 1], ['Processes you built (forecasting, coaching, comp, CRM)', 2],
  ]),

  H1('5. Skills, tools and training'),
  formTable([
    ['CRM and sales tools (Salesforce, HubSpot, Gong, etc.)', 1], ['Methods you actually use (MEDDICC, Challenger, SPIN, etc.)', 1],
    ['Degrees and certifications', 1], ['Technical background worth highlighting', 1],
  ]),

  H1('6. Anything to handle carefully'),
  formTable([
    ['Employment gaps or short stints you want handled', 2], ['Confidential numbers you cannot share (we can use % instead of $)', 2],
    ['Anything you do NOT want on the resume or LinkedIn', 2], ['Questions or worries about your search', 2],
  ]),

  H1('Confirmation'),
  P('By sending this back, I confirm the information is accurate to the best of my knowledge. Figures I am unsure of are marked with “~”.'),
  formTable([['Name and date', 1]]),
  spacer(),
  Note('Your information is used only to write your resume and LinkedIn profile, and is not shared with anyone.'),
];

const doc = new Document({
  creator: 'Kenneth Albrecht', title: 'Sales Resume Rebuild: Client Questionnaire', styles, numbering,
  sections: [{ properties: { page }, footers: { default: footer('Sales Resume Rebuild  |  Client Questionnaire') }, children }],
});
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(process.argv[2], b); console.log('wrote', process.argv[2]); });

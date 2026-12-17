const fs = require('fs');
const { d, styles, numbering, page, P, H1, H2, Bullet, Note, grid, spacer, footer, GREY, CONTENT_W } = require('./common');
const { Document, Packer, Paragraph, TextRun } = d;

const W = [1700, 4190, 4190];
const children = [
  new Paragraph({ style: 'Title', children: [new TextRun('Sales Resume: Before and After')] }),
  P('A worked example from Kenneth Albrecht’s Sales Resume Rebuild', { run: { size: 24, color: GREY, bold: true } }),
  Note('Illustrative example only. The candidate, companies and numbers are fictional, written to show the method. This is not a client.'),

  H1('The candidate'),
  P('An account executive with six years selling industrial supplies to manufacturers, laid off in a restructuring, targeting senior AE roles. Strong results, but a resume that reads like a job description.'),

  H1('Side by side'),
  grid(['Section', 'Before', 'After'], W, [
    ['Headline', 'Results-driven sales professional with a passion for customer success.', 'Senior Account Executive | Industrial & Manufacturing | 117% average quota attainment, 3 years running'],
    ['Summary', 'Experienced sales professional skilled in relationship building, prospecting and closing. Team player who thrives in a fast-paced environment.', 'Six years selling engineered supplies into plants with 6–9 month buying cycles. Ranked top 3 of 14 reps three years in a row. Known for opening accounts competitors had held for a decade, and for forecasting within 5%.'],
    ['Bullet 1', 'Responsible for managing a territory in the Northeast.', 'Grew a $2.1M Northeast territory to $3.4M in three years (+62%) by moving 11 accounts from spot buys to annual supply agreements.'],
    ['Bullet 2', 'Prospected new customers through cold calling and LinkedIn.', 'Opened 23 new logos in 2025, including two Fortune 1000 plants, from a self-built list of 180 target facilities.'],
    ['Bullet 3', 'Worked closely with engineering and service teams.', 'Ran joint plant visits with engineering to win a $640K retrofit away from a 10-year incumbent: the largest single deal in the region that year.'],
    ['Bullet 4', 'Consistently met or exceeded quota.', 'Quota attainment: 112% (2023), 121% (2024), 119% (2025). President’s Club 2024.'],
    ['Skills', 'Communication, time management, Microsoft Office, Salesforce.', 'Salesforce (pipeline and forecast owner) · MEDDICC qualification · value-based pricing · technical selling to engineers and plant managers'],
  ]),
  spacer(),

  H1('What changed, and why it works'),
  Bullet('**Numbers first.** A hiring manager scans for attainment, rank and deal size in the first 10 seconds. The “before” version has none of them.'),
  Bullet('**Results, not duties.** “Responsible for a territory” describes the job. “Grew $2.1M to $3.4M” describes the person.'),
  Bullet('**Context for the number.** Cycle length, buyer type and competitor strength tell the reader how hard the number was to earn.'),
  Bullet('**Targeted headline.** It matches the titles the candidate is applying for, so recruiters searching LinkedIn find it.'),
  Bullet('**Proof over adjectives.** “Results-driven” and “team player” are cut. The bullets show it instead.'),

  H1('What you get'),
  Bullet('A rebuilt resume (Word and PDF) aimed at your target roles'),
  Bullet('A rewritten LinkedIn headline and About section'),
  Bullet('One round of edits, delivered within 5 business days'),
  Bullet('Every number confirmed by you. Nothing inflated.'),
  spacer(),
  P('**Founding rate:** $250 for the first three clients (normally $350).  Contact: [your email]'),
];

const doc = new Document({
  creator: 'Kenneth Albrecht', title: 'Sales Resume: Before and After (illustrative example)', styles, numbering,
  sections: [{ properties: { page }, footers: { default: footer('Illustrative example: fictional candidate and figures') }, children }],
});
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(process.argv[2], b); console.log('wrote', process.argv[2]); });

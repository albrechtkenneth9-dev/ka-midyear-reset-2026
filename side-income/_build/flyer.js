// Builds the softball flyer as a Letter PDF and a 1080x1350 social image.
const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[2];

// [brackets] become highlighted placeholders so they're easy to spot and replace.
const ph = (s) => s.replace(/\[([^\]]+)\]/g, '<span class="ph">$1</span>');

const C = {
  eyebrow: 'Winter 2027 · Small-Group Training',
  title: 'Winter Softball<br>Skills Sessions',
  sub: 'Small groups. Real reps. Ready for spring.',
  ages: '[Girls fastpitch · ages 8U–12U]',
  blocks: [
    ['Hitting', 'Stance, load and swing path. Tee and soft toss, building to live pitching.'],
    ['Fielding & Throwing', 'Ground balls, footwork, glove work and throwing mechanics.'],
    ['Softball IQ', 'Base running, cutoffs and game situations, so players know where to be.'],
  ],
  details: [
    ['When', '[Saturdays, Jan 10 – Feb 14 · 9:00–10:15 am]'],
    ['Where', '[Facility name, town]'],
    ['Group size', 'Max 6 players per group'],
    ['Cost', '[$25 per session · $90 for any 4]'],
  ],
  why: ['Every player gets coached, not just watched','More reps per player than a full-team practice','Same small group each week, so progress shows'],
  coach: 'Coach Ken Albrecht · [youth softball coach since 20XX]',
  signup: 'To sign up: [text or call 518-XXX-XXXX] · [or register at your-link]',
  bring: 'Bring a glove, bat, helmet and water. [A signed waiver is required at the first session.]',
};

const css = (social) => `
@font-face{font-family:Inter;src:local('Inter')}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${social ? '1080px' : '8.5in'};height:${social ? '1350px' : '11in'}}
body{font-family:Inter,'DejaVu Sans',sans-serif;color:#0F1B2D;background:#FFFFFF;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{position:relative;width:100%;height:100%;overflow:hidden;display:flex;flex-direction:column}
.hero{flex-shrink:0;background:#12263F;color:#fff;padding:${social ? '52px 72px 44px' : '0.55in 0.6in 0.45in'};position:relative;overflow:hidden}
.hero:after{content:'';position:absolute;right:${social ? '-120px' : '-1.1in'};top:${social ? '-120px' : '-1.1in'};width:${social ? '420px' : '3.6in'};height:${social ? '420px' : '3.6in'};border-radius:50%;background:#F2C230;opacity:.95}
.hero:before{content:'';position:absolute;right:${social ? '-120px' : '-1.1in'};top:${social ? '-120px' : '-1.1in'};width:${social ? '420px' : '3.6in'};height:${social ? '420px' : '3.6in'};border-radius:50%;z-index:2;
  background:radial-gradient(circle at 18% 50%, transparent 47%, #C8102E 47.5%, #C8102E 49%, transparent 49.5%), radial-gradient(circle at 82% 50%, transparent 47%, #C8102E 47.5%, #C8102E 49%, transparent 49.5%)}
.eyebrow{font-size:${social ? '22px' : '11pt'};font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#F2C230;position:relative;z-index:3}
h1{font-size:${social ? '92px' : '46pt'};line-height:.98;font-weight:900;letter-spacing:-.02em;margin:${social ? '18px 0 18px' : '10px 0 12px'};position:relative;z-index:3}
.sub{font-size:${social ? '32px' : '16pt'};font-weight:500;color:#DCE4EE;position:relative;z-index:3}
.ages{display:inline-block;margin-top:${social ? '26px' : '14px'};background:#C8102E;color:#fff;font-weight:800;font-size:${social ? '26px' : '13pt'};padding:${social ? '10px 22px' : '5px 14px'};border-radius:999px;position:relative;z-index:3}
.body{flex:1;padding:${social ? '34px 72px 0' : '0.38in 0.6in 0'};display:flex;flex-direction:column;gap:${social ? '22px' : '0.22in'}}
.blocks{display:grid;grid-template-columns:repeat(3,1fr);gap:${social ? '18px' : '0.16in'}}
.block{border-top:${social ? '8px' : '5px'} solid #C8102E;background:#F4F6F9;border-radius:0 0 12px 12px;padding:${social ? '20px 20px 22px' : '0.14in 0.14in 0.16in'}}
.block h3{font-size:${social ? '28px' : '14pt'};font-weight:800;margin-bottom:6px}
.block p{font-size:${social ? '21px' : '10.5pt'};line-height:1.4;color:#33415A}
.details{display:grid;grid-template-columns:1fr 1fr;gap:${social ? '14px 30px' : '0.1in 0.3in'};border:2px solid #12263F;border-radius:14px;padding:${social ? '24px 28px' : '0.18in 0.22in'}}
.details div{font-size:${social ? '24px' : '12pt'};line-height:1.35}
.details b{display:block;font-size:${social ? '16px' : '8.5pt'};letter-spacing:.14em;text-transform:uppercase;color:#C8102E;margin-bottom:2px}
.why{display:flex;flex-direction:column;gap:${social ? '10px' : '0.07in'}}
.why div{font-size:${social ? '24px' : '12.5pt'};font-weight:600;padding-left:${social ? '40px' : '0.3in'};position:relative}
.why div:before{content:'✓';position:absolute;left:0;color:#C8102E;font-weight:900}
.why h4{font-size:${social ? '16px' : '8.5pt'};letter-spacing:.14em;text-transform:uppercase;color:#C8102E}
.coach{font-size:${social ? '25px' : '12.5pt'};font-weight:700}
.signup{background:#F2C230;color:#12263F;font-weight:800;font-size:${social ? '30px' : '15pt'};text-align:center;padding:${social ? '24px' : '0.16in'};border-radius:14px}
.bring{font-size:${social ? '19px' : '9.5pt'};color:#5A6472;text-align:center;padding-bottom:${social ? '28px' : '0.4in'};margin-top:auto}
.ph{background:#FFF3A3;color:#7A4E00;border-bottom:2px dashed #C98A00;padding:0 4px;border-radius:3px}
.hero .ph{background:rgba(255,243,163,.18);color:#FFE680;border-bottom-color:#FFE680}
.ages .ph{background:transparent;color:#fff;border-bottom-color:#fff}
.signup .ph{background:rgba(255,255,255,.55);color:#12263F;border-bottom-color:#12263F}
${social ? '.block p{display:block}' : ''}
`;

const html = (social) => `<!doctype html><html><head><meta charset="utf-8"><style>${css(social)}</style></head><body><div class="page">
<div class="hero"><div class="eyebrow">${C.eyebrow}</div><h1>${C.title}</h1><div class="sub">${C.sub}</div><div class="ages">${ph(C.ages)}</div></div>
<div class="body">
<div class="blocks">${C.blocks.map(([h, p]) => `<div class="block"><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
<div class="details">${C.details.map(([k, v]) => `<div><b>${k}</b>${ph(v)}</div>`).join('')}</div>
<div class="why"><h4>Why small groups</h4>${C.why.map(w=>`<div>${w}</div>`).join('')}</div>
<div class="coach">${ph(C.coach)}</div>
<div class="signup">${ph(C.signup)}</div>
<div class="bring">${ph(C.bring)}</div>
</div></div></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const p1 = await browser.newPage();
  await p1.setContent(html(false), { waitUntil: 'networkidle' });
  await p1.pdf({ path: `${out}/Winter-Skills-Flyer-PRINT.pdf`, width: '8.5in', height: '11in', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
  const p2 = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  await p2.setContent(html(true), { waitUntil: 'networkidle' });
  await p2.screenshot({ path: `${out}/Winter-Skills-Flyer-SOCIAL.png` });
  // Preview of print version for checking
  const p3 = await browser.newPage({ viewport: { width: 816, height: 1056 } });
  await p3.setContent(html(false), { waitUntil: 'networkidle' });
  await p3.screenshot({ path: process.argv[3] });
  fs.writeFileSync(`${process.argv[4]}`, html(false));
  await browser.close();
  console.log('done');
})();

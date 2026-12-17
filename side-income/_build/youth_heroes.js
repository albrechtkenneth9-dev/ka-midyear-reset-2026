const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { execSync } = require('child_process');
// Usage: node youth_heroes.js <render dir> <work dir>
//   <render dir>: the xlsx renders made by LibreOffice + pdftoppm (Season-Command-Center-1..4.png,
//                 Youth-Sports-True-Cost-Calculator-1.png). <work dir>: any empty scratch folder.
const B = path.resolve(__dirname, '../04-etsy-youth-sports/buyer-files');
const OUT = path.resolve(__dirname, '../04-etsy-youth-sports/listing-images');
const YX = path.resolve(process.argv[2] || '.');
const S = path.resolve(process.argv[3] || '.');
const b64 = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
(async () => {
  // trim white page margins off the True Cost render
  fs.writeFileSync(S + '/trim.py', "import sys\nfrom PIL import Image, ImageChops\nim = Image.open(sys.argv[1]).convert('RGB')\nb = ImageChops.difference(im, Image.new('RGB', im.size, 'white')).getbbox()\nim.crop((b[0]-20, b[1]-20, b[2]+20, b[3]+20)).save(sys.argv[2])\n");
  execSync(`python3 "${S}/trim.py" "${YX}/Youth-Sports-True-Cost-Calculator-1.png" "${S}/tc-trim.png"`);
  const br = await chromium.launch();
  // phone screenshots of the real tools
  const ph = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await ph.goto('file://' + B + '/1-true-cost/True-Cost-Calculator-Interactive.html');
  await ph.waitForTimeout(300); await ph.screenshot({ path: S + '/phone-cost.png' });
  await ph.goto('file://' + B + '/2-travel-team-scorecard/Travel-Team-Scorecard-Interactive.html');
  await ph.evaluate(() => localStorage.clear()); await ph.reload();
  await ph.fill('#tname', 'Lightning 12U');
  const groups = await ph.$$('.opts');
  for (let i = 0; i < groups.length; i++) { const v = (i % 6 === 2) ? 3 : 4; const btn = await groups[i].$('button[data-v="' + v + '"]'); await btn.click(); }
  await ph.evaluate(() => window.scrollTo(0, 0)); await ph.waitForTimeout(300);
  await ph.screenshot({ path: S + '/phone-score.png' });
  // scorecard pdf page 1
  require('child_process').execSync(`pdftoppm -png -r 110 -f 1 -l 1 "${B}/2-travel-team-scorecard/Travel-Team-Scorecard.pdf" ${S}/scpdf`);
  const scpdf = fs.readdirSync(S).find(f => f.startsWith('scpdf'));
  const crop = (f, h) => `<div class="sheet"><img src="${b64(f)}"></div>`;
  const css = `*{margin:0;box-sizing:border-box}body{width:2000px;height:2000px;font-family:Arial,Helvetica,sans-serif;background:#F4F1EA;position:relative;overflow:hidden}
  .top{background:#12263F;color:#fff;padding:90px 110px 80px;height:600px}
  .kick{font-size:40px;letter-spacing:6px;color:#F5C542;font-weight:700;text-transform:uppercase}
  h1{font-size:120px;line-height:1.02;margin-top:26px;font-weight:800}
  .sub{font-size:46px;margin-top:28px;color:#D6DEE8}
  .stage{position:absolute;top:520px;left:0;right:0;bottom:170px;display:flex;justify-content:center;align-items:flex-start;gap:60px;padding:0 90px}
  .phone{width:500px;border:16px solid #1b1b1b;border-radius:64px;overflow:hidden;box-shadow:0 30px 60px rgba(0,0,0,.35);background:#fff}
  .phone img{width:100%;display:block}
  .sheet{background:#fff;box-shadow:0 30px 60px rgba(0,0,0,.25);border-radius:12px;overflow:hidden;padding:10px}
  .sheet img{display:block}
  .bar{position:absolute;bottom:0;left:0;right:0;height:170px;background:#F5C542;color:#12263F;display:flex;align-items:center;justify-content:center;gap:50px;font-size:44px;font-weight:700}
  .bar span:not(:last-child):after{content:"•";margin-left:50px;color:#12263F88}`;
  const pages = [
   ['hero-true-cost', 'Youth sports budget', 'What does this<br>season really cost?', 'Fees, travel, gear &amp; snacks: one honest number',
     `<div class="phone"><img src="${b64(S+'/phone-cost.png')}"></div><div class="sheet" style="width:1100px;margin-top:80px"><img style="width:1080px" src="${b64(S+'/tc-trim.png')}"></div>`,
     ['Excel + Google Sheets', 'Phone version', 'Instant download']],
   ['hero-scorecard', 'Before you say yes', 'Travel Team<br>Scorecard', '24 questions to ask before you commit a season',
     `<div class="phone"><img src="${b64(S+'/phone-score.png')}"></div><div class="sheet" style="width:900px"><img style="width:880px" src="${b64(S+'/'+scpdf)}"></div>`,
     ['Printable PDF', 'Phone version', 'Compare 2 teams']],
   ['hero-command', 'Sports parent organizer', 'Season Command<br>Center', 'Schedule, roster, payments &amp; packing list in one file',
     `<div style="position:relative;width:1800px;height:1250px">
       <div class="sheet" style="position:absolute;left:0;top:0;width:1150px"><img style="width:1130px" src="${b64(YX+'/Season-Command-Center-1.png')}"></div>
       <div class="sheet" style="position:absolute;left:650px;top:330px;width:1150px"><img style="width:1130px" src="${b64(YX+'/Season-Command-Center-3.png')}"></div>
       <div class="sheet" style="position:absolute;left:120px;top:620px;width:720px"><img style="width:1200px;margin-left:-60px" src="${b64(YX+'/Season-Command-Center-4.png')}"></div></div>`,
     ['4 tabs', 'Excel + Google Sheets', 'Instant download']],
   ['hero-bundle', 'All 3 tools · save vs. buying separately', 'The Sports Parent<br>Bundle', 'Budget it. Vet the team. Run the season.',
     `<div class="phone" style="width:420px;margin-top:60px"><img src="${b64(S+'/phone-cost.png')}"></div><div class="phone" style="width:420px"><img src="${b64(S+'/phone-score.png')}"></div><div class="sheet" style="width:860px;margin-top:120px"><img style="width:840px" src="${b64(S+'/tc-trim.png')}"></div>`,
     ['True Cost Calculator', 'Travel Team Scorecard', 'Season Command Center']],
  ];
  const pg = await br.newPage({ viewport: { width: 2000, height: 2000 }, deviceScaleFactor: 1 });
  for (const [name, kick, h, sub, stage, bar] of pages) {
    await pg.setContent(`<style>${css}</style><div class="top"><div class="kick">${kick}</div><h1>${h}</h1><div class="sub">${sub}</div></div><div class="stage">${stage}</div><div class="bar">${bar.map(x=>`<span>${x}</span>`).join('')}</div>`);
    await pg.waitForTimeout(200);
    await pg.screenshot({ path: `${OUT}/${name}.png` });
  }
  await br.close();
})();

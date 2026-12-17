// Builds the youth-sports kit's phone (HTML) versions and printable PDFs (full source).
// Usage: node youth_web.js <buyer-files dir>
const fs = require('fs');
const { chromium } = require('playwright');
const OUT = process.argv[2];

const NAVY = '#12263F', RED = '#C8102E', GOLD = '#F2C230';

// ------------------------------------------------------------------ data
const COST_ITEMS = [
  ['Registration & team fees', 1200, 'Dues, team fee, insurance'],
  ['Uniforms & gear', 450, 'Jerseys, cleats, glove, bat, helmet'],
  ['Lessons & training', 900, 'Lessons, clinics, camps, cage time'],
  ['Tournament fees', 600, "Entry fees the team fee doesn't cover"],
  ['Gas & travel', 480, 'Miles, tolls, parking'],
  ['Hotels', 900, 'Overnight tournament weekends'],
  ['Food on the road', 360, 'Meals out on game days'],
  ['Team gifts & fundraisers', 100, 'Coach gifts, party, fundraisers'],
  ['Snack bar & concessions', 180, 'Snacks, drinks, gate fees'],
  ['Miscellaneous', 120, 'Pictures, spirit wear, everything else'],
];

const SECTIONS = [
  ['Coaching & Development', [
    'The coach can explain how they develop players, not just how they win.',
    'Practices have a plan, and you can watch one before committing.',
    'Coaches give players specific feedback, not just yelling or silence.',
    'Coaches have real experience with this age and level.',
    'Current players have visibly improved over the past season (ask their parents).',
  ]],
  ['Money & Transparency', [
    'The total season cost is given in writing: fees, tournaments, uniforms and travel.',
    'You know what fundraising is expected, and whether it is required.',
    'There is a clear refund policy if a player is injured or leaves.',
    'Parents are told where team money goes.',
    'Current parents say there were no surprise fees mid-season.',
  ]],
  ['Playing Time & Fairness', [
    'There is a stated playing-time policy for this age group.',
    'Players get chances at more than one position.',
    'Current parents say the policy is actually followed.',
    'Lineup decisions are explained when you ask respectfully.',
    "A coach's own child is treated like every other player.",
  ]],
  ['Schedule & Logistics', [
    'You have seen the full season schedule, or a realistic estimate of it.',
    'The travel distance and overnight weekends fit your family.',
    'Practice times work with school, work and siblings.',
    'Team communication comes through one clear channel, with reasonable notice.',
    'The commitment level matches what your player actually wants.',
  ]],
  ['Culture', [
    'Players seem to enjoy being there (watch a practice).',
    'Mistakes are coached, not punished.',
    'Parents on the sidelines are positive and respectful.',
    'Your player would feel welcome on this team.',
  ]],
];
const RED_FLAGS = [
  'The team will not put the total season cost in writing.',
  'Coaches cannot confirm the background checks or safety training your league or governing body requires.',
  'You see a coach belittle, scream at or humiliate a player.',
  'You are pressured to commit or pay on the spot, before you can watch a practice or talk to current parents.',
];
const BANDS = [
  [84, 'Green light', 'This team checks the boxes that matter. Go in with your eyes open, and enjoy it.', '#1E7A4C'],
  [68, 'Proceed, with questions', 'Mostly solid. Ask about every question you scored 1 or 2 before you commit.', '#2F6DB5'],
  [52, 'Caution', 'Real gaps. Get answers in writing, and compare with at least one other option.', '#C98A00'],
  [24, 'Walk away', 'Too many gaps. A season is too much time and money to spend on this fit.', RED],
];
const SCALE = ['No', 'Somewhat', 'Mostly', 'Yes, clearly'];

// ------------------------------------------------------------ shared CSS
const baseCss = `
*{box-sizing:border-box}body{margin:0;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0F1B2D;background:#F4F6F9;-webkit-text-size-adjust:100%}
.top{background:${NAVY};color:#fff;padding:22px 18px 18px}.top small{color:${GOLD};font-weight:800;letter-spacing:.14em;text-transform:uppercase;font-size:11px}
.top h1{margin:6px 0 4px;font-size:26px;line-height:1.1}.top p{margin:0;color:#C9D4E3;font-size:14px}
.wrap{max-width:560px;margin:0 auto;padding:14px 14px 40px}
.card{background:#fff;border-radius:14px;padding:14px 16px;margin:12px 0;box-shadow:0 1px 2px rgba(0,0,0,.06)}
.card h2{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:${RED};margin:0 0 8px}
.note{font-size:12px;color:#5A6472;line-height:1.45}
button{font-family:inherit}
.btn{border:0;border-radius:10px;padding:10px 14px;font-weight:700;font-size:14px;cursor:pointer;background:#E4EBF3;color:${NAVY}}
`;

// ------------------------------------------------------- True Cost (phone)
function trueCostHtml() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>True Cost of the Season Calculator</title><style>${baseCss}
.row{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #EEF1F5}.row:last-child{border:0}
.row label{flex:1;font-weight:700;font-size:15px}.row label span{display:block;font-weight:400;font-size:12px;color:#5A6472}
.money{position:relative;width:120px}.money:before{content:'$';position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#5A6472}
input{width:100%;font:inherit;font-size:17px;padding:10px 10px 10px 22px;border:2px solid #E0C55A;background:#FFF8D6;border-radius:10px;text-align:right;color:#0000C8}
.num input{padding-left:10px;width:84px}
.total{display:flex;justify-content:space-between;align-items:baseline;background:${NAVY};color:#fff;border-radius:14px;padding:16px 18px;margin:12px 0;position:sticky;top:8px;z-index:5}
.total b{font-size:30px;color:${GOLD}}.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.stat{background:#F4F6F9;border-radius:12px;padding:12px}.stat div{font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#5A6472}.stat b{font-size:22px;color:${NAVY}}
.actions{display:flex;gap:8px;flex-wrap:wrap}@media print{.actions,.total{position:static}.actions{display:none}}
</style></head><body>
<div class="top"><small>Youth sports budget</small><h1>True Cost of the Season</h1><p>Type your numbers in the yellow boxes. Totals update as you go.</p></div>
<div class="wrap">
<div class="total"><span>Total season cost</span><b id="total">$0</b></div>
<div class="card"><h2>Season expenses</h2><div id="items"></div></div>
<div class="card"><h2>Your season</h2>
<div class="row num"><label>Months in the season<span>First practice to last game</span></label><input id="months" type="number" inputmode="numeric" min="0"></div>
<div class="row num"><label>Games or events<span>Each game day or tournament</span></label><input id="games" type="number" inputmode="numeric" min="0"></div>
<div class="row num"><label>Kids playing<span>Your children playing this season</span></label><input id="kids" type="number" inputmode="numeric" min="0"></div>
</div>
<div class="card"><h2>Reality check</h2><div class="grid">
<div class="stat"><div>Per month</div><b id="pm">$0</b></div><div class="stat"><div>Per game</div><b id="pg">$0</b></div>
<div class="stat"><div>All kids, season</div><b id="ak">$0</b></div><div class="stat"><div>Per week, all kids</div><b id="pw">$0</b></div>
</div><p class="note">"All kids" assumes each child's season costs about the same.</p></div>
<div class="actions"><button class="btn" id="clear">Clear the sample numbers</button><button class="btn" id="sample">Show the sample again</button><button class="btn" onclick="print()">Print or save as PDF</button></div>
<p class="note">The starting numbers are a sample season, not a benchmark. Your entries are saved on this device only. Planning tool, not financial advice.</p>
</div>
<script>
const ITEMS=${JSON.stringify(COST_ITEMS)};const SAMPLE={months:6,games:24,kids:1};
const KEY='trueCostSeason.v1';const $=id=>document.getElementById(id);
const fmt=n=>'$'+Math.round(n).toLocaleString('en-US');
$('items').innerHTML=ITEMS.map((it,i)=>'<div class="row"><label>'+it[0]+'<span>'+it[2]+'</span></label><div class="money"><input id="i'+i+'" type="number" inputmode="decimal" min="0"></div></div>').join('');
function load(d){ITEMS.forEach((it,i)=>$('i'+i).value=d?d['i'+i]??'':it[1]);['months','games','kids'].forEach(k=>$(k).value=d?d[k]??'':SAMPLE[k]);}
function val(id){const v=parseFloat($(id).value);return isNaN(v)?0:v;}
function calc(){let t=0;const save={};ITEMS.forEach((_,i)=>{t+=val('i'+i);save['i'+i]=$('i'+i).value});['months','games','kids'].forEach(k=>save[k]=$(k).value);
const m=val('months'),g=val('games'),k=val('kids');const all=t*k;
$('total').textContent=fmt(t);$('pm').textContent=fmt(m>0?t/m:0);$('pg').textContent=fmt(g>0?t/g:0);$('ak').textContent=fmt(all);$('pw').textContent=fmt(m>0?all/(m*52/12):0);
try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}}
let saved=null;try{saved=JSON.parse(localStorage.getItem(KEY))}catch(e){}
load(saved);calc();document.addEventListener('input',calc);
$('clear').onclick=()=>{load({});calc()};$('sample').onclick=()=>{load(null);calc()};
</script></body></html>`;
}

// -------------------------------------------------- Scorecard (phone)
function scorecardHtml() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Travel Team Scorecard</title><style>${baseCss}
.tabs{display:flex;gap:8px;margin:12px 0}.tab{flex:1;padding:12px;border-radius:12px;border:2px solid #D5DCE6;background:#fff;font-weight:800;font-size:15px;color:${NAVY};cursor:pointer}.tab.on{background:${NAVY};color:#fff;border-color:${NAVY}}
.name{width:100%;font:inherit;font-size:16px;padding:10px 12px;border:2px solid #E0C55A;background:#FFF8D6;border-radius:10px}
.q{padding:10px 0;border-bottom:1px solid #EEF1F5}.q:last-child{border:0}.q p{margin:0 0 8px;font-size:15px;line-height:1.35}.q p b{color:#5A6472;font-size:12px;margin-right:6px}
.opts{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.opts button{border:2px solid #D5DCE6;background:#fff;border-radius:10px;padding:8px 2px;font-size:12px;font-weight:700;color:#33415A;cursor:pointer}
.opts button b{display:block;font-size:18px}.opts button.on{background:${NAVY};border-color:${NAVY};color:#fff}
.score{position:sticky;top:8px;z-index:5;background:#fff;border-radius:14px;padding:12px 16px;box-shadow:0 2px 10px rgba(0,0,0,.12);display:flex;align-items:center;gap:14px}
.score .n{font-size:30px;font-weight:900;color:${NAVY};min-width:84px}.score .n small{font-size:14px;color:#5A6472}.score .v{font-weight:800;font-size:16px}.score .v span{display:block;font-weight:500;font-size:12px;color:#5A6472}
.flag{display:flex;gap:10px;align-items:flex-start;padding:8px 0;font-size:14px}.flag input{width:22px;height:22px;accent-color:${RED};flex-shrink:0}
.cmp{width:100%;border-collapse:collapse;font-size:14px}.cmp td,.cmp th{padding:8px;border-bottom:1px solid #EEF1F5;text-align:left}.cmp th{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#5A6472}
</style></head><body>
<div class="top"><small>Before you commit a season</small><h1>Travel Team Scorecard</h1><p>24 questions, rated 1–4. It scores itself and flags the walk-away signs.</p></div>
<div class="wrap">
<div class="tabs"><button class="tab on" data-t="A">Team A</button><button class="tab" data-t="B">Team B</button></div>
<div class="card"><h2>Team name</h2><input class="name" id="tname" placeholder="Type the team's name"></div>
<div class="score"><div class="n" id="sc">0<small>/96</small></div><div class="v" id="vd">Not scored yet<span id="vs">Answer all 24 to get a verdict.</span></div></div>
<div id="qs"></div>
<div class="card"><h2>Automatic red flags</h2><p class="note">Any one of these means walk away, whatever the score.</p><div id="flags"></div></div>
<div class="card"><h2>Compare</h2><table class="cmp"><tr><th></th><th>Team A</th><th>Team B</th></tr><tr><td>Name</td><td id="nA">–</td><td id="nB">–</td></tr><tr><td>Score</td><td id="sA">–</td><td id="sB">–</td></tr><tr><td>Verdict</td><td id="vA">–</td><td id="vB">–</td></tr></table></div>
<div class="actions" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="reset">Clear this team</button><button class="btn" onclick="print()">Print or save as PDF</button></div>
<p class="note">Scale: 1 = No · 2 = Somewhat · 3 = Mostly · 4 = Yes, clearly. Answers are saved on this device only.</p>
</div>
<script>
const SECTIONS=${JSON.stringify(SECTIONS)},FLAGS=${JSON.stringify(RED_FLAGS)},BANDS=${JSON.stringify(BANDS)},SCALE=${JSON.stringify(SCALE)};
const KEY='travelTeamScorecard.v1';const $=id=>document.getElementById(id);
let data={A:{name:'',a:{},f:{}},B:{name:'',a:{},f:{}}};try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.A&&s.B)data=s}catch(e){}
let cur='A';let n=0;
$('qs').innerHTML=SECTIONS.map(([h,qs])=>'<div class="card"><h2>'+h+'</h2>'+qs.map(q=>{n++;return '<div class="q"><p><b>'+n+'</b>'+q+'</p><div class="opts" data-q="'+n+'">'+SCALE.map((s,i)=>'<button data-v="'+(i+1)+'"><b>'+(i+1)+'</b>'+s+'</button>').join('')+'</div></div>'}).join('')+'</div>').join('');
$('flags').innerHTML=FLAGS.map((f,i)=>'<label class="flag"><input type="checkbox" data-f="'+i+'">'+f+'</label>').join('');
function verdict(t){const sc=Object.values(t.a).reduce((x,y)=>x+y,0),cnt=Object.keys(t.a).length,fl=Object.values(t.f).some(Boolean);
 if(fl)return{sc,cnt,label:'Walk away',sub:'A red flag is checked. That outweighs any score.',col:'${RED}'};
 if(cnt<24)return{sc,cnt,label:'Not scored yet',sub:(24-cnt)+' of 24 questions left.',col:'${NAVY}'};
 const b=BANDS.find(b=>sc>=b[0]);return{sc,cnt,label:b[1],sub:b[2],col:b[3]};}
function render(){const t=data[cur];$('tname').value=t.name;
 document.querySelectorAll('.opts').forEach(o=>{const q=o.dataset.q;o.querySelectorAll('button').forEach(b=>b.classList.toggle('on',t.a[q]==b.dataset.v))});
 document.querySelectorAll('[data-f]').forEach(c=>c.checked=!!t.f[c.dataset.f]);
 const v=verdict(t);$('sc').innerHTML=v.sc+'<small>/96</small>';$('vd').firstChild.textContent=v.label;$('vd').style.color=v.col;$('vs').textContent=v.sub;
 ['A','B'].forEach(k=>{const x=verdict(data[k]);$('n'+k).textContent=data[k].name||'–';$('s'+k).textContent=x.cnt?x.sc+'/96':'–';$('v'+k).textContent=x.cnt||Object.values(data[k].f).some(Boolean)?x.label:'–';$('v'+k).style.color=x.col});
 try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest('.opts button');if(b){const q=b.parentNode.dataset.q,v=+b.dataset.v;const a=data[cur].a;if(a[q]===v)delete a[q];else a[q]=v;render()}
 const tb=e.target.closest('.tab');if(tb){cur=tb.dataset.t;document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===tb));render();scrollTo(0,0)}});
document.addEventListener('change',e=>{if(e.target.dataset.f!==undefined){data[cur].f[e.target.dataset.f]=e.target.checked;render()}});
$('tname').addEventListener('input',e=>{data[cur].name=e.target.value;render()});
$('reset').onclick=()=>{if(confirm('Clear all answers for Team '+cur+'?')){data[cur]={name:'',a:{},f:{}};render()}};
render();
</script></body></html>`;
}

// -------------------------------------------- Scorecard (printable, 3 pages)
function scorecardPrint() {
  let n = 0;
  const box = '<span class="bx">1</span><span class="bx">2</span><span class="bx">3</span><span class="bx">4</span>';
  const sec = ([h, qs]) => `<div class="sec"><h2>${h}</h2>${qs.map((q) => `<div class="q"><span class="num">${++n}</span><span class="qt">${q}</span><span class="bxs">${box}</span></div>`).join('')}<div class="sub">Section total: ______ / ${qs.length * 4}</div></div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@page{size:Letter;margin:0.55in 0.6in}*{box-sizing:border-box}body{margin:0;font-family:Inter,sans-serif;color:#0F1B2D;font-size:10.5pt}
.page{page-break-after:always}.page:last-child{page-break-after:auto}
.head{background:${NAVY};color:#fff;border-radius:12px;padding:18px 22px;margin-bottom:14px}.head small{color:${GOLD};font-weight:800;letter-spacing:.14em;text-transform:uppercase;font-size:9pt}
.head h1{margin:4px 0;font-size:26pt;line-height:1}.head p{margin:0;color:#C9D4E3}
.meta{display:flex;gap:18px;margin:10px 0 12px;font-weight:700}.meta div{flex:1;border-bottom:1.5px solid #0F1B2D;padding-bottom:3px}
.how{background:#F4F6F9;border-radius:10px;padding:10px 14px;font-size:9.5pt;line-height:1.45;margin-bottom:10px}
.sec{margin-bottom:12px}.sec h2{font-size:11pt;letter-spacing:.1em;text-transform:uppercase;color:${RED};border-bottom:2px solid ${RED};padding-bottom:3px;margin:8px 0 4px}
.q{display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid #E3E8EF}.num{width:20px;font-weight:800;color:#5A6472}.qt{flex:1;line-height:1.3}
.bxs{display:flex;gap:5px}.bx{width:22px;height:22px;border:1.5px solid #0F1B2D;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:8.5pt;font-weight:700;color:#8892A0}
.sub{text-align:right;font-weight:700;font-size:9.5pt;margin-top:5px;color:${NAVY}}
.scale{font-size:9pt;color:#5A6472;margin:0 0 6px}
table{width:100%;border-collapse:collapse;margin:8px 0}td,th{border:1px solid #C9D2DD;padding:8px 10px;text-align:left;vertical-align:top}th{background:${NAVY};color:#fff;font-size:9pt;letter-spacing:.08em;text-transform:uppercase}
.band td:first-child{font-weight:800;white-space:nowrap}.flag{display:flex;gap:10px;padding:7px 0;border-bottom:1px solid #E3E8EF}.flag .bx{flex-shrink:0}
.redbox{border:2px solid ${RED};border-radius:12px;padding:10px 14px;margin-top:10px}.redbox h3{color:${RED};margin:0 0 4px;font-size:12pt}
.foot{font-size:8.5pt;color:#5A6472;margin-top:10px}
</style></head><body>
<div class="page">
<div class="head"><small>Before you commit a season</small><h1>Travel Team Scorecard</h1><p>24 questions across the five things that decide whether a season is worth it.</p></div>
<div class="meta"><div>Team: </div><div>Date: </div></div>
<div class="how"><b>How to use it:</b> rate each statement 1–4 by circling a box. Ask current parents, watch a practice, and get costs in writing before you score. Add up each section, then total them on page 3. Print two copies to compare teams side by side.</div>
<p class="scale"><b>Scale:</b> 1 = No · 2 = Somewhat · 3 = Mostly · 4 = Yes, clearly</p>
${sec(SECTIONS[0])}${sec(SECTIONS[1])}
</div>
<div class="page"><p class="scale"><b>Scale:</b> 1 = No · 2 = Somewhat · 3 = Mostly · 4 = Yes, clearly</p>${sec(SECTIONS[2])}${sec(SECTIONS[3])}${sec(SECTIONS[4])}</div>
<div class="page">
<div class="head"><small>Score it</small><h1 style="font-size:22pt">Your verdict</h1></div>
<table><tr><th>Section</th><th style="width:30%">Score</th></tr>
${SECTIONS.map(([h, q]) => `<tr><td>${h}</td><td>______ / ${q.length * 4}</td></tr>`).join('')}
<tr><td><b>TOTAL</b></td><td><b>______ / 96</b></td></tr></table>
<table class="band"><tr><th>Total</th><th>Verdict</th><th>What it means</th></tr>
${BANDS.map((b, i) => `<tr><td style="color:${b[3]}">${i === 0 ? '84–96' : i === 1 ? '68–83' : i === 2 ? '52–67' : '24–51'}</td><td style="color:${b[3]};font-weight:800">${b[1]}</td><td>${b[2]}</td></tr>`).join('')}
</table>
<div class="redbox"><h3>Automatic red flags: walk away, whatever the score</h3>
${RED_FLAGS.map((f) => `<div class="flag"><span class="bx"></span><span>${f}</span></div>`).join('')}</div>
<p class="foot">The verdict bands are a starting point for your judgment, not a rule. Every family's priorities differ: weigh the sections that matter most to yours.</p>
</div></body></html>`;
}

// ---------------------------------------------------- Start Here (1 page)
function startHere() {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@page{size:Letter;margin:0.6in}body{font-family:Inter,sans-serif;color:#0F1B2D;font-size:11pt;line-height:1.5;margin:0}
.head{background:${NAVY};color:#fff;border-radius:12px;padding:18px 22px}.head small{color:${GOLD};font-weight:800;letter-spacing:.14em;text-transform:uppercase;font-size:9pt}.head h1{margin:4px 0 0;font-size:24pt}
h2{font-size:12pt;color:${RED};letter-spacing:.08em;text-transform:uppercase;margin:18px 0 4px}ol{margin:4px 0;padding-left:20px}li{margin:3px 0}
.y{background:#FFF8D6;border:1.5px solid #E0C55A;padding:0 6px;border-radius:4px}.foot{margin-top:18px;font-size:9pt;color:#5A6472}
</style></head><body>
<div class="head"><small>Thanks for your order</small><h1>Start Here</h1></div>
<h2>Spreadsheets (.xlsx)</h2>
<ol><li><b>Microsoft Excel:</b> double-click the file to open it.</li>
<li><b>Google Sheets:</b> go to sheets.google.com → <b>File → Import → Upload</b> → choose the .xlsx file → <b>Replace spreadsheet</b> (or open it from Google Drive and choose <b>File → Save as Google Sheets</b>).</li>
<li>Type only in the <span class="y">yellow cells</span>. Everything else calculates for you.</li>
<li>The first row or the starting numbers are an example. Type over them.</li></ol>
<h2>Phone versions (.zip)</h2>
<ol><li>Unzip the file (on iPhone, tap it in the Files app; on Android or a computer, open or extract it).</li>
<li>Open the .html file. It runs in your web browser: nothing to install, no account, no internet needed.</li>
<li>Your entries are saved in that browser on that device only.</li>
<li>Use <b>Print or save as PDF</b> to keep a copy.</li></ol>
<h2>Printable PDF</h2>
<ol><li>Print on standard Letter paper. Print two copies of the scorecard to compare two teams.</li></ol>
<h2>Need help?</h2><p>Send a message through Etsy and you'll get an answer within 24 hours.</p>
<p class="foot">These are planning tools for families, not financial advice. Digital download: nothing physical ships.</p>
</body></html>`;
}

(async () => {
  const files = {
    '1-true-cost/True-Cost-Calculator-Interactive.html': trueCostHtml(),
    '2-travel-team-scorecard/Travel-Team-Scorecard-Interactive.html': scorecardHtml(),
  };
  for (const [p, h] of Object.entries(files)) fs.writeFileSync(`${OUT}/${p}`, h);
  const browser = await chromium.launch();
  const pg = await browser.newPage();
  await pg.setContent(scorecardPrint(), { waitUntil: 'networkidle' });
  await pg.pdf({ path: `${OUT}/2-travel-team-scorecard/Travel-Team-Scorecard.pdf`, format: 'Letter', printBackground: true, preferCSSPageSize: true });
  await pg.setContent(startHere(), { waitUntil: 'networkidle' });
  await pg.pdf({ path: `${OUT}/Start-Here.pdf`, format: 'Letter', printBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log('ok');
})();

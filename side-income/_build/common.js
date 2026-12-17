// Shared helpers for the resume-service Word documents.
const d = require('docx');
const {
  Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType,
  BorderStyle, AlignmentType, HeadingLevel, LevelFormat, Footer, PageNumber,
} = d;

const NAVY = '1F3A5F';
const GOLD = 'B8860B';
const GREY = '5A6472';
const FILL = 'F3F6FA';
const LINE = 'C9D2DD';
const CONTENT_W = 10080; // 7in at 0.75in margins on Letter

const styles = {
  default: { document: { run: { font: 'Arial', size: 21, color: '222222' }, paragraph: { spacing: { after: 100, line: 276 } } } },
  paragraphStyles: [
    { id: 'Title', name: 'Title', basedOn: 'Normal', next: 'Normal', run: { font: 'Arial', size: 40, bold: true, color: NAVY }, paragraph: { spacing: { before: 0, after: 80 }, keepNext: true } },
    { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Arial', size: 28, bold: true, color: NAVY }, paragraph: { spacing: { before: 320, after: 120 }, keepNext: true, outlineLevel: 0, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: GOLD, space: 4 } } } },
    { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Arial', size: 23, bold: true, color: NAVY }, paragraph: { spacing: { before: 220, after: 80 }, keepNext: true, outlineLevel: 1 } },
  ],
};

const numbering = {
  config: [
    { reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '\u2022', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 260 } } } }] },
    { reference: 'steps', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 300 } } } }] },
  ],
};

const page = { size: { width: 12240, height: 15840 }, margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 } };

// Inline markup: **bold** and _italic_
function runs(text, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|_[^_]+_)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), ...base }));
    const t = m[0];
    if (t.startsWith('**')) out.push(new TextRun({ text: t.slice(2, -2), bold: true, ...base }));
    else out.push(new TextRun({ text: t.slice(1, -1), italics: true, ...base }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), ...base }));
  return out;
}

const P = (text, opts = {}) => new Paragraph({ children: runs(text, opts.run || {}), ...(opts.p || {}) });
const H1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const Bullet = (t) => new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: runs(t) });
const Step = (t) => new Paragraph({ numbering: { reference: 'steps', level: 0 }, children: runs(t) });
const Note = (t) => P(t, { run: { size: 18, color: GREY, italics: true } });

const border = { style: BorderStyle.SINGLE, size: 4, color: LINE };
const borders = { top: border, bottom: border, left: border, right: border };

function cell(text, width, { shade, bold, color, minLines = 0 } = {}) {
  const paras = String(text).split('\n').map((line) => new Paragraph({ spacing: { after: 40 }, children: runs(line, { bold, color }) }));
  for (let i = 0; i < minLines; i++) paras.push(new Paragraph({ spacing: { after: 40 }, children: [new TextRun('')] }));
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    borders,
    shading: shade ? { fill: shade, type: ShadingType.CLEAR, color: 'auto' } : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: paras,
  });
}

// Two-column "question | answer space" table
function formTable(rows, labelW = 3600, answerLines = 1) {
  const ansW = CONTENT_W - labelW;
  return new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    columnWidths: [labelW, ansW],
    rows: rows.map((r) => {
      const [label, lines] = Array.isArray(r) ? r : [r, answerLines];
      return new TableRow({ cantSplit: true, children: [cell(label, labelW, { shade: FILL, bold: true, color: NAVY }), cell('', ansW, { minLines: lines - 1 })] });
    }),
  });
}

// Grid table with a header row
function grid(headers, widths, bodyRows, emptyLines = 1) {
  const header = new TableRow({ tableHeader: true, children: headers.map((h, i) => cell(h, widths[i], { shade: NAVY, bold: true, color: 'FFFFFF' })) });
  const rows = bodyRows.map((r) => new TableRow({ cantSplit: true, children: r.map((t, i) => cell(t, widths[i], { shade: i === 0 ? FILL : undefined, bold: i === 0, color: i === 0 ? NAVY : undefined, minLines: i === 0 ? 0 : emptyLines - 1 })) }));
  return new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, rows: [header, ...rows] });
}

const spacer = () => new Paragraph({ spacing: { after: 60 }, children: [new TextRun('')] });

function footer(text) {
  return new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${text}  |  Page `, size: 16, color: GREY }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: GREY })] })] });
}

module.exports = { d, styles, numbering, page, P, H1, H2, Bullet, Step, Note, cell, formTable, grid, spacer, footer, runs, NAVY, GOLD, GREY, FILL, CONTENT_W };

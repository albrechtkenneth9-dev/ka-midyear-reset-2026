#!/usr/bin/env python3
"""Builds the youth-sports kit workbooks (full source, not notes).

Usage: python3 youth_xlsx.py <output_dir>
Writes Youth-Sports-True-Cost-Calculator.xlsx and Season-Command-Center.xlsx.
Run the xlsx skill's recalc.py on each afterwards so cached values exist.
"""
import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation

OUT = sys.argv[1]
NAVY, RED, GOLD = '12263F', 'C8102E', 'F2C230'
F = 'Arial'
YELLOW = PatternFill('solid', fgColor='FFF2B3')
HEAD = PatternFill('solid', fgColor=NAVY)
LIGHT = PatternFill('solid', fgColor='F4F6F9')
TOTAL = PatternFill('solid', fgColor='E4EBF3')
thin = Side(style='thin', color='C9D2DD')
BOX = Border(top=thin, bottom=thin, left=thin, right=thin)
MONEY = '$#,##0;($#,##0);-'

def font(**kw):
    base = dict(name=F, size=11, color='222222')
    base.update(kw)
    return Font(**base)

LEGEND = 'HOW TO USE: type in the yellow cells. Everything else calculates for you. The first row shows an example; type over it.'

def title(ws, text, sub, legend=LEGEND):
    ws['A1'] = text
    ws['A1'].font = font(size=18, bold=True, color=NAVY)
    ws['A2'] = sub
    ws['A2'].font = font(size=10, italic=True, color='5A6472')
    ws['A3'] = legend
    ws['A3'].font = font(size=10, bold=True, color=RED)

def header_row(ws, row, labels, widths=None):
    for i, lab in enumerate(labels, start=1):
        c = ws.cell(row, i, lab)
        c.font = font(bold=True, color='FFFFFF')
        c.fill = HEAD
        c.alignment = Alignment(vertical='center', wrap_text=True)
        c.border = BOX
    ws.row_dimensions[row].height = 22
    if widths:
        for i, w in enumerate(widths, start=1):
            ws.column_dimensions[chr(64 + i)].width = w

def input_cell(c, fmt=None):
    c.fill = YELLOW
    c.font = font(color='0000FF')
    c.border = BOX
    if fmt:
        c.number_format = fmt

def calc_cell(c, fmt=None, bold=False, fill=None):
    c.font = font(bold=bold)
    c.border = BOX
    if fmt:
        c.number_format = fmt
    if fill:
        c.fill = fill

def setup_print(ws, landscape=False):
    ws.page_setup.orientation = 'landscape' if landscape else 'portrait'
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 1
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.print_options.horizontalCentered = True
    ws.page_margins.left = ws.page_margins.right = 0.5

# ---------------------------------------------------------------- True Cost
def true_cost():
    wb = Workbook()
    ws = wb.active
    ws.title = 'True Cost Calculator'
    ws.sheet_view.showGridLines = False
    title(ws, 'True Cost of the Season', 'Youth sports season cost calculator  ·  works in Excel and Google Sheets',
          'HOW TO USE: type your numbers in the yellow cells. The totals calculate for you. The starting numbers are a sample; type over them.')
    header_row(ws, 5, ['Expense', 'Season cost ($)', 'What counts here'], [34, 18, 62])

    # Sample season (illustrative): totals $5,290 over 6 months and 24 games.
    items = [
        ('Registration & team fees', 1200, 'Club or league dues, team fee, insurance'),
        ('Uniforms & gear', 450, 'Jerseys, pants, cleats, glove, bat, helmet, bag'),
        ('Lessons & training', 900, 'Private lessons, clinics, camps, cage rental'),
        ('Tournament fees', 600, "Your share of entry fees the team fee doesn't cover"),
        ('Gas & travel', 480, 'Miles to practices, games and tournaments, tolls, parking'),
        ('Hotels', 900, 'Overnight tournament weekends'),
        ('Food on the road', 360, 'Meals out on game days and tournament weekends'),
        ('Team gifts & fundraisers', 100, "Coach gifts, end-of-season party, fundraisers you cover"),
        ('Snack bar & concessions', 180, 'Snacks, drinks, gate fees at tournaments'),
        ('Miscellaneous', 120, 'Pictures, spirit wear, anything else'),
    ]
    first = 6
    for i, (name, amt, note) in enumerate(items):
        r = first + i
        a = ws.cell(r, 1, name); a.font = font(bold=True, color=NAVY); a.fill = LIGHT; a.border = BOX
        input_cell(ws.cell(r, 2, amt), MONEY)
        n = ws.cell(r, 3, note); n.font = font(size=10, color='5A6472'); n.border = BOX
    last = first + len(items) - 1  # 15
    tr = last + 1  # 16
    ws.cell(tr, 1, 'TOTAL SEASON COST').font = font(bold=True, size=12, color=NAVY)
    ws.cell(tr, 1).fill = TOTAL; ws.cell(tr, 1).border = BOX
    calc_cell(ws.cell(tr, 2, f'=SUM(B{first}:B{last})'), MONEY, bold=True, fill=TOTAL)
    ws.cell(tr, 2).font = font(bold=True, size=12, color=NAVY)
    ws.cell(tr, 3).fill = TOTAL; ws.cell(tr, 3).border = BOX

    header_row(ws, 18, ['Your season', 'Number', 'Notes'])
    season = [
        ('Months in the season', 6, 'Count from first practice to last game'),
        ('Games, tournaments or events', 24, 'Count each game day or tournament'),
        ('Kids playing', 1, 'Number of your children playing this season'),
    ]
    for i, (lab, v, note) in enumerate(season):
        r = 19 + i
        a = ws.cell(r, 1, lab); a.font = font(bold=True, color=NAVY); a.fill = LIGHT; a.border = BOX
        input_cell(ws.cell(r, 2, v), '0')
        n = ws.cell(r, 3, note); n.font = font(size=10, color='5A6472'); n.border = BOX

    header_row(ws, 23, ['Reality check', 'Amount', 'How it is figured'])
    checks = [
        ('Cost per month', f'=IF(B19>0,B{tr}/B19,0)', 'Total ÷ months'),
        ('Cost per game or event', f'=IF(B20>0,B{tr}/B20,0)', 'Total ÷ games or events'),
        ('All kids, whole season', f'=B{tr}*B21', "Total × kids (assumes each child's season costs about the same)"),
        ('Per week, all kids', '=IF(B19>0,B26/(B19*52/12),0)', 'All-kids total ÷ weeks in the season'),
    ]
    for i, (lab, f, note) in enumerate(checks):
        r = 24 + i
        a = ws.cell(r, 1, lab); a.font = font(bold=True, color=NAVY); a.fill = LIGHT; a.border = BOX
        calc_cell(ws.cell(r, 2, f), MONEY, bold=True)
        n = ws.cell(r, 3, note); n.font = font(size=10, color='5A6472'); n.border = BOX

    ws['A29'] = 'The example numbers are a sample season, not a benchmark. Type over them with your own.'
    ws['A29'].font = font(size=9, italic=True, color='5A6472')
    ws['A30'] = 'Planning tool only, not financial advice.'
    ws['A30'].font = font(size=9, italic=True, color='5A6472')
    ws.freeze_panes = 'A6'
    setup_print(ws)
    wb.save(f'{OUT}/Youth-Sports-True-Cost-Calculator.xlsx')

# --------------------------------------------------------- Command Center
def command_center():
    wb = Workbook()

    # Season Schedule
    ws = wb.active
    ws.title = 'Season Schedule'
    ws.sheet_view.showGridLines = False
    title(ws, 'Season Command Center: Schedule', 'One place for every game, practice and tournament')
    cols = ['Date', 'Event', 'Opponent', 'Location', 'Arrive by', 'Uniform', 'Snack duty', 'Carpool', 'Notes']
    header_row(ws, 5, cols, [12, 16, 18, 26, 11, 14, 16, 18, 30])
    import datetime as dt
    sample = [dt.date(2027, 4, 10), 'Game', 'Riverside Rockets', 'Memorial Park, Field 2', dt.time(8, 30), 'White', 'Garcia family', 'Lee → us', 'Bring folding chairs']
    for r in range(6, 36):
        for c in range(1, len(cols) + 1):
            cell = ws.cell(r, c, sample[c - 1] if r == 6 else None)
            input_cell(cell)
            cell.alignment = Alignment(vertical='top', wrap_text=True)
        ws.cell(r, 1).number_format = 'ddd m/d/yy'
        ws.cell(r, 5).number_format = 'h:mm AM/PM'
    ws.freeze_panes = 'A6'
    setup_print(ws, landscape=True)

    # Roster & Contacts
    ws = wb.create_sheet('Roster & Contacts')
    ws.sheet_view.showGridLines = False
    title(ws, 'Season Command Center: Roster & Contacts', 'Players, parents and the things coaches need to know')
    cols = ['#', 'Player', 'Jersey #', 'Parent / guardian', 'Phone', 'Email', 'Allergies / medical', 'Notes']
    header_row(ws, 5, cols, [5, 20, 9, 22, 15, 28, 24, 26])
    sample = [None, 'Avery Lee', '12', 'Jordan Lee', '555-0142', 'jordan@example.com', 'Peanut allergy (EpiPen in bag)', 'Can drive 3']
    for i, r in enumerate(range(6, 26)):
        n = ws.cell(r, 1, i + 1); n.font = font(bold=True, color=NAVY); n.fill = LIGHT; n.border = BOX
        for c in range(2, len(cols) + 1):
            input_cell(ws.cell(r, c, sample[c - 1] if r == 6 else None))
        ws.cell(r, 3).number_format = '@'
        ws.cell(r, 5).number_format = '@'
    ws.freeze_panes = 'A6'
    setup_print(ws, landscape=True)

    # Payments
    ws = wb.create_sheet('Payments')
    ws.sheet_view.showGridLines = False
    title(ws, 'Season Command Center: Payments', "What's due, what's paid, and what's still owed")
    cols = ['Player / family', 'What for', 'Due date', 'Amount due', 'Amount paid', 'Balance', 'Status']
    header_row(ws, 5, cols, [22, 26, 12, 14, 14, 14, 11])
    sample = ['Lee family', 'Spring team fee', dt.date(2027, 3, 1), 450, 300]
    first, last = 6, 30
    for r in range(first, last + 1):
        for c in range(1, 6):
            cell = ws.cell(r, c, sample[c - 1] if r == first else None)
            input_cell(cell)
        ws.cell(r, 3).number_format = 'm/d/yy'
        ws.cell(r, 4).number_format = MONEY
        ws.cell(r, 5).number_format = MONEY
        calc_cell(ws.cell(r, 6, f'=IF(AND(D{r}="",E{r}=""),"",N(D{r})-N(E{r}))'), MONEY)
        calc_cell(ws.cell(r, 7, f'=IF(D{r}="","",IF(N(D{r})-N(E{r})<=0,"Paid","Open"))'))
    t = last + 1
    ws.cell(t, 1, 'TOTALS').font = font(bold=True, color=NAVY)
    for c in range(1, 8):
        ws.cell(t, c).fill = TOTAL
        ws.cell(t, c).border = BOX
    for col in 'DEF':
        cc = ws[f'{col}{t}']
        cc.value = f'=SUM({col}{first}:{col}{last})'
        cc.font = font(bold=True, color=NAVY)
        cc.number_format = MONEY
    ws[f'G{t}'] = f'=COUNTIF(G{first}:G{last},"Open")&" open"'
    ws[f'G{t}'].font = font(bold=True, color=RED)
    ws.freeze_panes = 'A6'
    setup_print(ws, landscape=True)

    # Game-Day Packing
    ws = wb.create_sheet('Game-Day Packing')
    ws.sheet_view.showGridLines = False
    title(ws, 'Season Command Center: Game-Day Packing', 'The 14 things every sports family forgets at least once',
          'HOW TO USE: type an x next to each item as you pack it. Clear the column before the next game.')
    header_row(ws, 5, ['#', 'Item', 'Packed? (x)'], [5, 46, 14])
    items = ['Glove', 'Bat(s)', 'Helmet (with face guard if required)', 'Cleats',
             'Full uniform: jersey, pants, belt, socks', 'Water bottle (filled)', 'Snacks',
             'Sunscreen', 'Sliding shorts or knee pads', 'Batting gloves',
             'Sunglasses or visor', 'Chairs and blanket', 'First-aid basics: bandages, ice pack',
             'Rain gear or an extra layer']
    dv = DataValidation(type='list', formula1='"x"', allow_blank=True)
    ws.add_data_validation(dv)
    for i, it in enumerate(items):
        r = 6 + i
        n = ws.cell(r, 1, i + 1); n.font = font(bold=True, color=NAVY); n.fill = LIGHT; n.border = BOX
        a = ws.cell(r, 2, it); a.font = font(); a.border = BOX
        c = ws.cell(r, 3, 'x' if i < 3 else None)
        input_cell(c); c.alignment = Alignment(horizontal='center')
        dv.add(c)
    end = 6 + len(items) - 1
    ws.cell(end + 1, 2, 'Packed so far').font = font(bold=True, color=NAVY)
    ws.cell(end + 1, 2).fill = TOTAL
    s = ws.cell(end + 1, 3, f'=COUNTA(C6:C{end})&" of {len(items)}"')
    s.font = font(bold=True, color=RED); s.fill = TOTAL; s.alignment = Alignment(horizontal='center')
    setup_print(ws)

    for w in wb.worksheets:
        w['A2'].font = font(size=10, italic=True, color='5A6472')
    wb.active = 0
    wb.save(f'{OUT}/Season-Command-Center.xlsx')

true_cost()
command_center()
print('ok')

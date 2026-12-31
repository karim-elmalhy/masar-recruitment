#!/usr/bin/env python3
"""يبني ملف الإكسل الجاهز للاستيراد من مخطط الباك-إند نفسه.

الاستخدام:  python3 tools/make-database-xlsx.py [مسار الخروج]
المصدر الوحيد: var SHEETS في apps-script/masar-backend.js.
أي تغيير في المخطط يظهر في الملف بمجرد إعادة التشغيل — مفيش نسخ يدوي.
"""
import re, sys, openpyxl
from openpyxl.styles import Font, PatternFill, Alignment

SRC = 'apps-script/masar-backend.js'
OUT = sys.argv[1] if len(sys.argv) > 1 else 'masar-database-starter.xlsx'

def read_tables():
    src = open(SRC, encoding='utf-8').read()
    block = src[src.index('var SHEETS = {'):]
    block = block[:block.index('\n};')]
    tables = {}
    for m in re.finditer(r"\n\s*([A-Za-z][A-Za-z0-9_]*):\s*\[([^\]]*)\]", block):
        cols = [c.strip().strip("'\"") for c in m.group(2).split(',') if c.strip()]
        if cols:
            tables[m.group(1)] = cols
    return tables

NUM = ('salary','amount','basic','allowances','net','gross','cost','value','tax','insurance',
       'bonus','deduction','remaining','total','score','weight','progress','hours','days',
       'minutes','capacity','headcount','installments','overtime')
DATE = ('date','createdat','updatedat','issuedat','decidedat','handedat','dueback','returnedat','hireat','at')
REQ = {'id','name','title','month','employeeId','jobId','status','type','key','value','code'}

def typ(c):
    l = c.lower()
    if l in ('done','active'): return 'صح/خطأ'
    if any(k in l for k in DATE): return 'تاريخ/وقت'
    if any(k in l for k in NUM): return 'رقم'
    return 'نص'

def demo(c):
    l = c.lower()
    if l == 'id': return 'demo_1'
    if l in ('createdat','updatedat'): return '2026-12-31T13:00:00Z'
    if typ(c) == 'تاريخ/وقت': return '2026-12-31'
    if typ(c) == 'رقم': return 0
    if l == 'status': return 'demo'
    return 'بيانات تجريبية'

def build(tables, out):
    wb = openpyxl.Workbook()
    head = Font(bold=True, color='FFFFFF'); fill = PatternFill('solid', fgColor='4D7C0F')
    g = wb.active; g.title = 'دليل البيانات'
    g.append(['الجدول (Tab)', 'العمود', 'النوع', 'مطلوب', 'ملاحظة'])
    for c in g[1]: c.font = head; c.fill = fill; c.alignment = Alignment(horizontal='right')
    for t, cols in tables.items():
        for c in cols:
            g.append([t, c, typ(c), 'نعم' if c in REQ else 'لا', 'عمود أساسي' if c in REQ else ''])
    for col, w in (('A',22),('B',26),('C',12),('D',10),('E',22)):
        g.column_dimensions[col].width = w
    g.freeze_panes = 'A2'
    for t, cols in tables.items():
        ws = wb.create_sheet(t[:31])
        ws.append(cols)
        for c in ws[1]: c.font = head; c.fill = fill; c.alignment = Alignment(horizontal='right')
        ws.append([demo(c) for c in cols])
        ws.freeze_panes = 'A2'
    wb.save(out)
    return len(wb.sheetnames), sum(len(v) for v in tables.values())

if __name__ == '__main__':
    t = read_tables()
    sheets, cols = build(t, OUT)
    print('%s: %d tabs (%d tables + دليل البيانات), %d columns' % (OUT, sheets, len(t), cols))

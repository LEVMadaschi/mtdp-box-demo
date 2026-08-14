from openpyxl import load_workbook
from openpyxl.worksheet.formula import ArrayFormula

path = '/home/ubuntu/upload/calculadora.xlsx'
for data_only in (False, True):
    wb = load_workbook(path, data_only=data_only)
    ws = wb['CALCULADORA']
    print(f'=== DATA_ONLY {data_only} ===')
    for r in range(1, 40):
        vals=[]
        for col in ['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W']:
            cell=ws[f'{col}{r}']
            if cell.value is not None:
                val=cell.value
                if isinstance(val, ArrayFormula): val=f'ARRAY({val.ref}):{val.text}'
                vals.append(f'{col}={val}')
        if vals: print(f'{r}: ' + ' | '.join(vals))

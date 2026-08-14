from pathlib import Path
from openpyxl import load_workbook
from openpyxl.worksheet.formula import ArrayFormula

source = Path('/home/ubuntu/upload/calculadora.xlsx')
for data_only in (False, True):
    workbook = load_workbook(source, data_only=data_only)
    print(f'=== data_only={data_only} ===')
    for sheet in workbook.worksheets:
        print(f'SHEET {sheet.title} rows={sheet.max_row} cols={sheet.max_column}')
        print('HIDDEN_ROWS', [idx for idx, dim in sheet.row_dimensions.items() if dim.hidden])
        print('HIDDEN_COLS', [key for key, dim in sheet.column_dimensions.items() if dim.hidden])
        for row in sheet.iter_rows():
            values = []
            for cell in row:
                if cell.value is not None:
                    value = cell.value
                    if isinstance(value, ArrayFormula):
                        value = f'ARRAY_REF={value.ref} TEXT={value.text}'
                    values.append(f'{cell.coordinate}={value!r}')
            if values:
                print(' | '.join(values))

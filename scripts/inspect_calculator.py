from pathlib import Path
from openpyxl import load_workbook
import json

source = Path('/home/ubuntu/upload/calculadora.xlsx')
workbook = load_workbook(source, data_only=False)
result = {}
for sheet in workbook.worksheets:
    cells = []
    for row in sheet.iter_rows():
        row_values = []
        for cell in row:
            if cell.value is not None:
                row_values.append({
                    'coordinate': cell.coordinate,
                    'value': cell.value,
                    'data_type': cell.data_type,
                    'number_format': cell.number_format,
                    'hidden_row': bool(sheet.row_dimensions[cell.row].hidden),
                    'hidden_column': bool(sheet.column_dimensions[cell.column_letter].hidden),
                })
        if row_values:
            cells.append(row_values)
    result[sheet.title] = {
        'max_row': sheet.max_row,
        'max_column': sheet.max_column,
        'sheet_state': sheet.sheet_state,
        'merged_ranges': [str(item) for item in sheet.merged_cells.ranges],
        'hidden_rows': [idx for idx, dimension in sheet.row_dimensions.items() if dimension.hidden],
        'hidden_columns': [key for key, dimension in sheet.column_dimensions.items() if dimension.hidden],
        'cells': cells,
    }
print(json.dumps(result, ensure_ascii=False, indent=2, default=str))

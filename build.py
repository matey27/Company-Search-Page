import csv, json, pathlib
root = pathlib.Path(__file__).parent
keys = {'number': 'company_number', 'name': 'name', 'oldName': 'old_name', 'state': 'state',
        'date': 'incorporated', 'status': 'status', 'capital': 'paid_up_capital_inr'}
with open(root / 'companies.csv', newline='', encoding='utf-8-sig') as f:
    data = [{k: row[v].strip() for k, v in keys.items()} for row in csv.DictReader(f)]
page = (root / 'src/page.html').read_text(encoding='utf-8')
page = page.replace('/*MATCHER*/', (root / 'src/matcher.js').read_text(encoding='utf-8'))
page = page.replace('/*DATA*/', json.dumps(data).replace('<', '\\u003c'))
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist/index.html').write_text(page, encoding='utf-8')
(root / 'dist/data.json').write_text(json.dumps(data), encoding='utf-8')
print(len(data), 'companies built')

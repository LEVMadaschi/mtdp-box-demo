from pathlib import Path
path = Path('/home/ubuntu/mtdp-box-demo/client/src/components/CalculatorAdminSection.tsx')
text = path.read_text()
start = text.index('<div className="visual-form-card calculator-amounts-card">')
end = text.index('<div className="visual-form-card calculator-providers-card">', start)
replacement = '<div className="visual-form-card calculator-amounts-card"><div className="visual-form-card-head"><strong>Faixas exibidas</strong></div><p className="form-help">A tela pública mostra bases fixas de US$ 100, US$ 200, US$ 500 e US$ 1.000 para todos os provedores.</p></div>'
path.write_text(text[:start] + replacement + text[end:])

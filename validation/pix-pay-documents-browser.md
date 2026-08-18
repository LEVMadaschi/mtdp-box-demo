# Validação pública — PIX Como Pagar por banco

- Data: 18 de agosto de 2026.
- Rota verificada: `/pix/Banco%20do%20Brasil/provedor` (PAYPROS).
- O seletor exibiu “Como Gerar” e “Como Pagar”.
- Ao selecionar “Como Pagar”, o visualizador interno passou a carregar `/manus-storage/Passo_a_passo___Banco_do_Brasil_f18bb508.pdf`.
- A tela indicou o tutorial “Como Pagar” como selecionado, sem abrir uma nova aba.

Também foi conferida a rota `/pix/Inter/provedor` (PAYPROS). O botão “Como Pagar” passou a carregar internamente `/manus-storage/Passo_a_passo___Inter_ac7746ed.pdf` e permaneceu destacado como material selecionado. Essa validação cobre um banco cujo documento Como Pagar estava vazio antes deste lote.

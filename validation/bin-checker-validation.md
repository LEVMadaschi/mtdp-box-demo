# Validação da aba Checkagem BIN

- Rota validada: `/bin`.
- A aba aparece no menu lateral como “Checkagem BIN”, com ícone próprio e estado ativo.
- O formulário aceita apenas dígitos e limita a entrada a 8 caracteres; o botão exige no mínimo 6 dígitos.
- O aviso informa para nunca inserir o número completo, validade ou CVV.
- Consulta real de exemplo com BIN 405316 retornou: bandeira VISA, emissor Jpmorgan Chase Bank N.A., marca Visa Traditional, tipo CREDIT e país United States of America. Campos ausentes foram exibidos como “Não informado”.
- A consulta é feita via procedimento server-side `content.binLookup`, sem persistência do BIN informado.
- Testes automatizados: 25 arquivos, 57 testes aprovados. Build de produção concluído.

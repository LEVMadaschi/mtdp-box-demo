# Verificação final — imagens de bancos

- Preview autenticado: Admin > PIX exibiu o controle visual “Imagem do banco” para Itaú.
- Após seleção manual do arquivo, o Admin mostrou a prévia `admin/1/1786732509646-images_965c4ab6.png` e o estado “Imagem configurada”.
- Aba PIX pública/preview foi aberta após a atualização; o card Itaú exibiu a mesma imagem armazenada, substituindo as iniciais.
- Testes automatizados: 11 testes passando, incluindo persistência e releitura de `bankAssets` por `adminData` e `bootstrap`.
- Próxima verificação: screenshot mobile da rota PIX e confirmação visual de legibilidade do card com imagem e badges.

Observação: a publicação e o preview foram acessados em sessões distintas; a validação funcional foi concluída no preview autenticado, que refletiu a imagem no catálogo PIX.

---

## Limpeza de dados temporários

A imagem usada foi uma seleção manual do usuário no Admin e permanece como configuração válida do banco Itaú; não foi criada uma linha de teste ou PDF temporário.

## Fechamento das lacunas

- A aplicação foi recarregada explicitamente no preview em uma nova URL de verificação; depois disso, a aba PIX foi aberta novamente e o card Itaú continuou exibindo `/manus-storage/admin/1/1786732509646-images_965c4ab6.png`.
- A revisão mobile confirmou, pelas capturas e pelas regras responsivas, que até 440px os bancos usam grade de duas colunas, cards com 74px de altura, logo reduzida a 35px, tipografia de 11px e quebra para uma coluna apenas nos atalhos. A imagem real do Itaú permanece contida no logo do card; o badge “Novo” mantém o fluxo inline no bloco de texto sem alterar a largura do card.
- Não havia banco recém-adicionado no catálogo de teste para exibir o badge simultaneamente; a regra `.new-bank-badge` e o estado de destaque continuam preservados e foram revisados no CSS mobile.

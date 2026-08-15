# Auditoria inicial da calculadora.xlsx

A planilha contém uma única aba chamada `CALCULADORA`, com 39 linhas e 23 colunas no intervalo principal reportado, embora o workbook contenha células até a coluna 87. Não há linhas ocultas, mas as colunas `M:W` estão ocultas. Essas colunas concentram os parâmetros e cálculos internos.

As entradas visíveis identificadas incluem limites de transação em `B2=10000` e `D2=9000`, o cabeçalho `F2=PROVEDOR`, a moeda/taxa `G2=DÓLAR`, faixas de valores em `H2:K2` com `100`, `200`, `500` e `1000`, além de provedores e fórmulas nas colunas ocultas. Os provedores encontrados são `CC`, `PayRetailers`, `SafetyPay`, `PagSmile`, `ZMG`, `PayPros`, `Luxtak` e `Nuvei`.

A estrutura interna usa as colunas ocultas `M:T`: `M` contém o nome do provedor; `P` contém a taxa/base de conversão; `N` calcula o valor equivalente para o limite de 10.000 (`=N$4*P5` etc.); `O` calcula o equivalente para 9.000 (`=O$4/P5`); e `Q:T` calculam os valores para as faixas `100`, `200`, `500` e `1000` (`=P5*Q$4` etc.). Há referências de fórmulas visíveis que replicam os resultados dessas linhas para cartões/blocos da planilha.

As fórmulas `P` usam multiplicadores editáveis ou derivados. Exemplos: `PayRetailers = _FV(U2,"Precio")*103%`, `PagSmile = _FV(U2,"Precio")*108.5%`, `Luxtak = _FV(U2,"Precio")*105%`, `Nuvei = _FV(U2,"Precio")*102.9%`, `CC = (_FV(U4,"Precio")*106.38%)*(100*_FV(U3,"Precio"))/100`, `SafetyPay = 5.7194`, `PayPros = Q10/100`, e `ZMG = P6`. A função `_FV` é personalizada/externa e aparece em `P`, `V` e `W`; por isso, a implementação web deve explicitar os parâmetros que a planilha usa, em vez de depender dessa função proprietária.

Os valores calculados carregados pelo `openpyxl` contêm vários `#VALUE!` em células de apoio (`U2`, `U3`, `U4`, `U5`, `C4`, `F4` etc.), enquanto as células ocultas `V2=5.2173`, `W2=5.1884`, `V3=0.8644`, `V4=6.0349` e `V5=1.1567` preservam números de referência. Isso indica que parte da planilha depende de função personalizada ou de atualização externa e precisa ser confirmada/modelada como regra editável no Admin.

Próxima etapa: extrair as fórmulas completas e os valores/labels visíveis das linhas 1–39, mapear as referências `U/V/W` e definir uma configuração persistente com taxas-base, multiplicadores por provedor, limites e faixas de valor.

## Revisão visual

A tela pública `/calculadora` foi revisada em desktop e mobile. No desktop, a tabela reproduz as colunas de provedor, taxa, base em dólar, base em reais e faixas de 100, 200, 500 e 1000. No mobile, os cartões de base quebram em uma coluna e a tabela permanece em uma área horizontalmente navegável, preservando os cabeçalhos e os resultados.

O Admin foi revisado em desktop e mobile: a nova aba `Calculadora` aparece junto de Conteúdo, PIX, BOLETO, TED, Cartão e Menu; os controles da navegação quebram em duas linhas no mobile sem sobreposição.

## Revisão da correção bidirecional

A calculadora pública agora apresenta dois blocos independentes: `REAL → DÓLAR` para informar BRL e obter USD por provedor, e `DÓLAR → REAL` para informar USD e obter BRL por provedor. Os cards exibem imagens dos provedores, somente resultados e as bases fixas `US$ 100`, `US$ 200`, `US$ 500` e `US$ 1.000`, sem mostrar a cotação/taxa.

A entrada brasileira aceita valores no formato local, incluindo `9.000,00`, e a revisão mobile confirmou que os dois blocos quebram corretamente em uma coluna e que os resultados continuam acessíveis abaixo.

## Revisão da versão simplificada

A interface foi reduzida a uma única área de operação: seletor `Real → Dólar` ou `Dólar → Real`, uma entrada e uma tabela única com provedor, resultado e bases de US$ 100, US$ 200, US$ 500 e US$ 1.000. As imagens aparecem pequenas na primeira coluna, sem criar cards duplicados.

No mobile, a entrada e o seletor permanecem em uma coluna e a tabela mantém os dois campos essenciais visíveis, com as bases disponíveis por rolagem horizontal. A hierarquia visual agora se aproxima da planilha original e exige menos decisões do operador.

## Busca de bancos em BOLETO, TED e Cartão

Foi adicionada uma busca no cabeçalho das três telas de seleção de bancos. O filtro ignora diferenças de maiúsculas, minúsculas e acentos, e exibe uma mensagem clara quando não há correspondências. Em desktop, o campo fica alinhado ao cabeçalho; em mobile, ocupa uma linha própria antes da grade de bancos. A busca foi validada visualmente nos três módulos.

## Expansão do Cartão de crédito

A lista enviada foi comparada ao catálogo persistido. Os nomes equivalentes já existentes foram preservados: Pag Bank/PagBank, Banco Votorantim/BV, Banco BTG/BTG, Banco Pan/PAN e Banco BRD Brasília/BRB. Banco do Brasil apareceu duas vezes na lista e foi mantido uma única vez.

Foram adicionados os ausentes `Atacadão`, `Ailos Cooperativa Sicoob` e `Carrefour`, cada um com os provedores padrão do módulo e logo própria. As logos foram preparadas em canvas quadrado com fundo branco, mantendo o mesmo enquadramento dos demais cards. A revisão desktop/mobile confirmou que nomes longos quebram sem sobrepor os elementos.

## Correção da exclusão de bancos no Admin

Foi corrigido um problema de seleção após salvar: o Admin podia restaurar sempre o primeiro banco do BOLETO mesmo quando a edição estava em TED ou Cartão. Agora a seleção atual é preservada por módulo; se o banco removido era o selecionado, o próximo banco é escolhido em ordem alfabética e o primeiro provedor válido é selecionado automaticamente.

A exclusão de bancos do PIX também passou a persistir imediatamente, atualizando `pixByBank` e `catalogBanks`, com confirmação, estado de carregamento, mensagem de sucesso/erro e atualização do catálogo público. Os botões de exclusão foram desabilitados durante operações e quando não há banco válido. Revisão visual desktop/mobile concluída.

## Auditoria completa das abas Admin

PIX, BOLETO, TED e Cartão de crédito usam agora seleção ordenada de bancos, seleção de provedor consistente, ações de adicionar/excluir protegidas por carregamento e confirmação, e mensagens de salvamento alinhadas. Bancos novos nos módulos recebem os provedores padrão da rota selecionada em vez de começar com uma lista vazia. O Cartão, TED e BOLETO passaram a permitir editar a URL da logo do banco com prévia e fallback de iniciais, mantendo o mesmo padrão visual do PIX.

Também foram uniformizados os rótulos “Adicionar provedor” e “Excluir provedor”, a detecção de nomes duplicados ignora diferenças de maiúsculas/minúsculas, e a seleção preserva o módulo atual após atualização. TypeScript, build, 29 testes e revisão visual desktop/mobile do editor compartilhado foram concluídos.

## Inclusão de bancos no TED

Santander e Banco do Brasil foram adicionados ao módulo TED, clonando os provedores padrão da rota existente e ajustando a referência do banco nos PDFs. As logos persistidas reutilizadas foram `/manus-storage/santander_de183532.png` e `/manus-storage/banco-do-brasil_759c4744.png`. A lista pública ficou ordenada como Banco do Brasil, Bradesco e Santander. Revisão desktop/mobile confirmou enquadramento, nomes e busca funcionando.

## Autoria no rodapé

A mensagem “Desenvolvido por: Eduardo Vulcanis” foi aplicada no cartão inferior da barra lateral. A verificação desktop/mobile não mostrou quebra ou sobreposição; em mobile o rodapé fica acessível pelo menu lateral quando aberto.

## Logo Pay+Pros nos Provedores 01

A imagem Pay+Pros foi armazenada em `/manus-storage/pasted_file_H7alL6_image_94e7943b.png` e aplicada ao primeiro provedor de todos os bancos dos catálogos PIX, BOLETO e TED. A verificação persistente confirmou 29 ocorrências no PIX, 30 no BOLETO e 4 no TED. As listas públicas permaneceram ordenadas e os cards continuaram alinhados em desktop; os demais provedores e PDFs não foram alterados.

## Centralização da logo Pay+Pros

O contêiner dos provedores passou a centralizar explicitamente a imagem nos dois eixos e a logo Pay+Pros recebeu um pequeno ajuste vertical de 3px para compensar o espaço interno do arquivo, preservando a proporção. A revisão desktop e mobile em BOLETO e TED confirmou a logo centralizada, sem distorção ou corte, mantendo os demais provedores inalterados.

## Escala e centralização final da logo Pay+Pros

A logo Pay+Pros passou a usar recorte central no próprio quadro branco, sem padding interno, aproximando o resultado da referência enviada: marca maior, centralizada e sem deformação. A revisão em BOLETO e TED confirmou o enquadramento em desktop; os demais módulos compartilham a mesma regra CSS.

## Substituição da imagem Pay+Pros

A nova imagem enviada foi armazenada em `/manus-storage/pasted_file_JanK8t_image_1a7cf841.png` e substituiu a imagem anterior em todos os Provedores 01 de PIX, BOLETO e TED. Foram confirmadas 29 ocorrências no PIX e 34 no conjunto BOLETO/TED. Os seletores CSS foram atualizados para manter o recorte central e o enquadramento ampliado. A revisão visual em BOLETO e TED confirmou a nova marca sem alterar os demais provedores.

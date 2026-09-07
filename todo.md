# Transformação para uso real

- [x] Definir o escopo desta versão: roteamento interno e catálogo persistente, sem executar pagamentos externos sem credenciais de gateway.
- [x] Definir se o login Admin usará o OAuth da plataforma ou credenciais próprias.
- [x] Atualizar o projeto para backend, banco, sessão segura e armazenamento de arquivos.
- [x] Migrar conteúdos de bancos, provedores, limites e PDFs para o catálogo servido pelo backend e inicializado no banco.
- [x] Remover textos, badges e avisos de modo demonstrativo.
- [x] Ligar o console Admin a edição persistente de textos, imagens, arquivos, botões e ordem.
- [x] Proteger rotas e operações administrativas no servidor.
- [x] Validar o contrato OAuth/guard administrativo, logout, catálogo público, edição/upload por APIs protegidas e navegação pública.
- [x] Executar verificação de tipos, testes e build final antes da publicação.

## Admin completo

- [x] Adicionar edição persistente de textos globais, títulos, descrições e mensagens das telas.
- [x] Adicionar gerenciamento de logo, imagens de bancos, provedores e documentos.
- [x] Adicionar edição de bancos, provedores, limites, prioridade e conteúdo do PDF.
- [x] Adicionar gerenciamento de atalhos, ícones, rotas, visibilidade e ordem de todo o menu.
- [x] Adicionar gerenciamento de arquivos e associação de ativos às áreas do site.
- [x] Ligar todas as telas públicas ao conteúdo editável do Admin.
- [x] Criar testes para as novas mutações administrativas e executar validação final.

## PIX por banco e revisão de interações

- [x] Criar configuração persistente independente de provedores, limites, PDF e imagem para cada banco.
- [x] Fazer o clique de cada banco abrir sua própria configuração PIX.
- [x] Permitir editar a configuração PIX de cada banco no Admin.
- [x] Corrigir os botões e rotas sem ação, incluindo atalhos, menu, voltar, troca de provedor, PDF, tema, busca, idioma e notificações.
- [x] Adicionar testes de contrato por banco e ações administrativas principais.
- [x] Executar validação final de tipos, testes, build e navegação pública.

## Admin visual simplificado

- [x] Criar navegação por área de configuração sem edição manual de código ou JSON; campos técnicos ficaram ocultos da interface.
- [x] Adicionar seletor de banco e provedor para o fluxo PIX.
- [x] Criar formulário visual para nome, imagem, limite, prioridade e status do provedor.
- [x] Criar seleção de arquivo para logo, imagem de provedor, imagem de banco e documento.
- [x] Criar formulário visual completo do PDF por banco, incluindo provedor, limites, prioridade e textos do aviso.
- [x] Manter salvamento persistente, estados de salvamento e mensagens de sucesso ou falha para ações visuais.
- [x] Validar usabilidade visual do shell, tipos, testes e build antes do checkpoint.

## Admin guiado e provedores adicionais

- [x] Criar cadastro de novo provedor dentro do banco selecionado.
- [x] Permitir preencher nome, foto, limites, prioridade, etiqueta e informações do PDF do novo provedor.
- [x] Adicionar seleção de foto do novo provedor com opção de troca.
- [x] Separar o Admin em etapas: escolher área, escolher banco, escolher provedor e editar dados.
- [x] Adicionar instruções curtas e estados de validação para usuários iniciantes.
- [x] Permitir editar e remover provedores adicionados, com confirmação antes de excluir.
- [x] Validar persistência do catálogo de provedores, autorização administrativa, tipos e build.
- [x] Executar validação de tipos, testes, build e revisão visual final.

## Fechamento do Admin guiado

- [x] Adicionar campos editáveis de etiqueta e informações completas do PDF dentro do cadastro do provedor novo e existente.
- [x] Testar adicionar, salvar, reler, remover e reler novamente um provedor extra em uma configuração PIX.
- [x] Registrar a revisão do fluxo guiado do Admin e seus estados de validação no código, estados de feedback e build.

## Rotas e PDFs por provedor

- [x] Criar rota pública real e identificador independente para cada provedor dentro de cada banco.
- [x] Associar PDF próprio, título, descrição, limites e textos próprios a cada provedor.
- [x] Fazer cada botão de provedor abrir sua rota pública `/pix/{banco}/{provedor}` e seu documento específico.
- [x] Adicionar no Admin seleção visual de banco e provedor para escolher o PDF editado.
- [x] Permitir alterar arquivo PDF, título, subtítulo, limites, prioridade, rota e textos apresentados por provedor.
- [x] Validar rotas únicas, PDFs individuais, textos, persistência, seleção, upload e renderização direta por URL.
- [x] Executar tipos, testes, build e revisão visual antes do checkpoint.

## Correção: PDF do provedor não atualiza no PIX

- [x] Corrigir associação do upload e do conteúdo PDF ao banco e provedor selecionados.
- [x] Invalidar ou recarregar o catálogo após salvar alterações no Admin.
- [x] Garantir que a rota PIX leia o PDF atualizado do provedor correto.
- [x] Adicionar teste de persistência e leitura do PDF individual atualizado.
- [x] Executar tipos, testes, build e validação visual antes do checkpoint.

## Feedback visual no upload de PDF

- [x] Mostrar animação de carregamento enquanto o PDF é enviado e salvo.
- [x] Mostrar mensagem de sucesso após a associação do PDF ao provedor.
- [x] Mostrar mensagem de erro sem perder o estado do formulário.
- [x] Validar tipos, testes, build e revisão visual do shell após a alteração do Admin.

## Biblioteca de PDFs no Admin

- [x] Listar PDFs enviados com nome do arquivo, data e associação atual de banco/provedor.
- [x] Persistir os metadados dos PDFs enviados para reutilização.
- [x] Adicionar seletor de PDF dentro da edição de cada provedor.
- [x] Trocar o PDF ativo sem novo upload e atualizar a rota PIX correspondente.
- [x] Exibir estado selecionado e feedback de salvamento.
- [x] Validar biblioteca, seleção, persistência da troca em pixByBank, tipos, testes, build e revisão visual do shell.

## Correção de imagem sem src

- [x] Localizar todas as imagens que podem receber URL vazia.
- [x] Aplicar fallback ou renderização condicional para impedir `src=""`.
- [x] Validar console, tipos, testes, build e shell público.

## Validação do warning em produção

- [x] Verificar a URL `/?from_webdev=1` no navegador e confirmar console sem warning de `src=""`.
- [x] Revisar visualmente a entrada protegida do Admin após a correção.

## Bug persistente: PDF atualizado não aparece no PIX público

- [x] Reproduzir a troca do PDF no Admin e a leitura após selecionar banco e provedor no fluxo PIX.
- [x] Corrigir a divergência entre a persistência do PDF, o bootstrap público e a resolução da rota do provedor.
- [x] Adicionar teste de regressão cobrindo Admin → bootstrap público → tela do provedor.
- [x] Validar visualmente o documento atualizado, executar tipos, testes e build.

## Simplificação da área Admin

- [x] Remover campos técnicos, JSONs e controles duplicados que não são necessários ao uso solicitado.
- [x] Reorganizar o Admin em seções curtas: Conteúdo, PIX e Menu.
- [x] Manter no PIX apenas seleção de banco, provedor, dados essenciais, upload/troca de PDF e salvar.
- [x] Validar que a simplificação não remova funções solicitadas nem quebre o fluxo público PIX.

## Validação autenticada e rota do PDF

- [x] Autenticar no Admin, trocar um PDF, salvar e validar no navegador público o arquivo associado ao provedor.
- [x] Cobrir em teste a resolução da rota pública do provedor e o `documentName` atualizado consumido pela tela PIX.
- [x] Revisar visual e funcionalmente o SimpleAdmin autenticado para Conteúdo, PIX e Menu.

## Fechamento da validação do Admin e do cliente

- [x] Adicionar teste de integração/regressão para a resolução da rota pública e para `PdfScreen` usar o `pdf.documentName` atualizado.
- [x] Validar no navegador autenticado as abas Conteúdo e Menu, incluindo salvamento após a simplificação.

## Gestão de provedores e PDFs

- [x] Fortalecer `upsertProvider` no servidor com schema explícito dos campos essenciais e validação/normalização de rota única por banco.
- [x] Adicionar procedimento protegido para excluir provedor com confirmação e limpeza da associação correspondente.
- [x] Adicionar procedimento protegido para excluir PDF enviado e remover associações que apontem para ele.
- [x] Adicionar botões simples no Admin para adicionar/excluir provedor e excluir PDF.
- [x] Cobrir os novos procedimentos com testes de autorização e integridade do catálogo.
- [x] Validar visualmente os controles, executar tipos, testes e build.

## Gestão de bancos PIX

- [x] Adicionar botão e formulário simples para cadastrar banco no catálogo PIX.
- [x] Adicionar botão para excluir banco com confirmação e proteção contra exclusão acidental.
- [x] Garantir que bancos adicionados/removidos sejam persistidos e refletidos no fluxo público.
- [x] Cobrir bancos, provedores e PDFs com testes de integridade, tipos, build e revisão visual.

## Validação autenticada dos controles de catálogo

- [x] Revalidar no navegador autenticado o fluxo completo de banco: adicionar, salvar, recarregar/reabrir Admin e confirmar presença; depois excluir, salvar, recarregar e confirmar ausência.
- [x] Testar exclusão de um PDF selecionado no provedor atual e confirmar após releitura que `documentName` foi limpo e a biblioteca foi atualizada.

## Consistência final do catálogo e releitura

- [x] Fazer o Admin salvar `catalogBanks` e `pixByBank` juntos ao adicionar/remover bancos.
- [x] Adicionar teste de regressão para presença/ausência de banco após releitura do bootstrap e adminData.
- [x] Revalidar após recarregamento a exclusão de PDF associado, confirmando `documentName` vazio e biblioteca atualizada.

## Fechamento da exclusão de PDF

- [x] Adicionar teste de regressão para `deletePdfAsset` confirmar `documentName` limpo após releitura de `adminData`/`bootstrap`.
- [x] Reabrir o Admin autenticado após a exclusão e confirmar visualmente que o PDF não reaparece.

## Bug: bancos do Admin não refletem na aba PIX

- [x] Identificar se a aba PIX usa `catalogBanks`, `pixByBank` ou estado local stale.
- [x] Corrigir invalidação/atualização imediata após adicionar ou remover banco.
- [x] Garantir persistência consistente e leitura correta após recarregar a página.
- [x] Adicionar teste de regressão para adicionar/remover banco e atualizar o fluxo PIX.
- [x] Validar tipos, testes, build e navegação pública antes do checkpoint.

## Ordenação alfanumérica dos bancos

- [x] Ordenar bancos do `0` ao `Z` no catálogo público da aba PIX.
- [x] Ordenar bancos do `0` ao `Z` no seletor do Admin.
- [x] Preservar a ordenação após adicionar/remover banco e recarregar o catálogo.
- [x] Adicionar teste de regressão da ordenação e validar tipos, testes e build.

## Ordem da navegação lateral

- [x] Garantir que Painel seja o primeiro item e PIX o segundo.
- [x] Preservar essa ordem no bootstrap, no Admin e após recarregar.
- [x] Adicionar teste de regressão da ordem do menu e validar tipos, testes e build.

## Destaque de bancos recém-adicionados

- [x] Identificar bancos recém-adicionados de forma persistente no catálogo.
- [x] Exibir etiqueta visual “Novo” e destaque de borda/acento na lista pública PIX.
- [x] Exibir o mesmo destaque no seletor/lista do Admin.
- [x] Preservar ordenação alfabética e validar tipos, testes, build e responsividade.

## Fechamento do destaque de bancos novos

- [x] Testar a persistência de `createdAt` via bootstrap/adminData após salvar e recarregar.
- [x] Adicionar badge visual dedicado para banco novo no Admin, além do texto no seletor.
- [x] Capturar revisão responsiva desktop e mobile do destaque na lista PIX.

## Evidência final do destaque de bancos novos

- [x] Adicionar regressão integrada que salva `createdAt` e relê via `content.bootstrap()` e `content.adminData`.
- [x] Capturar explicitamente `/pix` em viewport desktop e revisar a legibilidade do destaque junto à versão mobile.

## Imagens dos bancos no PIX

- [x] Substituir iniciais por imagem no card público de cada banco.
- [x] Adicionar no Admin seleção/upload de imagem para o banco escolhido.
- [x] Persistir `bankAssets` e atualizar o cache público após salvar.
- [x] Manter fallback visual para bancos sem imagem e impedir `src` vazio.
- [x] Adicionar testes e validar tipos, build, desktop/mobile e publicação.

## Evidência final das imagens de bancos

- [x] Adicionar regressão para persistência e releitura de `bankAssets` via `adminData` e `bootstrap`.
- [x] Validar autenticado o upload de imagem de banco e sua exibição na aba PIX após recarregar.
- [x] Revisar mobile após configurar uma imagem real de banco.

## Expansão de rotas: BOLETO, TED e Cartão de crédito

- [x] Definir e persistir configurações independentes para BOLETO, TED e Cartão de crédito.
- [x] Criar fluxo público funcional para cada área com seleção de opções, limites, prioridade e documento.
- [x] Criar rotas próprias para as opções de BOLETO, TED e Cartão de crédito.
- [x] Permitir upload, troca e visualização de documentos específicos por opção.
- [x] Adicionar no Admin visual seleção da área, opção e campos editáveis sem JSON.
- [x] Permitir adicionar/remover opções e editar nome, imagem, limites, prioridade, rota e textos no Admin.
- [x] Adicionar testes de persistência, autorização, rotas e documentos das três áreas.
- [x] Revisar responsividade e concluir tipos, testes, build e publicação.

## Correção estrutural: fluxo por banco e provedor nos módulos

- [x] Modelar catálogos independentes de bancos por módulo: BOLETO, TED e Cartão.
- [x] Modelar provedores independentes por banco em cada módulo, com limites, prioridade, imagem, rota e PDF.
- [x] Implementar seleção pública Banco -> Provedor -> PDF em BOLETO, TED e Cartão.
- [x] Criar rotas públicas individuais por módulo, banco e provedor.
- [x] Expandir o Admin visual para selecionar módulo, banco e provedor e editar cada configuração sem JSON.
- [x] Permitir adicionar/remover bancos e provedores nos três módulos, com persistência e associação de PDFs.
- [x] Adicionar testes específicos e revisar responsividade dos fluxos completos antes da publicação.

## Ajustes finais de navegação e QA

- [x] Fazer as abas e atalhos BOLETO, TED e Cartão abrirem diretamente suas listas de bancos.
- [x] Validar a navegação completa por clique: módulo -> banco -> provedor -> PDF.
- [x] Revisar novamente em mobile bancos, provedores e PDF de BOLETO, TED e Cartão após a correção final.

## Evidência final de fluxo

- [x] Executar por clique o fluxo BOLETO/TED/Cartão: módulo, banco, provedor e PDF.
- [x] Capturar as telas intermediárias de provedores dos três módulos em mobile.

## Validação ao vivo pendente

- [x] Confirmar clique real de banco e provedor nos três módulos.
- [x] Registrar a sequência completa por clique até o PDF final.
- [x] Corrigir ou confirmar o comportamento das URLs publicadas `/boleto`, `/ted`, `/cartao` e `/modulo/{banco}`.

## Atualização de logos dos bancos

- [x] Inventariar `LOGODEBANCOS.zip` e mapear os nomes dos arquivos aos bancos do catálogo.
- [x] Identificar bancos sem logo e obter apenas fontes oficiais ou confiáveis quando necessário.
- [x] Preparar e armazenar logos válidas para uso no projeto.
- [x] Associar as logos aos bancos em PIX, BOLETO, TED e Cartão de crédito.
- [x] Validar visualmente desktop/mobile, persistência e publicar a atualização.

## Gestão e apresentação visual das logos

- [x] Adicionar no Admin seleção de banco, prévia e upload/substituição de logo.
- [x] Persistir a nova logo e refletir a alteração nas quatro áreas de pagamento.
- [x] Padronizar o contêiner das imagens com tamanho uniforme e bordas arredondadas.
- [x] Adicionar hover/animação suave nos cards e logos dos bancos.
- [x] Validar Admin, persistência, desktop/mobile e publicar a atualização.

- [x] Aumentar o limite de payload da configuração para suportar `paymentModules` com logos sem falhar nos testes administrativos.

## Fechamento da melhoria de logos

- [x] Fazer upload funcional de uma nova logo no Admin e confirmar a persistência após recarregar.
- [x] Confirmar a logo atualizada nas quatro áreas e publicar um novo checkpoint.

## Recorte e ajuste de logos

- [x] Adicionar prévia da imagem selecionada antes do upload.
- [x] Implementar recorte quadrado e ajuste automático de enquadramento.
- [x] Permitir cancelar ou confirmar o recorte antes de persistir a logo.
- [x] Validar o fluxo no Admin em desktop/mobile e publicar a melhoria.

## Correções de navegação e identidade visual

- [x] Corrigir o retorno dos provedores para impedir que uma navegação atrasada restaure a tela anterior.
- [x] Padronizar o enquadramento das logos com área uniforme e ajuste consistente.
- [x] Aplicar cores neon distintas aos atalhos PIX, BOLETO, TED e Cartão de crédito no painel.
- [x] Validar navegação, logos e cores em desktop/mobile e publicar a correção.

## Abas independentes no Admin

- [x] Criar abas próprias no topo para BOLETO, TED e Cartão de crédito.
- [x] Remover a necessidade de escolher a área em um seletor interno para editar cada módulo.
- [x] Preservar bancos, provedores, imagens, limites, PDFs e salvamento independente por aba.
- [x] Validar a navegação das abas em desktop/mobile e publicar a reorganização.

## Refinamento visual de neon e logos

- [x] Revisar consistência das cores neon do painel inicial.
- [x] Refinar enquadramento e tamanho uniforme das logos nos cards das quatro rotas.
- [x] Validar desktop/mobile e publicar o refinamento visual.

## Indicador de navegação ativa

- [x] Mover a bolinha verde para a rota atualmente selecionada.
- [x] Destacar visualmente o item ativo na barra lateral com fundo, borda e cor do ícone.
- [x] Validar navegação e estado ativo em desktop/mobile e publicar a melhoria.

## Padronização visual dos editores Admin

- [x] Igualar a estrutura de cabeçalho, seletores e ações dos módulos ao formato do PIX.
- [x] Organizar campos de banco, provedor, imagem, limites, prioridade e documento na mesma hierarquia visual.
- [x] Garantir que salvamento e edição continuem independentes por módulo.
- [x] Validar desktop/mobile e publicar a padronização.

## Auditoria técnica completa

- [x] Revisar arquitetura, tipos, rotas, estado e logs do frontend e backend.
- [x] Identificar e corrigir bugs funcionais, condições de corrida e inconsistências de persistência.
- [x] Simplificar duplicações no Home/Admin sem alterar o comportamento público.
- [x] Padronizar loading, sucesso, erro, textos e acessibilidade.
- [x] Executar testes, build, revisão visual desktop/mobile e publicar a versão auditada.

### Achados da auditoria

- [x] Corrigir exclusão de PDFs para limpar também referências em BOLETO, TED e Cartão.
- [x] Centralizar o parser de rotas para evitar duplicação entre o carregamento inicial e o botão voltar.
- [x] Fazer rotas diretas como /admin, /calculadora e /noticias restaurarem a tela correta após recarregar.
- [x] Corrigir inconsistências de textos, fallbacks e imagens entre PIX e os módulos.
- [x] Adicionar regressões para exclusão cross-module e restauração de rotas diretas.

## Correção do menu lateral recolhido

- [x] Inspecionar o botão e os estilos de recolhimento/expansão da barra lateral.
- [x] Garantir um controle visível e acessível para expandir o menu novamente.
- [x] Validar desktop/mobile, tipos, testes e publicação.

## Calculadora baseada em planilha

- [x] Analisar calculadora.xlsx, incluindo fórmulas, abas e células ocultas.
- [x] Modelar entradas, resultados e regras editáveis da calculadora.
- [x] Persistir as regras e criar uma aba Calculadora no Admin sem edição de código.
- [x] Implementar a calculadora pública equivalente à planilha.
- [x] Adicionar testes de fórmulas, persistência e validação de entradas.
- [x] Validar desktop/mobile e publicar a calculadora.

## Correção da calculadora bidirecional

- [x] Revisar o modelo atual e alinhar a direção real/dólar ao pedido.
- [x] Implementar entrada em BRL com resultado em USD por provedor.
- [x] Implementar entrada em USD com resultado em BRL por provedor.
- [x] Exibir somente resultados e bases US$ 100, 200, 500 e 1.000, sem cotação/taxa.
- [x] Mostrar imagens dos provedores e permitir sua edição no Admin.
- [x] Validar cálculos, testes, desktop/mobile e publicar a correção.

## Simplificação visual da calculadora

- [x] Reproduzir a hierarquia simples da planilha em uma tela única.
- [x] Remover cards, textos e resultados duplicados da calculadora pública.
- [x] Organizar entrada, provedor, resultado e bases em uma tabela objetiva.
- [x] Simplificar o Admin para editar somente campos necessários.
- [x] Validar entendimento, responsividade, testes e publicar a nova versão.

## Verificação da edição visual do Painel

- [x] Confirmar a intenção da remoção dos contadores no Painel.
- [x] Remover resíduos de markup vazio se necessário.
- [x] Validar layout, testes e publicar novo checkpoint.

## Verificação das edições textuais do Painel

- [x] Conferir os textos aplicados no título, descrição e atalhos do Painel.
- [x] Corrigir manualmente o rótulo da seção para “Opções de pagamento:”.
- [x] Validar layout, testes e publicar novo checkpoint.

## Busca de bancos em BOLETO, TED e Cartão

- [x] Localizar a lista pública de bancos dos três módulos.
- [x] Adicionar campo de busca e filtrar por nome.
- [x] Exibir estado vazio quando não houver correspondências.
- [x] Validar desktop/mobile, testes e publicar.

## Bancos adicionais no Cartão de crédito

- [x] Comparar a lista solicitada, normalizando nomes e removendo duplicados.
- [x] Adicionar ao Cartão os bancos ausentes com configuração inicial de provedores.
- [x] Associar logos correspondentes e padronizar o enquadramento das imagens.
- [x] Validar catálogo, busca, responsividade, testes e publicar.

## Correção da exclusão de bancos no Admin

- [x] Revisar seleção de módulo, banco e estado dos botões de exclusão.
- [x] Corrigir confirmação, seleção após exclusão e estados de carregamento.
- [x] Garantir sincronização das listas públicas após remover banco.
- [x] Validar desktop/mobile, testes e publicar.

## Auditoria completa das abas Admin

- [x] Comparar PIX, BOLETO, TED e Cartão em seleção, ações e campos editáveis.
- [x] Corrigir inconsistências de estado, persistência, uploads, PDFs e mensagens.
- [x] Padronizar visual e acessibilidade dos quatro editores.
- [x] Validar fluxos públicos, desktop/mobile, testes e publicar.

## Bancos adicionais no TED

- [x] Conferir se Santander e Banco do Brasil já existem no TED e localizar suas logos.
- [x] Adicionar os bancos ausentes com provedores padrão e imagens existentes.
- [x] Validar ordenação, busca, persistência, visual e publicar.

## Autoria no rodapé da barra lateral

- [x] Confirmar o texto “Desenvolvido por: Eduardo Vulcanis”.
- [x] Validar desktop/mobile, tipos e testes.
- [x] Publicar novo checkpoint.

## Logo Pay+Pros no Provedor 01

- [x] Confirmar a referência da imagem enviada e a estrutura dos provedores.
- [x] Associar a imagem ao Provedor 01 de todos os bancos em PIX, BOLETO e TED.
- [x] Validar exibição nos três módulos, desktop/mobile, testes e publicar.

## Centralização da logo Pay+Pros

- [x] Localizar o contêiner e as regras da imagem de provedor.
- [x] Centralizar a logo vertical e horizontalmente sem deformação.
- [x] Validar desktop/mobile, testes e publicar.

## Ajuste final de escala da logo Pay+Pros

- [x] Conferir o enquadramento atual da marca dentro do card.
- [x] Ampliar a logo e centralizar o conjunto visual sem deformação.
- [x] Validar desktop/mobile, testes e publicar.

## Substituição da imagem Pay+Pros

- [x] Armazenar a nova imagem enviada.
- [x] Atualizar o Provedor 01 de PIX, BOLETO e TED para a nova referência.
- [x] Validar centralização, desktop/mobile, testes e publicar.

## Renomeação do Provedor 01 para PAYPROS

- [x] Conferir ocorrências do Provedor 01 em PIX, BOLETO e TED.
- [x] Renomear o provedor e os textos derivados para PAYPROS em todos os bancos.
- [x] Validar rotas, PDFs, telas, testes e publicar.

## Nova imagem do PAYPROS

- [x] Armazenar a nova imagem enviada do PAYPROS.
- [x] Atualizar a imagem do PAYPROS em todos os bancos e módulos.
- [x] Validar enquadramento, telas, testes e publicar.

## Correção do recorte da imagem do PAYPROS

- [x] Remover a borda preta e preparar uma versão limpa da imagem.
- [x] Reaplicar a imagem corrigida em todos os bancos e abas.
- [x] Validar o enquadramento, executar testes e publicar.

## Limites destacados do PAYPROS

- [x] Conferir os limites atuais do PAYPROS em PIX, BOLETO, TED e Cartão.
- [x] Atualizar todos os bancos para 10.000 USD por transação e Ilimitado por dia.
- [x] Destacar visualmente o limite diário e validar testes e publicação.

## Provedor 02 PIX como LUXTAK

- [x] Conferir nome, imagem e limites atuais do Provedor 02 em todos os bancos PIX.
- [x] Renomear o Provedor 02 para LUXTAK e ajustar o limite para 2.500 USD por transação.
- [x] Corrigir o recorte da imagem, validar o catálogo PIX e publicar.

## Provedor 03 PIX como RAPYD

- [x] Conferir nome, imagem e limites atuais do Provedor 03 em todos os bancos PIX.
- [x] Renomear o Provedor 03 para RAPYD e ajustar o limite para 9.000 USD por transação.
- [x] Corrigir o recorte da imagem, validar o catálogo PIX e publicar.

## Remoção do resumo de limites

- [x] Localizar os blocos de resumo nas telas de provedores PIX, BOLETO e TED.
- [x] Remover os blocos e preservar os limites nos cards individuais.
- [x] Validar o espaçamento, executar testes e publicar.

## Provedor 02 BOLETO como SAFETYPAY

- [x] Conferir nome, imagem e limites atuais do Provedor 02 em todos os bancos BOLETO.
- [x] Renomear o Provedor 02 para SAFETYPAY e ajustar 9.000 USD por transação e por dia.
- [x] Corrigir o recorte da imagem, validar o catálogo BOLETO e publicar.

## Remoção do segundo provedor TED

- [x] Conferir a quantidade e os identificadores dos provedores TED.
- [x] Remover o segundo provedor de todos os bancos TED.
- [x] Validar a tela TED, rotas e PDFs, executar testes e publicar.

## Sinalização de baixa prioridade do SAFETYPAY

- [x] Conferir o campo de prioridade do SAFETYPAY nos bancos BOLETO.
- [x] Aplicar borda laranja e o rótulo BAIXA PRIORIDADE nos cards do SAFETYPAY.
- [x] Validar todos os bancos BOLETO, executar testes e publicar.

## Limite diário laranja do SAFETYPAY

- [x] Aplicar a mesma paleta laranja do SAFETYPAY ao indicador de limite diário.
- [x] Validar BOLETO, executar testes e publicar.

## SAFETYPAY como quarto provedor PIX

- [x] Conferir a estrutura atual dos provedores PIX e os dados do SAFETYPAY no BOLETO.
- [x] Adicionar SAFETYPAY como quarto provedor em todos os bancos PIX com baixa prioridade.
- [x] Validar a rota e o PDF, executar testes e publicar.

## Correção do destaque laranja do SAFETYPAY no PIX

- [x] Verificar por que o card do SAFETYPAY no PIX não recebeu o destaque completo.
- [x] Aplicar borda, fundo, rótulo e limite diário em laranja.
- [x] Validar PIX, executar testes e publicar.

## LOCAL PAYMENT SOLUTIONS exclusivo WBS no PIX

- [x] Preparar e armazenar a imagem enviada com enquadramento padronizado.
- [x] Adicionar LOCAL PAYMENT SOLUTIONS logo abaixo do PAYPROS em todos os bancos PIX.
- [x] Aplicar 5.000 USD por transação, Ilimitado por dia, EXCLUSIVO WBS e destaque laranja.
- [x] Validar rota, PDF, testes e publicar.

## Status operacional dos provedores

- [x] Verificar a estrutura atual dos provedores e dos editores Admin.
- [x] Adicionar controle rápido Ativo/Fora do ar persistido para PIX, BOLETO e TED.
- [x] Exibir FORA DO AR em vermelho nas telas públicas e preservar o clique/rota.
- [x] Validar Admin, PIX, BOLETO e TED, executar testes e publicar.

## Status global por módulo

- [x] Corrigir o fluxo para não limitar o status ao banco selecionado.
- [x] Aplicar Ativo/Fora do ar em todos os bancos do módulo PIX, BOLETO ou TED escolhido.
- [x] Validar persistência, telas públicas, testes e publicação.

## Aba exclusiva de status no Admin

- [x] Criar uma aba Status dos provedores no Admin.
- [x] Mover para ela os controles Ativo/Fora do ar de PIX, BOLETO e TED.
- [x] Remover o controle duplicado das abas de configuração e validar todos os módulos.

## Refinamento visual da aba Status

- [x] Simplificar a composição e reduzir a sensação de confusão.
- [x] Reorganizar seletores, estado atual e ações em uma hierarquia clara.
- [x] Validar responsividade, testes e publicação.

## Primeiro provedor Cartão como CARTÃO AMARELO

- [x] Preparar e armazenar a nova imagem com recorte limpo.
- [x] Renomear o primeiro provedor para CARTÃO AMARELO em todos os bancos Cartão.
- [x] Atualizar textos derivados, validar rotas, testes e publicar.

## Segundo provedor Cartão como GPAY / APPLE PAY

- [x] Preparar e armazenar a nova imagem com recorte limpo.
- [x] Renomear o segundo provedor em todos os bancos Cartão.
- [x] Aplicar 10.000 USD por transação, EXCLUSIVO WBS e destaque laranja.
- [x] Atualizar textos derivados, validar rotas, testes e publicar.

## Busca e quantidade de bancos padronizadas

- [x] Revisar a posição atual do campo Buscar banco em PIX, BOLETO, TED e Cartão.
- [x] Aplicar um cabeçalho visual único com busca e contador de bancos disponíveis.
- [x] Validar filtros, responsividade, testes e publicar.

## Padronização visual das imagens dos bancos

- [x] Auditar os logos atuais e identificar recortes, margens e proporções inconsistentes.
- [x] Aplicar um padrão único de enquadramento, tamanho, fundo e alinhamento em PIX, BOLETO, TED e Cartão.
- [x] Validar visualmente os quatro módulos, executar testes e publicar.

## Refação estética dos logos dos bancos

- [x] Auditar os assets atuais e separar logos com margens, escala ou recorte inadequados.
- [x] Refazer ou tratar os logos problemáticos preservando as marcas e aplicar um padrão estético único.
- [x] Reaplicar nas quatro abas, validar visualmente, executar testes e publicar.

## Destaque da assinatura do rodapé

- [x] Dar mais destaque visual a “Desenvolvido por: Eduardo Vulcanis”, preservando contraste, hierarquia e responsividade.
- [x] Validar a alteração visual, executar testes e publicar.

## Verificação das edições visuais recentes

- [x] Confirmar o texto do rodapé como “TL METODOS DE PAGO” sob o nome Eduardo Vulcanis.
- [x] Confirmar a redução do tamanho tipográfico do botão e rótulo “Recolher menu” para 18px.
- [x] Validar testes, build e revisão visual do painel.

## Revisão estética ampla do dashboard

- [x] Auditar hierarquia visual, contraste, espaçamento e destaque das ações principais.
- [x] Refinar layout, tipografia, estados de interação e cartões de rotas.
- [x] Validar desktop/mobile, executar testes e publicar a revisão estética.

## Diferenciação visual das opções de pagamento

- [x] Remover os blocos Rota principal, Status e Provedor prioritário da tela inicial.
- [x] Aplicar cores e destaques distintos para PIX, BOLETO, TED e Cartão de crédito.
- [x] Validar visualmente, executar testes e publicar a alteração.

## Central de Notícias e notificações

- [x] Persistir notícias com título, mensagem, tipo, módulo, provedor e data/hora.
- [x] Exibir notícias públicas com estados de comunicado, fora do ar e restabelecido.
- [x] Criar aba Notícias no Admin para publicar e excluir registros sem editar código.
- [x] Integrar badge vermelho no sino e marcar notícias como vistas ao abrir as notificações.
- [x] Adicionar testes do contrato de notícias, revisar desktop/mobile e validar build.

## Verificação da edição do painel inicial

- [x] Confirmar “Escolha seu Metodos de Pagamento!” com contraste branco e status “Online”.
- [x] Confirmar “Opções de deposito:” e remoção da descrição do cabeçalho.
- [x] Validar testes, build e revisão visual do painel.

## Prévia suspensa de notificações

- [x] Criar menu suspenso no sino com as últimas notícias e status pendente.
- [x] Permitir abrir uma notícia específica ou acessar a Central completa pelo menu.
- [x] Validar fechamento, responsividade, leitura, testes e publicação.

## PDFs duplos por provedor na aba PIX
- [x] Adicionar campos independentes “Como Gerar” e “Como Pagar” para cada provedor PIX.
- [x] Fazer os botões públicos abrirem o PDF designado de cada provedor.
- [x] Permitir upload, substituição, seleção e exclusão dos dois PDFs no Admin PIX.
- [x] Simplificar a organização do Admin PIX, removendo controles repetidos.
- [x] Validar autorização, persistência, responsividade, testes e publicação.

## Verificação: botões duplos do PIX não encontrados pelo usuário
- [x] Reproduzir o fluxo público PIX até a tela do provedor e confirmar a presença dos botões “Como Gerar” e “Como Pagar”.
- [x] Identificar se os botões estavam ausentes na implementação pública publicada, embora os campos existissem no Admin/backend.
- [x] Corrigir a renderização ou o layout dos dois botões, inserindo-os no painel lateral da tela final do provedor PIX.
- [x] Adicionar ou atualizar a cobertura de regressão existente da rota pública PIX e validar a compilação da tela corrigida.
- [x] Validar novamente no navegador local, executar 35 testes e concluir o build de produção antes do checkpoint.

## Melhoria: visualização interna e seletor dos PDFs PIX
- [x] Alternar “Como Gerar” e “Como Pagar” dentro do visualizador da própria tela, sem abrir nova aba.
- [x] Destacar claramente o tutorial atualmente selecionado em todos os bancos e provedores PIX.
- [x] Remover o botão “Concluir visualização” da tela final do PIX.
- [x] Garantir estados adequados quando um dos PDFs ainda não estiver configurado.
- [x] Atualizar testes, validar responsividade, executar build e publicar checkpoint.

## Associação global dos PDFs “Como Gerar” PIX
- [x] Validar os cinco arquivos enviados e mapear cada nome ao provedor correspondente.
- [x] Enviar os PDFs ao armazenamento do projeto usando o fluxo oficial de assets.
- [x] Associar PAYPROS, LUXTAK, LOCAL PAYMENT SOLUTIONS, RAPYD e SAFETYPAY em todos os bancos PIX.
- [x] Confirmar persistência no Admin e no catálogo público, sem alterar os PDFs “Como Pagar”.
- [x] Validar visualização pública em múltiplos bancos, executar 35 testes, build e publicar checkpoint.

## Associação dos PDFs “Como Pagar” por banco PIX
- [x] Verificar a disponibilidade e integridade de PIXMERCADOPAGO, PIXNUBANK, PIXPICPAY, PIXSANTANDER, PIXCAIXA, PIXBRADESCO e PIXITAU.
- [x] Reenviar os arquivos que não chegaram inicialmente e confirmar os sete PDFs válidos no sandbox.
- [x] Associar cada PDF ao banco correspondente no campo “Como Pagar” de todos os provedores daquele banco PIX.
- [x] Confirmar que os PDFs “Como Gerar” permanecem inalterados.
- [x] Validar visualização interativa no Itaú, executar testes/build e publicar checkpoint.

## Tutoriais duplos na aba BOLETO
- [x] Normalizar campos independentes `generateDocumentName` e `payDocumentName` para todos os bancos e provedores BOLETO.
- [x] Adicionar no Admin BOLETO campos e uploads separados para “Como Gerar” e “Como Pagar”.
- [x] Atualizar o visualizador público BOLETO para alternar os dois PDFs dentro do site e destacar o tutorial selecionado.
- [x] Manter o fluxo de TED e Cartão compatível com o documento único existente.
- [x] Validar fluxo público no Itaú, Admin BOLETO, 35 testes e build de produção.

## Refinamento visual e seleção lateral da aba BOLETO
- [x] Reproduzir e corrigir a barra lateral para que somente o módulo ativo permaneça destacado nas rotas BOLETO, banco e provedor.
- [x] Ajustar a tela pública BOLETO para seguir o padrão visual da aba PIX, incluindo cards, espaçamento, cabeçalho e painel de tutoriais.
- [x] Validar visualmente BOLETO, PIX e TED, executar 35 testes/build e publicar checkpoint.

## Tutoriais duplos na aba TED
- [x] Normalizar campos independentes `generateDocumentName` e `payDocumentName` para bancos e provedores TED.
- [x] Adicionar no Admin TED campos e uploads separados para “Como Gerar” e “Como Pagar”.
- [x] Atualizar o visualizador público TED para alternar os dois PDFs dentro do site e destacar o tutorial selecionado.
- [x] Preservar a compatibilidade das demais rotas e do estado ativo da barra lateral.
- [x] Validar TED, executar 35 testes/build e publicar checkpoint.

## Três etapas do Cartão Amarelo
- [x] Modelar três documentos independentes no provedor CARTÃO AMARELO: “PREENCHER OS DADOS”, “GERAR VIRTUAL” e “AVISO VIAGEM OU DE COMPRA”.
- [x] Adicionar no Admin Cartão os campos, seleção e upload separados das três etapas.
- [x] Atualizar o visualizador público Cartão com os três botões, seleção destacada e visualização interna.
- [x] Aplicar a configuração em todos os bancos que possuem CARTÃO AMARELO, preservando os demais provedores.
- [x] Validar Cartão, 35 testes/build e publicar checkpoint.

## Simplificação do Admin de pagamentos
- [x] Auditar e mapear os controles confusos ou repetidos nas seções PIX, BOLETO, TED e Cartão.
- [x] Criar uma navegação guiada com etapas claras: módulo, banco, provedor, documentos e salvar.
- [x] Separar visualmente configurações gerais, dados do provedor, documentos e ações destrutivas.
- [x] Reduzir botões repetidos e melhorar estados de seleção, carregamento, sucesso e erro.
- [x] Validar usabilidade desktop/mobile, preservar funções existentes, executar 35 testes/build e publicar checkpoint.

## Segunda reformulação do Admin — concluída
- [x] Reduzir a quantidade de conteúdo visível simultaneamente nas telas PIX, BOLETO, TED e Cartão.
- [x] Criar uma seleção guiada de módulo, banco e provedor com resumo da rota atual.
- [x] Transformar a escolha de PDFs em cartões simples com nome, status, seleção, upload e remoção de vínculo.
- [x] Unificar a seleção de PDFs nos documentos duplos do PIX/BOLETO/TED e nas três etapas do Cartão Amarelo.
- [x] Validar usabilidade desktop/mobile, preservar funções, executar 35 testes/build e publicar checkpoint.

## Revisão técnica e estabilidade
- [x] Auditar logs, tipos, build e trechos frágeis do Admin.
- [x] Corrigir erros residuais, variáveis CSS inconsistentes e código temporário ou não utilizado.
- [x] Fortalecer a cobertura dos fluxos administrativos e de documentos.
- [x] Validar rotas públicas e administrativas, testes/build e publicar checkpoint.

## Padronização visual dos módulos no Admin
- [x] Comparar a organização do PIX com BOLETO, TED e Cartão.
- [x] Criar cartões e seletores de documentos reutilizáveis para os módulos.
- [x] Aplicar a estética PIX em BOLETO, TED e Cartão, incluindo as três etapas do Cartão Amarelo.
- [x] Validar desktop/mobile, 37 testes/build e publicar checkpoint.

## Busca de PDFs no Admin
- [x] Adicionar campo de busca por nome nos documentos PIX.
- [x] Aplicar o mesmo filtro nos documentos de BOLETO, TED e Cartão.
- [x] Validar a busca, 37 testes/build e publicar checkpoint.

## Aba Instabilidade e Downdetector
- [x] Avaliar as formas permitidas de integração do Downdetector.
- [x] Criação da nova aba lateral Instabilidade cancelada conforme solicitado pelo usuário.
- [x] Implementação de visualização ou integração cancelada conforme solicitado pelo usuário.
- [x] Encerrar a solicitação sem alterar a navegação nem publicar uma integração do Downdetector.

## Tutoriais BOLETO — Como Gerar
- [x] Converter os tutoriais PAYPROS e SAFETYPAY de geração de boleto para PDF.
- [x] Enviar os PDFs ao armazenamento de documentos do MTDP BOX.
- [x] Associar o PDF PAYPROS e o PDF SAFETYPAY ao botão Como Gerar de todos os bancos em BOLETO.
- [x] Validar os vínculos públicos, 38 testes/build e publicar checkpoint.

## Tutorial TED — PAYPROS
- [x] Examinar o material enviado e estruturar o passo a passo de geração de TED.
- [x] Criar o PowerPoint seguindo o padrão visual dos tutoriais de BOLETO e destacando TED na capa.
- [x] Validar e entregar o tutorial de TED em arquivo separado.

## Tutorial TED — Como Gerar no site
- [x] Converter o tutorial PAYPROS de geração de TED para PDF.
- [x] Enviar o PDF ao armazenamento de documentos do MTDP BOX.
- [x] Associar o PDF ao botão Como Gerar da PAYPROS em todos os bancos TED.
- [x] Validar os vínculos públicos, 39 testes/build e publicar checkpoint.

## Tutorial Cartão Amarelo — Preencher os Dados
- [x] Estruturar os oito passos de preenchimento do cartão.
- [x] Criar o PowerPoint com a identidade MTDP BOX e destaque para Cartão Amarelo.
- [x] Validar e entregar o tutorial em arquivo separado.

## Simplificação do tutorial Cartão Amarelo
- [x] Reduzir o tutorial para dois slides objetivos.
- [x] Reunir o preenchimento e a confirmação final em instruções fáceis de acompanhar.
- [x] Validar e entregar a versão simplificada.

## Tutorial Cartão Amarelo — Preencher os Dados no site
- [x] Converter o tutorial simplificado para PDF.
- [x] Enviar o PDF ao armazenamento de documentos do MTDP BOX.
- [x] Associar o PDF à etapa Preencher os Dados em todos os provedores Cartão Amarelo.
- [x] Validar os vínculos públicos, 40 testes/build e publicar checkpoint.

## Tutoriais TED por banco
- [x] Examinar a pasta TEDBANCOS e identificar os três roteiros de banco.
- [x] Criar um PowerPoint TED separado para cada banco no padrão MTDP BOX.
- [x] Validar e entregar os três tutoriais independentes.

## Tutoriais TED — Como Pagar por banco
- [x] Converter os tutoriais de Banco do Brasil, Bradesco e Santander para PDF.
- [x] Enviar os três PDFs ao armazenamento de documentos do MTDP BOX.
- [x] Associar cada PDF ao botão Como Pagar do provedor TED no banco correspondente.
- [x] Validar os três vínculos públicos, 41 testes/build e publicar checkpoint.

## Remoção de GPAY / APPLE PAY no Cartão
- [x] Confirmar todas as ocorrências de GPAY / APPLE PAY nos bancos de Cartão de crédito.
- [x] Remover o provedor e os vínculos correspondentes em todos os bancos.
- [x] Validar o catálogo restante, 42 testes/build e publicar checkpoint.

## Tutoriais da pasta COMPLETOS
- [x] Extrair a pasta, identificar todos os bancos e revisar as imagens marcadas em vermelho.
- [x] Criar um PowerPoint independente para cada banco seguindo o padrão MTDP BOX.
- [x] Validar e entregar todos os tutoriais separados.

## Tutoriais PIX — Como Pagar por banco
- [x] Confirmar os bancos correspondentes e a cobertura de provedores PIX.
- [x] Converter os 12 tutoriais bancários para PDF e enviar os arquivos ao armazenamento.
- [x] Substituir o PDF Como Pagar de todos os provedores PIX nos bancos correspondentes.
- [x] Validar os vínculos públicos, testes/build e publicar checkpoint.

## Conferência de cobertura PIX — Como Pagar
- [x] Identificar e informar os bancos PIX que ainda não possuem PDF em Como Pagar.

## PDFs Cartão Amarelo — Gerar Virtual
- [x] Inventariar os PDFs enviados e mapear cada arquivo ao banco correspondente.
- [x] Enviar os documentos ao armazenamento e vinculá-los a Gerar Virtual do Cartão Amarelo.
- [x] Validar os vínculos no catálogo, no visualizador público, testes/build e publicar checkpoint.

## PDFs Cartão Amarelo — Aviso Viagem ou de Compra
- [x] Inventariar os PDFs enviados e mapear cada arquivo ao banco correspondente.
- [x] Enviar os documentos ao armazenamento e vinculá-los a Aviso Viagem ou de Compra do Cartão Amarelo.
- [x] Validar os vínculos no catálogo, no visualizador público, testes/build e publicar checkpoint.

## Nova etapa Cartão Amarelo — Autenticação
- [x] Adicionar o campo de documento Autenticação ao catálogo persistente do Cartão Amarelo.
- [x] Exibir e configurar o botão Autenticação no visualizador público e no Admin para todos os bancos.
- [x] Validar persistência, interface, testes/build e publicar checkpoint.

## PDFs Cartão Amarelo — Autenticação
- [x] Inventariar os PDFs enviados e mapear cada arquivo ao banco correspondente.
- [x] Enviar os documentos ao armazenamento e vinculá-los à etapa Autenticação do Cartão Amarelo.
- [x] Validar os vínculos no catálogo, no visualizador público, testes/build e publicar checkpoint.

## Correção Cartão Amarelo — Gerar Virtual
- [x] Identificar os vínculos Gerar Virtual que causam AccessDenied.
- [x] Corrigir as referências de PDF e registrar os ativos com URLs acessíveis.
- [x] Validar o visualizador interno, testes/build e publicar checkpoint.

## Auditoria preventiva — URLs de PDFs
- [x] Identificar referências de PDF com espaços em PIX, BOLETO, TED e Cartão de crédito.
- [x] Reenviar documentos com nomes compatíveis e substituir os vínculos afetados.
- [x] Validar catálogo, visualizadores, testes/build e publicar checkpoint.

## Calculadora — logos dos provedores
- [x] Inventariar as logos enviadas e mapear cada arquivo ao provedor correspondente.
- [x] Atualizar as imagens dos provedores e ajustar seu enquadramento visual na Calculadora.
- [x] Validar a Calculadora em desktop/mobile, testes/build e publicar checkpoint.

## Aviso operacional — PIX
- [x] Adicionar aviso destacado sobre SafetyPay antes da lista de bancos PIX.
- [x] Validar o aviso em desktop/mobile, testes/build e publicar checkpoint.

## Tutoriais PIX por banco — reconstrução
- [x] Inventariar as pastas, imagens e instruções do arquivo COMPLETOS.zip.
- [x] Definir os roteiros individuais e reconstruir um PowerPoint por banco no padrão MTDP BOX.
- [x] Revisar e entregar os arquivos gerados.

## PDFs PIX — Como Pagar por banco
- [x] Exportar os 12 tutoriais reconstruídos para PDF.
- [x] Enviar os PDFs ao armazenamento e associar cada um ao banco correspondente em todos os provedores PIX.
- [x] Validar os 60 vínculos, o visualizador interno, testes/build e publicar checkpoint.


## Reconstrução visual — tutoriais PIX no padrão PAYPROS
- [x] Analisar o padrão visual PAYPROS e definir a nova composição dos tutoriais.
- [x] Refazer os 12 PowerPoints com layouts mais limpos, imagens maiores e textos reduzidos.
- [x] Exportar os novos PDFs, substituir os 60 vínculos Como Pagar e validar/publicar.


## Revisão visual dos tutoriais PIX

- [x] Corrigir os 11 tutoriais PIX restantes para seguir exatamente o padrão visual legível do Banco do Brasil, incluindo paleta, contraste, tipografia e enquadramento.
- [x] Validar ausência de textos ilegíveis e inconsistências de cores nos decks PIX corrigidos.
- [x] Reapresentar os 12 tutoriais PIX após a revisão visual.

## Correções pontuais nos decks PIX

- [x] Corrigir a imagem ausente no segundo slide do tutorial da XP.
- [x] Ajustar o tamanho e o enquadramento da imagem incorreta no segundo slide do tutorial do Nubank.
- [x] Renderizar e validar novamente os dois decks corrigidos.

## Atualização dos PDFs Como Pagar da aba PIX

- [x] Converter os 12 tutoriais PIX finais para PDF, preservando as correções de XP e Nubank.
- [x] Substituir os PDFs “Como Pagar” dos bancos correspondentes em todos os provedores PIX.
- [x] Validar os 60 vínculos banco × provedor e a abertura interna dos documentos atualizados.

## Correção de carregamento do dashboard

- [x] Diagnosticar a falha na consulta da tabela siteSettings e identificar se é schema, conexão ou dados.
- [x] Corrigir a causa preservando as configurações existentes.
- [x] Adicionar ou atualizar teste de regressão para a leitura de siteSettings.
- [x] Validar o carregamento público e salvar checkpoint da correção.

## Ajuste visual do aviso PIX

- [x] Verificar se o aviso PIX exibe “utilize a Luxtak” no código atual.
- [x] Corrigir manualmente o texto caso a edição visual não tenha sido aplicada.
- [x] Validar o resultado e salvar novo checkpoint.

## Ajuste final do texto do aviso PIX

- [x] Verificar a origem compartilhada do aviso PIX.
- [x] Alterar o texto para “Para contas jurídicas utilize a Luxtak”.
- [x] Atualizar o teste, validar a rota PIX e salvar checkpoint.

## Correção do visualizador de PDFs Como Gerar

- [x] Auditar por que os PDFs “Como Gerar” iniciam download em vez de abrir inline.
- [x] Corrigir o fluxo de visualização interna sem quebrar “Como Pagar” e demais tutoriais.
- [x] Validar a abertura inline no navegador, atualizar testes e salvar checkpoint.

## Remoção do SafetyPay

- [x] Auditar as ocorrências do SafetyPay nas configurações PIX e BOLETO.
- [x] Remover o SafetyPay de todos os bancos e referências administrativas correspondentes.
- [x] Validar que as abas PIX e BOLETO não exibem mais o provedor e salvar checkpoint.

## Novo Tutorial Pagtree

- [x] Criar tutorial “Como Gerar” Pagtree no padrão PAYPROS com imagens e roteiro do ZIP.

## Novo provedor PAGTREE na aba PIX

- [x] Converter o PowerPoint Pagtree atualizado para PDF e preparar a logo enviada.
- [x] Adicionar o provedor PAGTREE a todos os bancos da aba PIX com limite de 2.500 USD por transação e ilimitado por dia.
- [x] Associar o PDF “Como Gerar” Pagtree e manter o “Como Pagar” correspondente de cada banco.
- [x] Validar os vínculos, a rota pública e salvar checkpoint.

## Consulta BIN de cartões

- [x] Definir a fonte de dados da consulta BIN/IIN e configurar eventual credencial.
- [x] Criar a aba de consulta com validação para aceitar somente 6 a 8 dígitos.
- [x] Exibir banco/emissor, bandeira, país, tipo e nível quando retornados pela fonte.
- [x] Adicionar estados de erro, dados não encontrados e aviso para nunca inserir o número completo do cartão.
- [x] Criar testes, validar no navegador e salvar checkpoint.

## Reordenação da Checkagem BIN

- [x] Posicionar Checkagem BIN imediatamente abaixo de Cartão de crédito no menu lateral.
- [x] Atualizar a ordem persistida, validar no navegador e salvar checkpoint.

## Correção de timeout na aba PIX

- [x] Investigar a origem do timeout na consulta de bootstrap da rota PIX.
- [x] Corrigir a consulta ou o carregamento para evitar abortos por timeout sem perder dados.
- [x] Adicionar ou atualizar regressão, validar a rota PIX e salvar checkpoint.

## Novo Administrador

- [x] Localizar a conta de Yesseniaalejandraayalacoronel@gmail.com no banco de dados.
- [x] Configurar regra de promoção automática para 'admin' via e-mail e validar com teste.

## Remoção de PDF: Como Pagar Boleto Itaú

- [x] Localizar o ativo e as associações do PDF “Como Pagar Boleto Itaú”.
- [x] Excluir o arquivo da biblioteca e limpar referências em BOLETO.
- [x] Validar a ausência do arquivo no Admin e no fluxo público.

## Gerenciamento PDF no Admin

- [x] Criar uma seção independente chamada “Gerenciamento PDF” no Admin.
- [x] Permitir adicionar PDFs à biblioteca com feedback de envio.
- [x] Exibir pesquisa, nome do arquivo, data e associações existentes.
- [x] Permitir excluir PDFs com confirmação e limpeza automática das referências.
- [x] Validar upload, pesquisa, exclusão, responsividade, testes e build.

## Correção visual do botão Gerenciamento PDF

- [x] Remover o ícone do botão Gerenciamento PDF no Admin.
- [x] Centralizar o texto e impedir sobreposição com as demais abas.
- [x] Validar o layout em desktop e telas menores, executar testes e salvar checkpoint.

## Remoção de botão em App.tsx

- [ ] Identificar e remover o botão marcado com "delet this" em App.tsx.
- [ ] Validar que a navegação e o layout não foram quebrados.
*** End Patch
